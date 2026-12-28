import { expect, test, vi } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { factions } from '../src/data/dynasty'
import { decode, snapshot, slotKey, onLocalSave } from '../src/match'
import { profileKey } from '../src/profile'
import { encrypt, provision, recoveryKey, unlock } from '../src/vault/crypto'
import { localEntry, parseArchive, restoreEntry } from '../src/vault/saves'
import { activeVault, connect, Conflict, driveStatus, follow, lock, writeFile } from '../src/vault/drive'

function store() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, v: string) => values.set(key, v),
    removeItem: (key: string) => values.delete(key),
  } as unknown as Storage
}
const pass = 'locally generated test passphrase'

test('both credentials open the same authenticated file and all metadata changes fail closed', async () => {
  const rescue = recoveryKey()
  const key = await provision(pass, rescue)
  const data = JSON.stringify({ name: 'An invented court', tick: 42 })
  const raw = await encrypt(key, data)
  expect(raw).not.toContain('invented')
  expect(raw).not.toContain(pass)
  expect(raw).not.toContain(rescue)
  expect(await encrypt(key, data)).not.toBe(raw)
  expect((await unlock(raw, pass, 'password')).contents).toBe(data)
  expect((await unlock(raw, rescue, 'recovery')).contents).toBe(data)
  await expect(unlock(raw, pass + '!', 'password')).rejects.toThrow()
  await expect(unlock(raw, recoveryKey(), 'recovery')).rejects.toThrow()
  await expect(unlock(raw.slice(0, -2), rescue, 'recovery')).rejects.toThrow()
  const file = JSON.parse(raw)
  for (const field of ['version', 'id', 'salt', 'password', 'recovery']) {
    await expect(
      unlock(JSON.stringify({ ...file, header: { ...file.header, [field]: 'invalid' } }), rescue, 'recovery'),
    ).rejects.toThrow()
  }
  file.box.data = (file.box.data[0] === 'Q' ? 'Z' : 'Q') + file.box.data.slice(1)
  await expect(unlock(JSON.stringify(file), rescue, 'recovery')).rejects.toThrow()
})

test('only allowlisted slot content transfers for every court, with optional names and profiles', () => {
  const storage = store()
  for (const faction of factions) {
    const s = start({ ...standard, faction, rival: 1 })
    s.court.profile.name = 'Local queen'
    step(s)
    storage.setItem(slotKey(1), snapshot(s, 'Private match', 'session-secret'))
    storage.setItem(profileKey(faction), JSON.stringify(s.court.profile))
    const entry = localEntry(1, { names: false, profile: true }, storage)
    const raw = JSON.stringify({ format: 1, entries: [entry], revision: 1 })
    expect(raw).not.toMatch(/Local queen|Private match|session-secret/)
    const { entries } = parseArchive(raw)
    restoreEntry(entries[0]!, 2, storage.getItem(slotKey(2)), undefined, storage)
    const restored = decode(storage.getItem(slotKey(2))!).state
    expect(restored.realm.setup.faction).toBe(faction)
    expect(restored.court.profile.name).toBe('')
    expect(restored.tick).toBe(1)
    expect(restored.stock).toEqual(s.stock)
    const kept = localEntry(1, { names: true, profile: false }, storage)
    expect(kept.save).toContain('Local queen')
    expect(kept.profile).toBeUndefined()
    expect(() => restoreEntry(entry, 2, null, undefined, storage)).toThrow()
    expect(() => restoreEntry(entry, 4, null, undefined, storage)).toThrow()
    expect(() => localEntry(4, { names: true, profile: true }, storage)).toThrow()
    expect(() => parseArchive(JSON.stringify({ format: 2, entries, revision: 1 }))).toThrow()
    expect(() => parseArchive(JSON.stringify({ format: 1, entries: [entry, entry], revision: 1 }))).toThrow()
  }
})
test('changed files and storage quota failures preserve the previous game', async () => {
  let content = 'other computer'
  let aborted = false
  const handle = {
    getFile: async () => new File([content], 'file.ravenfjord'),
    createWritable: async () => ({
      write: async () => {},
      abort: async () => {
        aborted = true
      },
      close: async () => {
        content = 'wrong'
      },
    }),
  } as unknown as FileSystemFileHandle
  await expect(writeFile(handle, 'initial', 'new')).rejects.toBeInstanceOf(Conflict)
  expect(content).toBe('other computer')
  expect(aborted).toBe(true)
  const s = start()
  const storage = store()
  storage.setItem(slotKey(2), 'old copy')
  const storeValue = storage.setItem
  storage.setItem = (key, value) => {
    if (key === profileKey(0)) throw new Error('quota')
    storeValue(key, value)
  }
  expect(() =>
    restoreEntry({ slot: 1, save: snapshot(s, 'a'), profile: s.court.profile }, 2, 'old copy', null, storage),
  ).toThrow()
  expect(storage.getItem(slotKey(2))).toBe('old copy')
})

