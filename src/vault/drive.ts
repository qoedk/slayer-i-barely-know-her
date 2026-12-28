import { signal } from '@preact/signals'
import { filePrefix, gameTitle } from '../i18n/title'
import { onLocalSave } from '../match'
import { encrypt, maxFile, type Unlock } from './crypto'
import { localEntry, type Archive, type Options } from './saves'

const extension = '.slayer'
const fileName = filePrefix + '-Saves' + extension
// Keep existing synced files in place. Only new files get the new extension.
const readable = [extension, '.ravenfjord']
export const vaultAccept = readable.join(',')
const type = 'application/octet-stream'
const config = (extensions: string[]) => ({
  types: [{ description: gameTitle, accept: { [type]: extensions } }],
  excludeAcceptAllOption: true,
})
type Pickers = {
  showSaveFilePicker?: (options: ReturnType<typeof config> & { suggestedName: string }) => Promise<FileSystemFileHandle>
  showOpenFilePicker?: (options: ReturnType<typeof config> & { multiple: false }) => Promise<FileSystemFileHandle[]>
}
const pickers = () => window as Window & Pickers
export const linkedFiles = () => !!pickers().showSaveFilePicker && !!pickers().showOpenFilePicker
export const pickNew = () =>
  pickers().showSaveFilePicker!({ ...config([extension]), suggestedName: fileName })
export async function pickExisting() {
  const [handle] = await pickers().showOpenFilePicker!({ ...config(readable), multiple: false })
  if (!handle) throw Error()
  return handle
}
export function download(raw: string) {
  const url = URL.createObjectURL(new Blob([raw], { type }))
  const link = document.createElement('a')
  link.download = fileName
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
export async function readFile(file: File) {
  if (file.size > maxFile) throw Error()
  return file.text()
}
export class Conflict extends Error {}
type Writer = FileSystemFileHandle & {
  requestPermission?: (mode: { mode: 'readwrite' }) => Promise<string>
}
export async function permit(handle: Writer) {
  if (handle.requestPermission && (await handle.requestPermission({ mode: 'readwrite' })) !== 'granted')
    throw Error()
}
// A second tab can hold a Web Lock indefinitely. Stop waiting as soon
// as this vault closes or the selected slot loses consent.
const waiting = new Map<AbortController, () => boolean>()
function cancelStopped() {
  for (const [controller, current] of waiting) if (!current()) controller.abort()
}
export async function writeFile(
  handle: FileSystemFileHandle,
  expected: string,
  raw: string,
  current: () => boolean = () => true,
) {
  if (!raw || raw.length > maxFile) throw Error()
  // A browser lock or a slow provider can yield while the vault locks.
  // Leave the previous file intact until the last cancellable operation.
  function requireCurrent() {
    if (!current()) throw new DOMException('Vault locked', 'AbortError')
  }
  const write = async () => {
    requireCurrent()
    const stream = await handle.createWritable({ mode: 'exclusive' } as FileSystemCreateWritableOptions)
    try {
      if ((await readFile(await handle.getFile())) !== expected) throw new Conflict()
      requireCurrent()
      await stream.write(raw)
      if ((await readFile(await handle.getFile())) !== expected) throw new Conflict()
      requireCurrent()
      await stream.close()
    } catch (error) {
      await stream.abort().catch(() => {})
      throw error
    }
    if ((await readFile(await handle.getFile())) !== raw) throw new Conflict()
  }
  if (typeof navigator === 'undefined' || !navigator.locks) return write()
  requireCurrent()
  const controller = new AbortController()
  waiting.set(controller, current)
  try {
    await navigator.locks.request('ravenfjord-drive', { signal: controller.signal }, write)
  } finally {
    waiting.delete(controller)
  }
}

type Active = {
  session: Unlock
  contents: Archive
  handle?: FileSystemFileHandle
  raw: string
  links: Map<number, Options>
}
export const activeVault = signal<Active | undefined>(undefined)
export const driveStatus = signal<'idle' | 'busy' | 'saved' | 'changed' | 'failed' | 'downloaded'>('idle')
let tail: Promise<void> = Promise.resolve()
// Invalidate unfinished password and recovery forms as well as an unlocked
// archive, including a file picker or decryption that completes after a lock.
export const lockRevision = signal(0)
export function lock() {
  lockRevision.value++
  activeVault.value = undefined
  cancelStopped()
  driveStatus.value = 'idle'
}
export function connect(session: Unlock, contents: Archive, raw: string, handle?: FileSystemFileHandle) {
  activeVault.value = { session, contents, raw, handle, links: new Map() }
  cancelStopped()
  driveStatus.value = 'idle'
}
export function follow(slot: number, options?: Options) {
  const a = activeVault.peek()
  if (!a) return
  // A new opt-in is distinct even when the choices are identical.
  const links = new Map(a.links)
  if (options) links.set(slot, { ...options })
  else links.delete(slot)
  activeVault.value = { ...a, links }
  cancelStopped()
}
// Queue writes outside the simulation. Each write re-reads the latest
// archive and checks the chosen file before replacing a byte.
export function update(slot: number, options: Options, automatic = false) {
  const session = activeVault.peek()?.session
  if (!session || driveStatus.peek() === 'changed') return Promise.resolve()
  const current = () => {
    const a = activeVault.peek()
    return a?.session === session && (!automatic || a.links.get(slot) === options)
  }
  driveStatus.value = 'busy'
  let outcome: 'idle' | 'saved' | 'downloaded' = 'idle'
  const task: Promise<void> = tail
    .then(async () => {
      const a = activeVault.peek()
      if (!a || !current() || driveStatus.peek() === 'changed') return
      const entry = localEntry(slot, options)
      const entries = [...a.contents.entries.filter((e) => e.slot !== slot), entry].sort(
        (a, b) => a.slot - b.slot,
      )
      const contents: Archive = { format: 1, entries, revision: a.contents.revision + 1 }
      const raw = await encrypt(a.session, JSON.stringify(contents))
      if (!current()) return
      if (a.handle) await writeFile(a.handle, a.raw, raw, current)
      else download(raw)
      const now = activeVault.peek()
      if (now?.session !== session) return
      // close() has committed. Retain the verified bytes even if a link
      // was turned off during the final read, without restoring that link.
      activeVault.value = { ...now, contents, raw }
      outcome = a.handle ? 'saved' : 'downloaded'
    })
    .catch((error) => {
      if (activeVault.peek()?.session !== session) return
      if (error instanceof DOMException && error.name === 'AbortError' && !current()) return
      driveStatus.value = error instanceof Conflict ? 'changed' : 'failed'
      const a = activeVault.peek()!
      activeVault.value = { ...a, links: new Map() }
    })
    .finally(() => {
      // Only the last queued task can make editing available again.
      if (tail === task && activeVault.peek()?.session === session && driveStatus.peek() === 'busy')
        driveStatus.value = outcome
    })
  tail = task
  return task
}
onLocalSave.add((slot) => {
  const a = activeVault.peek()
  const options = a?.links.get(slot)
  if (a?.handle && options) void update(slot, options, true)
})
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', lock)
  let hiddenSince: number | undefined
  let timer: number | undefined
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer)
    const timeout = 15 * 60 * 1000
    if (document.hidden) {
      hiddenSince = Date.now()
      timer = window.setTimeout(lock, timeout)
    } else {
      if (hiddenSince && Date.now() - hiddenSince >= timeout) lock()
      hiddenSince = undefined
    }
  })
}
