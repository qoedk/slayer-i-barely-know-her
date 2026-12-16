import { allows, house } from './data/dynasty'
import { courtFor, queenNameOptions } from './i18n/registry'
import { complete } from './sim/settlement'
import { coast } from './i18n/coast'
import { saga } from './i18n/saga'
import { clean } from './match'
import { campaign } from './data/expansion'
import { useState } from 'preact/hooks'
import {
  gowns,
  powers,
  research,
  requires,
  rites,
  rules,
  spells,
  studies,
  styles,
  tech,
  wigs,
} from './data/expansion'
import { settings } from './data/harbour'
import type { Desk } from './strategy'
import type { Gown } from './sim/court'
import { ready } from './sim/production'
import { dynastyText as lore } from './i18n/dynasty'
import { refusal, projectSite, projectTask, isStudy } from './sim/court'
import { en } from './i18n/en'
import { text as t, name, listCost, studyNames } from './i18n/court'
import { warText } from './i18n/battle'
import { ui } from './i18n/strategy'
import { Crest, Icon } from './icons'

const seconds = (ticks: number) => Math.ceil(ticks / settings.tick) + 's'
type Props = { d: Desk }
export function ProjectProgress({
  d,
  building,
  library = false,
}: Props & { building: number; library?: boolean }) {
  void d.revision.value
  const s = d.state
  const jobs = s.court.projects.filter((job) => projectSite(job) === building)
  if (!library && !jobs.length) return null
  const studies = jobs.filter(isStudy).length
  return (
    <div class="study-queue">
      {library && (
        <small>
          {ui.library} · {studies}/{research.slots}
        </small>
      )}
      {jobs.map((job, i) => {
        const site = job.action === 'upgrade' ? s.sites.find((v) => v.id === job.site) : undefined
        const task = projectTask(job)
        const active = i === 0 && (!task || ready(s, building, task))
        const title = (() => {
          switch (job.action) {
            case 'research':
              return studyNames[job.study]
            case 'branch':
              return lore.branches[job.index]
            case 'engines':
              return lore.engines
            case 'armour':
              return ui.armour
            case 'hall':
              return job.north ? warText.keep : ui.hall
            case 'upgrade':
              return site ? ui[site.kind] : t.upgrade
          }
        })()
        return (
          <div>
            {library ? i + 1 + '. ' : task === 'upgrade' ? t.upgrade + ' · ' : ''}
            {title} {active ? <progress max={job.total} value={job.total - job.left} /> : ui.queued}{' '}
            {seconds(job.left)}
          </div>
        )
      })}
    </div>
  )
}
export function Studies({ d, library }: Props & { library: number }) {
  void d.revision.value
  const s = d.state,
    c = s.court
  return (
    <>
      <h3>
        {t.study}
        <span>
          {listCost(tech)} · {house(s.realm.setup.faction).studySeconds ?? research.seconds}s
        </span>
      </h3>
      <div class="research">
        {studies
          .filter((k) => allows(house(s.realm.setup.faction), k))
          .sort((a, b) => Number(c.studied.includes(a)) - Number(c.studied.includes(b)))
          .map((study) => {
            const pending = c.projects.some((q) => q.action === 'research' && q.study === study)
            const unlocked = c.studied.includes(study)
            const era =
              study === 'queen' || study === 'boat' || study === 'worker' ? 1 : (requires[study] ?? 1)
            const benefit =
              study === 'queen' || study === 'worker' || study === 'boat' ? t.perk[study] : t.perk.combat
            return (
              <button
                aria-label={t.study + ' ' + studyNames[study]}
                disabled={!!refusal(s, { action: 'research', study, library })}
                aria-pressed={unlocked}
                onClick={() => d.change({ action: 'research', study, library })}
              >
                {studyNames[study]}
                <small>
                  {pending
                    ? ui.queued
                    : unlocked
                      ? '✓ ' + t.researched
                      : c.era < era
                        ? en.ages[era] + ' · ' + benefit
                        : benefit}
                </small>
              </button>
            )
          })}
      </div>
      <h3>
        {lore.tech} · {house(s.realm.setup.faction).studySeconds ?? research.seconds}s
      </h3>
      <small>{lore.chooseTech}</small>
      {en.ages.slice(1).map((age, tier) => (
        <div>
          <strong>{age}</strong>
          <div class="research">
            {[tier * 2, tier * 2 + 1].map((index) => {
              const order = { action: 'branch', index, library } as const
              const picked = s.realm.path.tech[tier] === index
              const pending = c.projects.some((q) => q.action === 'branch' && q.index === index)
              return (
                <button disabled={!!refusal(s, order)} aria-pressed={picked} onClick={() => d.change(order)}>
                  {picked && '✓ '}
                  {lore.branches[index]}
                  {pending && <small>{ui.queued}</small>}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </>
  )
}
export function Dress({ d }: Props) {
  void d.revision.value
  const p = d.state.court.profile
  const [draft, setDraft] = useState(name(p.name))
  const rename = (n: string) => {
    setDraft(n)
    d.change({ action: 'look', patch: { name: n.trim() } })
  }
  return (
    <aside class="royal-panel tailor">
      <h2>{t.wardrobe}</h2>
      <div class="tailor-row">
        <input
          aria-label={t.name}
          maxLength={rules.nameLength}
          value={draft}
          placeholder={en.queen}
          onInput={(e) => rename(e.currentTarget.value)}
          onBlur={() => setDraft(name(draft.trim()))}
        />
        <button
          title={t.roll}
          aria-label={t.roll}
          onClick={() => {
            const pool = queenNameOptions(t.names, draft)
            rename(pool[Math.floor(Math.random() * pool.length)]!)
          }}
        >
          ⚄
        </button>
      </div>
      <div class="tailor-row">
        {(['she', 'he', 'they'] as const).map((pronouns) => (
          <button
            aria-pressed={p.pronouns === pronouns}
            onClick={() => d.change({ action: 'look', patch: { pronouns } })}
          >
            {t[pronouns]}
          </button>
        ))}
        <button
          aria-pressed={p.beard}
          onClick={() => d.change({ action: 'look', patch: { beard: !p.beard } })}
        >
          {t.beard}
        </button>
      </div>
      <div class="tailor-row">
        {styles.map((style) => (
          <button
            aria-pressed={p.style === style}
            onClick={() => d.change({ action: 'look', patch: { style } })}
          >
            {t.persona[style]}
          </button>
        ))}
      </div>
      <small>{t.trait[p.style]}</small>
      <h3>{t.hair}</h3>
      <div class="tailor-row">
        {wigs.map((wig) => (
          <button aria-pressed={p.wig === wig} onClick={() => d.change({ action: 'look', patch: { wig } })}>
            <i class={wig} />
            {t[wig]}
          </button>
        ))}
      </div>
      <h3>
        {t.look}
        <span title={t.earned}>
          ✦ {p.renown} {t.wallet}
        </span>
      </h3>
      <div class="tailor-row">
        {(Object.keys(gowns) as Gown[]).map((gown) => (
          <button
            aria-pressed={p.gown === gown}
            title={t.earned}
            disabled={!!refusal(d.state, { action: 'outfit', gown })}
            onClick={() => d.change({ action: 'outfit', gown })}
          >
            <i class={gown} />
            {t[gown]}
            <small>{p.owned.includes(gown) ? t.wear : '✦ ' + gowns[gown]}</small>
          </button>
        ))}
      </div>
      <small>{d.saved.value ? t.local : t.unsaved}</small>
    </aside>
  )
}
export function Powers({ d }: Props) {
  void d.revision.value
  const s = d.state,
    c = s.court
  return (
    <div class="spells">
      {powers.map((power) => {
        const spell = spells[power]
        const active = c.active[power] - s.tick,
          cooldown = c.ready[power] - s.tick
        const label =
          c.era < spell.era
            ? en.ages[spell.era]
            : active > 0
              ? t.active + ' ' + seconds(active)
              : cooldown > 0
                ? seconds(cooldown)
                : t.ready
        return (
          <button
            aria-label={t.powers[power]}
            aria-pressed={active > 0}
            title={t.effect[power]}
            disabled={!!refusal(s, { action: 'cast', power })}
            onClick={() => d.change({ action: 'cast', power })}
          >
            <Crest id={spell.era} banner={courtFor(s.realm.setup.faction).banner} />
            {t.powers[power]}
            <em>{label}</em>
          </button>
        )
      })}
    </div>
  )
}
export function Court({ d, dress }: Props & { dress: () => void }) {
  void d.revision.value
  const s = d.state,
    c = s.court,
    w = s.war
  const rite = rites[c.era],
    next = c.era + 1
  const incoming = (u: (typeof w.guards)[number]) =>
    u.operation && u.operation.objective.court === undefined
  const operation =
    (w.wave?.objective?.court === undefined ? w.wave?.objective : undefined) ??
    w.guards.find(incoming)?.operation?.objective ??
    s.realm.towns.find((town) => !town.ally && town.army.some(incoming))
      ?.army.find(incoming)?.operation?.objective
  const raiding = w.guards.some((u) => u.raid && !u.operation)
  const wait = campaign.waves[w.difficulty]! * settings.tick - w.raidTimer
  const lastStand = w.homeHP > 0 && w.homeHP <= rules.homeHP * rules.lastStand
  const warning = operation
    ? t.operations[operation.kind]
    : raiding ? t.incoming : wait <= 0 ? t.mobilising : t.wave + ' ' + seconds(wait)
  const close = () => (d.council.value = false)
  return (
    <>
      <button class="court-key" aria-label={t.open} onClick={() => (d.council.value = true)}>
        <Crest id={c.era} banner={courtFor(s.realm.setup.faction).banner} />
        <span>
          {en.ages[c.era]}
          {c.ceremony ? ' · ' + seconds(c.ceremony) : ''}
          <small>{t.title} · C</small>
        </span>
      </button>
      {w.refuge >= 0 && (
        <div class="raid-clock">
          {w.returned ? saga.raiders : saga.returning} {coast.names[w.refuge]}
        </div>
      )}
      {(w.aggressive || operation || lastStand) && (
        <div class="raid-clock">
          {lastStand ? t.lastStand : warning} · {w.homeHP}/{rules.homeHP}
        </div>
      )}
      {d.council.value && w.homeHP > 0 && (
        <div class="court-veil" onClick={close}>
          <section
            role="dialog"
            aria-label={t.title}
            class="royal-panel council"
            onClick={(e) => e.stopPropagation()}
          >
            <>
              <header>
                <Crest id={c.era} banner={courtFor(s.realm.setup.faction).banner} />
                <h2>
                  {t.title}
                  <small>
                    {name(c.profile.name)} · ✦ {c.profile.renown} {t.wallet}
                  </small>
                </h2>
                <button
                  onClick={() => {
                    close()
                    dress()
                  }}
                >
                  {t.openWardrobe}
                </button>
                <button aria-label={en.close} onClick={close}>
                  <Icon id="close" />
                </button>
              </header>
              <h3>
                {ui.hall} · {en.ages[c.era]}
                <span>
                  {t.era} {en.numbers[c.era]}
                </span>
              </h3>
              {rite ? (
                <button
                  class="advance"
                  disabled={!!refusal(s, { action: 'advance' })}
                  onClick={() => d.change({ action: 'advance' })}
                >
                  <strong>
                    {t.advance}
                    {en.ages[next]} · {seconds(c.ceremony || rite.seconds * settings.tick)}
                  </strong>
                  <small>{c.ceremony ? t.error.busy : listCost(rite.cost)}</small>
                  {!!c.ceremony && (
                    <progress
                      max={rite.seconds * settings.tick}
                      value={rite.seconds * settings.tick - c.ceremony}
                    />
                  )}
                  <small>
                    {rite.needs
                      .map((k) => (s.sites.some((v) => v.kind === k && complete(v)) ? '✓ ' : '○ ') + ui[k])
                      .join(' · ')}
                  </small>
                  <span>{t.chapters[next]}</span>
                </button>
              ) : (
                <strong>{t.max}</strong>
              )}
              <h3>
                {warText.name}
                <span>
                  {ui.hall} · {w.homeHP}/{rules.homeHP}
                </span>
              </h3>
              {s.captured ? (
                <strong>{warText.secured}</strong>
              ) : (
                <>
                  <div class="research">
                    {(clean.value ? saga.mild : saga.modes).map((label, i) => (
                      <button
                        aria-pressed={i === w.difficulty}
                        onClick={() => d.change({ action: 'raids', on: !!i, difficulty: i })}
                      >
                        {label}
                        <small>{saga.desc[i]}</small>
                      </button>
                    ))}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={w.aggressive}
                      onChange={(e) => d.change({ action: 'raids', on: e.currentTarget.checked })}
                    />
                    {t.aggressive}
                    <small>{w.aggressive ? warning : t.passive}</small>
                  </label>
                </>
              )}
            </>
          </section>
        </div>
      )}
    </>
  )
}