test('a drive restore cannot replace a save made with a future ruleset', () => {
  const s = start({ ...standard, battle: 'crown' })
  const storage = store()
  const save = snapshot(s, 'Contest')
  const future = JSON.parse(save)
  future.state.realm.setup.battle = 'future'
  const original = JSON.stringify(future)
  storage.setItem(slotKey(2), original)
  expect(() => restoreEntry({ slot: 1, save }, 2, original, undefined, storage)).toThrow()
  expect(storage.getItem(slotKey(2))).toBe(original)
})

test('locking a vault before the write commits discards the temporary file', async () => {
  let open = true
  let committed = false
  let aborted = false
  let attempts = 0
  const handle = {
    getFile: async () => new File(['old'], 'file.ravenfjord'),
    createWritable: async () => {
      attempts++
      return {
        write: async () => {
          open = false
        },
        abort: async () => {
          aborted = true
        },
        close: async () => {
          committed = true
        },
      }
    },
  } as unknown as FileSystemFileHandle
  await expect(writeFile(handle, 'old', 'new', () => open)).rejects.toMatchObject({ name: 'AbortError' })
  expect(committed).toBe(false)
  expect(aborted).toBe(true)
  await expect(writeFile(handle, 'old', 'new', () => open)).rejects.toMatchObject({ name: 'AbortError' })
  expect(attempts).toBe(1)
})

function notifySave(slot: number) {
  for (const listener of onLocalSave) listener(slot)
}

async function linkedSlots(beforeClose: () => void, afterClose?: () => void) {
  const local = store()
  const s = start()
  const options = { names: false, profile: false }
  local.setItem(slotKey(1), snapshot(s, 'Original'))
  const session = await provision(pass, recoveryKey())
  const contents = { format: 1 as const, revision: 1, entries: [localEntry(1, options, local)] }
  const original = await encrypt(session, JSON.stringify(contents))
  let bytes = original
  let aborted = 0
  let closed = 0
  const handle = {
    getFile: async () => new File([bytes], 'file.ravenfjord'),
    createWritable: async () => {
      let temp = ''
      return {
        write: async (raw: string) => {
          temp = raw
          if (!aborted && !closed) beforeClose()
        },
        abort: async () => {
          aborted++
        },
        close: async () => {
          bytes = temp
          closed++
          if (closed === 1) afterClose?.()
        },
      }
    },
  } as unknown as FileSystemFileHandle
  vi.stubGlobal('localStorage', local)
  connect(session, contents, original, handle)
  follow(1, options)
  follow(2, options)
  try {
    step(s)
    local.setItem(slotKey(1), snapshot(s, 'Updated'))
    local.setItem(slotKey(2), snapshot(s, 'Another'))
    notifySave(1)
    await vi.waitFor(() => expect(driveStatus.peek()).not.toBe('busy'), { timeout: 5000 })
    const archive = parseArchive((await unlock(bytes, pass, 'password')).contents)
    expect(activeVault.peek()?.raw).toBe(bytes)
    expect(activeVault.peek()?.contents.revision).toBe(archive.revision)
    return {
      aborted,
      closed,
      unchanged: bytes === original,
      revision: archive.revision,
      slots: archive.entries.map((e) => [e.slot, decode(e.save).state.tick]),
      linked: [...activeVault.peek()!.links.keys()],
      status: driveStatus.peek(),
    }
  } finally {
    lock()
    vi.unstubAllGlobals()
  }
}

test('stop automatic updates discards staged and queued writes for that slot only', async () => {
  const result = await linkedSlots(() => {
    notifySave(1)
    notifySave(2)
    follow(1)
  })
  expect(result).toEqual({
    aborted: 1,
    closed: 1,
    unchanged: false,
    revision: 2,
    slots: [
      [1, 0],
      [2, 1],
    ],
    linked: [2],
    status: 'saved',
  })
})

test('relinking a slot does not revive its previous automatic update', async () => {
  const result = await linkedSlots(() => {
    notifySave(1)
    follow(1)
    follow(1, { names: false, profile: false })
  })
  expect(result).toEqual({
    aborted: 1,
    closed: 0,
    unchanged: true,
    revision: 1,
    slots: [[1, 0]],
    linked: [2, 1],
    status: 'idle',
  })
})

test('a write already committed remains verified when automatic updates stop', async () => {
  const result = await linkedSlots(
    () => {},
    () => {
      follow(1)
      notifySave(1)
    },
  )
  expect(result).toEqual({
    aborted: 0,
    closed: 1,
    unchanged: false,
    revision: 2,
    slots: [[1, 1]],
    linked: [2],
    status: 'saved',
  })
})
