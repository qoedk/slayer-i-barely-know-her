// The password and independent recovery key each wrap a random data key.
// All persisted bytes are public headers or authenticated ciphertext.
const utf8 = new TextEncoder()
const decode = new TextDecoder('utf-8', { fatal: true })
const version = 'Ravenfjord/1'
export const maxFile = 12 * 1024 * 1024
export const minimumLength = 15
export const passwordOK = (p: string) => [...p].length >= minimumLength && p.length <= 512 && !!p.trim()
type Box = { iv: string; data: string }
type Header = { version: string; id: string; salt: string; password: Box; recovery: Box }
export type Unlock = { header: Header; key: CryptoKey }
const random = (length: number) => crypto.getRandomValues(new Uint8Array(length))
function encode(bytes: Uint8Array) {
  let raw = ''
  for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(raw)
}
function binary(value: string, size?: number) {
  if (typeof value !== 'string' || value.length > maxFile || (size && value.length > 4 * Math.ceil(size / 3)))
    throw Error()
  const raw = atob(value)
  if (size && raw.length !== size) throw Error()
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  if (encode(bytes) !== value) throw Error()
  return bytes
}
const importKey = (bytes: Uint8Array<ArrayBuffer>) =>
  crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
async function derive(password: string, salt: string) {
  if (!passwordOK(password)) throw Error()
  const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: binary(salt, 16) },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
async function seal(key: CryptoKey, bytes: Uint8Array<ArrayBuffer>, context: string) {
  const iv = random(12)
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: utf8.encode(context) },
    key,
    bytes,
  )
  return { iv: encode(iv), data: encode(new Uint8Array(data)) }
}
async function unseal(key: CryptoKey, box: Box, context: string) {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: binary(box.iv, 12), additionalData: utf8.encode(context) },
    key,
    binary(box.data),
  )
  return new Uint8Array(plain)
}
export function recoveryKey() {
  return encode(random(32)).replaceAll('+', '-').replaceAll('/', '_').slice(0, -1)
}
function importRecovery(key: string) {
  return importKey(binary(key.trim().replaceAll('-', '+').replaceAll('_', '/') + '=', 32))
}
const context = (id: string, use: string) => [version, id, use].join('|')
export async function provision(password: string, recovery: string): Promise<Unlock> {
  const id = encode(random(16))
  const salt = encode(random(16))
  const raw = random(32)
  try {
    const header = {
      version,
      id,
      salt,
      password: await seal(await derive(password, salt), raw, context(id, 'password')),
      recovery: await seal(await importRecovery(recovery), raw, context(id, 'recovery')),
    }
    return { header, key: await importKey(raw) }
  } finally {
    raw.fill(0)
  }
}
export async function encrypt(session: Unlock, contents: string) {
  const { header, key } = session
  if (contents.length > maxFile) throw Error()
  const box = await seal(key, utf8.encode(contents), JSON.stringify(header))
  const raw = JSON.stringify({ header, box })
  if (raw.length > maxFile) throw Error()
  return raw
}
export async function unlock(raw: string, credential: string, use: 'password' | 'recovery') {
  if (raw.length > maxFile) throw Error()
  const { header, box } = JSON.parse(raw) as { header: Header; box: Box }
  if (header.version !== version) throw Error()
  binary(header.id, 16)
  binary(header.salt, 16)
  for (const wrap of [header.password, header.recovery]) {
    binary(wrap.iv, 12)
    binary(wrap.data, 48)
  }
  const master = use === 'password' ? await derive(credential, header.salt) : await importRecovery(credential)
  const data = await unseal(master, header[use], context(header.id, use))
  try {
    const key = await importKey(data)
    return {
      session: { header, key },
      contents: decode.decode(await unseal(key, box, JSON.stringify(header))),
    }
  } finally {
    data.fill(0)
  }
}
