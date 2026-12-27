import { signal } from '@preact/signals'
import { onLocalSave } from '../match'
import { encrypt, maxFile, type Unlock } from './crypto'
import { localEntry, type Archive, type Options } from './saves'

const extension = '.ravenfjord'
const type = 'application/octet-stream'
const config = {
  types: [{ description: 'Ravenfjord', accept: { [type]: [extension] } }],
  excludeAcceptAllOption: true,
}
type Pickers = {
  showSaveFilePicker?: (options: typeof config & { suggestedName: string }) => Promise<FileSystemFileHandle>
  showOpenFilePicker?: (options: typeof config & { multiple: false }) => Promise<FileSystemFileHandle[]>
}
const pickers = () => window as Window & Pickers
export const linkedFiles = () => !!pickers().showSaveFilePicker && !!pickers().showOpenFilePicker
export const pickNew = () =>
  pickers().showSaveFilePicker!({ ...config, suggestedName: 'Ravenfjord' + extension })
export async function pickExisting() {
  const [handle] = await pickers().showOpenFilePicker!({ ...config, multiple: false })
  if (!handle) throw Error()
  return handle
}
export function download(raw: string) {
  const url = URL.createObjectURL(new Blob([raw], { type }))
  const link = document.createElement('a')
  link.download = 'Ravenfjord' + extension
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
  if (typeof navigator !== 'undefined' && navigator.locks)
    await navigator.locks.request('ravenfjord-drive', write)
  else await write()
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
  driveStatus.value = 'idle'
}
export function connect(session: Unlock, contents: Archive, raw: string, handle?: FileSystemFileHandle) {
  activeVault.value = { session, contents, raw, handle, links: new Map() }
  driveStatus.value = 'idle'
}
export function follow(slot: number, options?: Options) {
  const a = activeVault.peek()
  if (!a) return
  if (options) a.links.set(slot, options)
  else a.links.delete(slot)
  activeVault.value = { ...a }
}
// Queue writes outside the simulation. Each write re-reads the latest
// archive and checks the chosen file before replacing a byte.
export function update(slot: number, options: Options) {
  const session = activeVault.peek()?.session
  if (!session) return Promise.resolve()
  driveStatus.value = 'busy'
  tail = tail
    .then(async () => {
      const a = activeVault.peek()
      if (!a || a.session !== session || driveStatus.peek() === 'changed') return
      const entry = localEntry(slot, options)
      const entries = [...a.contents.entries.filter((e) => e.slot !== slot), entry].sort(
        (a, b) => a.slot - b.slot,
      )
      const contents: Archive = { format: 1, entries, revision: a.contents.revision + 1 }
      const raw = await encrypt(a.session, JSON.stringify(contents))
      if (activeVault.peek()?.session !== session) return
      if (a.handle) await writeFile(a.handle, a.raw, raw, () => activeVault.peek()?.session === session)
      else download(raw)
      if (activeVault.peek()?.session !== session) return
      activeVault.value = { ...a, contents, raw }
      driveStatus.value = a.handle ? 'saved' : 'downloaded'
    })
    .catch((error) => {
      if (activeVault.peek()?.session !== session) return
      driveStatus.value = error instanceof Conflict ? 'changed' : 'failed'
      const a = activeVault.peek()!
      activeVault.value = { ...a, links: new Map() }
    })
  return tail
}
onLocalSave.add((slot) => {
  const a = activeVault.peek()
  const options = a?.links.get(slot)
  if (a?.handle && options) void update(slot, options)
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
