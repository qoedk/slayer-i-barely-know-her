import { useState, useRef, useLayoutEffect } from 'preact/hooks'
import { fileInput, type FileSource } from './source'
import { vaultText as t } from '../i18n/vault'
import { pickerNames } from '../i18n/registry'
import { saga } from '../i18n/saga'
import { decode, readSlot, slotKey, slots } from '../match'
import { profileKey } from '../profile'
import { recoveryKey, passwordOK, encrypt, provision, unlock } from './crypto'
import { localEntry, parseArchive, restoreEntry, type Archive } from './saves'
import {
  activeVault,
  lockRevision,
  driveStatus,
  linkedFiles,
  vaultAccept,
  pickNew,
  pickExisting,
  permit,
  readFile,
  writeFile,
  download,
  lock,
  connect,
  follow,
  update,
  Conflict,
} from './drive'

type Mode = 'home' | 'create' | 'open' | 'reset' | 'restore' | 'replace'
const title = (id: number) => (id ? t.slot + ' ' + id : saga.auto)
function summary(data: ReturnType<typeof readSlot>) {
  return data
    ? [data.name, pickerNames[data.state.realm.setup.faction ?? 0], new Date(data.time).toLocaleString()]
        .filter(Boolean)
        .join(' · ')
    : t.empty
}
type Controls = { refresh: () => void; close: () => void }
export function VaultPanel(props: Controls) {
  return <VaultSession {...props} key={lockRevision.value} revision={lockRevision.value} />
}
function VaultSession({ refresh, close, revision }: Controls & { revision: number }) {
  const active = activeVault.value
  const [mode, setMode] = useState<Mode>('home')
  const [notice, setNotice] = useState(!active)
  const [issue, setIssue] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [recovery, setRecovery] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [proof, setProof] = useState('')
  const [recover, setRecover] = useState(false)
  const [auto, setAuto] = useState(false)
  const [names, setNames] = useState(false)
  const [profile, setProfile] = useState(false)
  const [withProfile, setWithProfile] = useState(false)
  const [id, setId] = useState(() => slots.find((i) => readSlot(i)) ?? 1)
  const [dest, setDest] = useState(1)
  const [source, setSource] = useState<FileSource>()
  const [previous, setPrevious] = useState<{ slots: (string | null)[]; profile: string | null }>()
  const file = useRef<HTMLInputElement>(null)
  const mounted = useRef(true)
  const current = () => mounted.current && lockRevision.peek() === revision
  useLayoutEffect(
    () => () => {
      mounted.current = false
    },
    [],
  )
  const options = { names, profile }
  const entry = active?.contents.entries.find((e) => e.slot === id)
  const empty = !slots.some((i) => readSlot(i))
  const status = driveStatus.value
  const pending = busy || status === 'busy'
  const linked = linkedFiles()
  function selectBackup(slot: number) {
    // Only the chosen slot can supply existing consent for a linked file.
    const linkedOptions = active?.links.get(slot)
    setId(slot)
    setAuto(!!linkedOptions)
    setNames(linkedOptions?.names ?? false)
    setProfile(linkedOptions?.profile ?? false)
  }
  function go(next: Mode) {
    setIssue('')
    setMessage('')
    setMode(next)
    setRecover(false)
    setProof('')
    setPassword('')
    setRepeat('')
    setSource(undefined)
    setWithProfile(false)
    setRecovery(next === 'create' || next === 'reset' ? recoveryKey() : '')
  }
  async function run(task: () => Promise<void>, failure = t.fileError) {
    if (pending) return
    setBusy(true)
    setIssue('')
    setMessage('')
    try {
      await task()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        setIssue(error instanceof Conflict ? t.status.changed : failure)
    } finally {
      setBusy(false)
    }
  }
  function save(replace: boolean, drive: boolean) {
    if (!passwordOK(password) || password !== repeat) return setIssue(t.mismatch)
    if (proof.trim() !== recovery) return setIssue(t.badKey)
    void run(async () => {
      const handle = replace ? active?.handle : drive ? await pickNew() : undefined
      if (!current()) return
      if (handle) await permit(handle)
      if (!replace && handle && (await handle.getFile()).size) return setIssue(t.exists)
      const contents: Archive =
        mode === 'reset' && active
          ? { ...active.contents, revision: active.contents.revision + 1 }
          : { format: 1, revision: 1, entries: [localEntry(id, options)] }
      const session = await provision(password, recovery)
      const raw = await encrypt(session, JSON.stringify(contents))
      // Test recovery on the finished bytes before touching the destination.
      parseArchive((await unlock(raw, proof, 'recovery')).contents)
      if (!current()) return
      if (handle) await writeFile(handle, replace ? active!.raw : '', raw, current)
      else download(raw)
      if (!current()) return
      connect(session, contents, raw, handle)
      if (mode === 'create' && handle && auto) follow(id, options)
      driveStatus.value = handle ? 'saved' : 'downloaded'
      go('home')
    })
  }
  async function open() {
    if (!source) return setIssue(t.chooseFile)
    await run(async () => {
      const input = source.handle ? await source.handle.getFile() : source.file
      const raw = await readFile(input)
      const { session, contents } = await unlock(raw, password, recover ? 'recovery' : 'password')
      const data = parseArchive(contents)
      if (!current()) return
      connect(session, data, raw, source.handle)
      go('home')
      if (recover) setMessage(t.fresh)
    }, t.invalid)
  }
  function beginRestore(slot: number) {
    const item = active?.contents.entries.find((e) => e.slot === slot)
    if (!item) return
    try {
      const current = slots.map((i) => localStorage.getItem(slotKey(i)))
      const key = profileKey(decode(item.save).state.realm.setup.faction ?? 0)
      setPrevious({ slots: current, profile: localStorage.getItem(key) })
      setId(slot)
      setDest(slots.find((v, i) => v && current[i] === null) ?? slot)
      go('restore')
    } catch {
      setIssue(t.restoreError)
    }
  }
  function restore() {
    if (!entry || !previous) return
    try {
      restoreEntry(
        entry,
        dest,
        previous.slots[slots.indexOf(dest)]!,
        withProfile ? previous.profile : undefined,
      )
      follow(dest)
      refresh()
      go('home')
      setMessage(t.restored)
    } catch {
      setIssue(t.restoreError)
    }
  }
  function replace() {
    if (!active) return
    void run(async () => {
      if (active.handle) await permit(active.handle)
      if (!current()) return
      await update(id, options)
      if (!current()) return
      if (active.handle && driveStatus.peek() === 'saved') follow(id, auto ? options : undefined)
      go('home')
    })
  }
  if (!globalThis.crypto?.subtle) return <p role="alert">{t.secure}</p>
  const preferences = (
    <div class="vault-checks">
      <label>
        <input
          type="checkbox"
          disabled={pending}
          checked={names}
          onChange={(e) => setNames(e.currentTarget.checked)}
        />
        {t.names}
      </label>
      <label>
        <input
          type="checkbox"
          disabled={pending}
          checked={profile}
          onChange={(e) => setProfile(e.currentTarget.checked)}
        />
        {t.profile}
      </label>
      <small>{t.included}</small>
      {(mode === 'create' ? linked : !!active?.handle) && (
        <label>
          <input
            type="checkbox"
            disabled={pending}
            checked={auto}
            onChange={(e) => setAuto(e.currentTarget.checked)}
          />
          {t.auto}
        </label>
      )}
    </div>
  )
  return (
    <div class="vault-panel">
      {mode === 'home' && !active && (
        <>
          <p>{t.lead}</p>
          {notice ? (
            <aside aria-label={t.privacy} class="privacy-note">
              <strong>{t.privacy}</strong>
              <p>{t.notice}</p>
              <details>
                <summary>{t.more}</summary>
                <small>{t.details}</small>
              </details>
              <button onClick={() => setNotice(false)}>{t.dismiss}</button>
            </aside>
          ) : (
            <button onClick={() => setNotice(true)}>{t.privacy}</button>
          )}
          {!linked && <small>{t.offline}</small>}
          {empty && <small>{t.missing}</small>}
          <div class="vault-actions">
            <button class="primary" onClick={() => go('open')}>
              {t.existing}
            </button>
            <button
              disabled={empty}
              onClick={() => {
                selectBackup(slots.find((i) => readSlot(i))!)
                go('create')
              }}
            >
              {t.create}
            </button>
          </div>
          <button onClick={close}>{t.localOnly}</button>
        </>
      )}
      {mode === 'open' && (
        <>
          <strong>{t.existing}</strong>
          <div class="vault-actions">
            {linked && (
              <button
                disabled={pending}
                onClick={() =>
                  void run(async () => {
                    const handle = await pickExisting()
                    setSource({ file: await handle.getFile(), handle })
                  }, t.invalid)
                }
              >
                {t.choose}
              </button>
            )}
            <button disabled={pending} onClick={() => file.current?.click()}>
              {t.upload}
            </button>
            <input
              ref={file}
              type="file"
              hidden
              accept={vaultAccept}
              onChange={(e) => {
                const next = fileInput(e.currentTarget)
                if (next) setSource(next)
              }}
            />
          </div>
          {source && <small>{source.file.name}</small>}
          <label>
            {recover ? t.key : t.password}
            <input
              type="password"
              autoComplete={recover ? 'off' : 'current-password'}
              maxLength={512}
              value={password}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void open()
              }}
              onInput={(e) => setPassword(e.currentTarget.value)}
            />
          </label>
          <div class="vault-actions">
            <button class="primary" disabled={pending || !password || !source} onClick={() => void open()}>
              {t.unlock}
            </button>
            <button
              disabled={pending}
              onClick={() => {
                setRecover(!recover)
                setPassword('')
                setIssue('')
              }}
            >
              {recover ? t.remember : t.forgot}
            </button>
          </div>
        </>
      )}
      {(mode === 'create' || mode === 'reset') && (
        <>
          {mode === 'reset' ? (
            <p>{t.changeTip}</p>
          ) : (
            <>
              <label>
                {t.pick}
                <select
                  disabled={pending}
                  value={id}
                  onChange={(e) => selectBackup(Number(e.currentTarget.value))}
                >
                  {slots
                    .filter((i) => readSlot(i))
                    .map((i) => (
                      <option value={i}>
                        {title(i)} · {summary(readSlot(i))}
                      </option>
                    ))}
                </select>
              </label>
              {preferences}
            </>
          )}
          <small>{t.min}</small>
          <div class="vault-pair">
            <label>
              {t.password}
              <input
                type="password"
                autoComplete="new-password"
                maxLength={512}
                value={password}
                onInput={(e) => setPassword(e.currentTarget.value)}
              />
            </label>
            <label>
              {t.confirm}
              <input
                type="password"
                autoComplete="new-password"
                maxLength={512}
                value={repeat}
                onInput={(e) => setRepeat(e.currentTarget.value)}
              />
            </label>
          </div>
          <aside>
            <strong>{t.key}</strong>
            <code dir="ltr">{recovery}</code>
            <small>{t.keep}</small>
          </aside>
          <label>
            {t.verify}
            <input
              type="password"
              autoComplete="off"
              maxLength={60}
              value={proof}
              onInput={(e) => setProof(e.currentTarget.value)}
            />
          </label>
          <div class="vault-actions">
            {linked && (
              <button
                class="primary"
                disabled={pending}
                onClick={() => save(mode === 'reset' && !!active?.handle, true)}
              >
                {mode === 'reset' && active?.handle ? t.replace : t.save}
              </button>
            )}
            <button disabled={pending} onClick={() => save(false, false)}>
              {t.backup}
            </button>
          </div>
        </>
      )}
      {mode === 'home' && active && (
        <>
          <div class="vault-actions">
            <strong>
              {active.handle?.name ?? t.opened} · {t.revision} {active.contents.revision}
            </strong>
            <button onClick={lock}>{t.lock}</button>
          </div>
          <small>{active.handle ? t.autoTip : t.manualTip}</small>
          <div class="vault-pair">
            <strong>{t.local}</strong>
            <strong>{t.remote}</strong>
          </div>
          {slots.map((slot) => {
            const local = readSlot(slot)
            const cloud = active.contents.entries.find((e) => e.slot === slot)
            const synced = active.links.has(slot)
            return (
              <div class="vault-pair vault-row" key={slot}>
                <div>
                  <strong>{title(slot)}</strong>
                  <small>{summary(local)}</small>
                  {local && (
                    <button
                      disabled={pending || status === 'changed'}
                      onClick={() => {
                        selectBackup(slot)
                        go('replace')
                      }}
                    >
                      {t.replace}
                    </button>
                  )}
                  {synced && <button onClick={() => follow(slot)}>{t.syncOff}</button>}
                </div>
                <div>
                  <small>{cloud ? summary(decode(cloud.save)) : t.empty}</small>
                  {cloud && (
                    <button disabled={pending} onClick={() => beginRestore(slot)}>
                      {t.import}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          <div class="vault-actions">
            <button disabled={pending} onClick={() => download(active.raw)}>
              {t.backup}
            </button>
            <button disabled={pending} onClick={() => go('reset')}>
              {t.change}
            </button>
          </div>
        </>
      )}
      {mode === 'replace' && active && (
        <>
          <strong>
            {title(id)} · {summary(readSlot(id))}
          </strong>
          {entry && (
            <p>
              {t.replaceFile} {summary(decode(entry.save))}
            </p>
          )}
          {preferences}
          <button class="primary" disabled={pending} onClick={replace}>
            {active.handle ? t.replace : t.backup}
          </button>
        </>
      )}
      {mode === 'restore' && entry && previous && (
        <>
          <strong>
            {t.remote} · {summary(decode(entry.save))}
          </strong>
          <small>{t.keepBoth}</small>
          <label>
            {t.local}
            <select value={dest} onChange={(e) => setDest(Number(e.currentTarget.value))}>
              {slots.map((i) => (
                <option value={i}>
                  {title(i)} · {summary(readSlot(i))}
                </option>
              ))}
            </select>
          </label>
          {!!entry.profile && (
            <label>
              <input
                type="checkbox"
                checked={withProfile}
                onChange={(e) => setWithProfile(e.currentTarget.checked)}
              />
              {t.restoreProfile}
            </label>
          )}
          <button class="primary" onClick={restore}>
            {previous.slots[slots.indexOf(dest)] !== null ? t.overwrite : t.restore}
          </button>
        </>
      )}
      {issue && <p role="alert">{issue}</p>}
      {message && <p role="status">{message}</p>}
      {(busy || active) && <small role="status">{busy ? t.busy : t.status[status]}</small>}
      {mode !== 'home' && (
        <button onClick={pending ? lock : () => go('home')}>{pending && active ? t.lock : t.cancel}</button>
      )}
    </div>
  )
}
