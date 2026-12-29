import {format} from './i18n/modes'
import {display,hint} from './bindings'
import { treeText } from './i18n/tree'
import { allows, house } from './data/dynasty'
import { finishes, trims } from './data/wardrobe'
import { courtFor, queenNameOptions } from './i18n/registry'
import type { Civilisation } from './i18n/civilisation'
import { complete } from './sim/settlement'
import { coast } from './i18n/coast'
import { saga } from './i18n/saga'
import { clean } from './match'
import { meadow } from './data/settlement'
import { cell } from './sim/terrain'
import { useState } from 'preact/hooks'
import {
  campaign,
  gowns,
  powers,
  research,
  requires,
  rites,
  rules,
  spells,
  studies,
  siegeStudies,
  styles,
  tech,
  wigs,
} from './data/expansion'
import { settings } from './data/harbour'
import type { Desk } from './strategy'
import type { Gown } from './sim/court'

import { dynastyText as lore } from './i18n/dynasty'
import { refusal, projectSite, isStudy, studyKey } from './sim/court'
import { en } from './i18n/en'
import { text as t, name, listCost, studyNames, raidHint } from './i18n/court'
import { warText } from './i18n/battle'
import { ui } from './i18n/strategy'
import { Crest, Icon } from './icons'

const seconds = (ticks: number) => Math.ceil(ticks / settings.tick) + 's'
type Props = { d: Desk }
function studyStatus(d: Desk, job: Desk['state']['court']['projects'][number]) {
  const jobs = d.state.court.projects.filter((q) => projectSite(q) === projectSite(job))
  const index = jobs.indexOf(job)
  return index ? ui.queued + ' · ' + (index + 1) : t.active + ' · ' + seconds(job.left)
}

export function ProjectProgress({ d, building }: Props & { building: number }) {
  void d.revision.value
  const { court, sites } = d.state
  const jobs = court.projects.filter(job => isStudy(job) && job.library === building)
  const rooms = sites.filter(v => v.kind === 'library' && complete(v))
  const node = d.studyNode.value
  return (
    <div class="study-queue">
      <div class="study-header">
        <strong>{ui.library} · {jobs.length}/{research.slots}</strong>
        <select aria-label={t.room} value={building} onChange={e =>
          d.click({ type: 'site', id: Number(e.currentTarget.value) }, false, false)}>
          {rooms.map(room => <option key={room.id} value={room.id}>
            {t.room} {room.id} · {court.projects.filter(q => isStudy(q) && q.library === room.id).length}/{research.slots}
          </option>)}
        </select>
        <button class="tree-entry" onClick={() => (d.tree.value = node)}>{treeText.shortcut}</button>
      </div>
      <div class="study-slots">
        {Array.from({ length: research.slots }, (_, i) => {
          const job = jobs[i]
          if (!job || !isStudy(job)) return <div key={'empty'+i}>{i+1} · {t.freeSlot}</div>
          const key = studyKey(job)!
          const label = job.action === 'research' ? studyNames[job.study] : job.action === 'branch'
            ? lore.branches[job.index] : ui[job.kind] + ' ' + en.numbers[job.level - 1]
          const refund = ui.refund + ' · ' + (listCost(job.paid) || t.noCost)
          return <div key={building + key}>
            <button class="study-name" data-hint={label + ' · ' + t.inspectStudy}
              onFocus={() => (d.studyNode.value = key)} onClick={() => (d.tree.value = key)}>
              {label}
            </button>
            <small>{studyStatus(d, job)}</small>
            {!i && <progress max={job.total} value={job.total - job.left} />}
            <button class="study-cancel" aria-label={ui.cancel + ' ' + label + ' · ' + t.room + ' ' + building}
              data-hint={refund} aria-description={refund}
              onClick={() => d.change({action:'cancelStudy',library:building,key})}>×</button>
          </div>
        })}
      </div>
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
          .filter((k) => !siegeStudies.some((unit) => unit === k) && allows(house(s.realm.setup.faction), k))
          .map((study) => {
            const order = { action: 'research', study, library } as const
            const reason = refusal(s, order)
            const pending = c.projects.find((q) => q.action === 'research' && q.study === study)
            const unlocked = c.studied.includes(study)
            const era =
              study === 'queen' || study === 'boat' || study === 'worker' ? 1 : (requires[study] ?? 1)
            const benefit =
              study === 'queen' || study === 'worker' || study === 'boat' ? t.perk[study] : t.perk.combat
            const status = unlocked
              ? '✓ ' + t.researched
              : pending
                ? studyStatus(d, pending) + ' · ' + t.room + ' ' + projectSite(pending)
                : c.era < era
                  ? t.needsAge + en.ages[era]
                  : reason
                    ? t.error[reason]
                    : t.ready
            const hint = [benefit, listCost(tech), (house(s.realm.setup.faction).studySeconds ?? research.seconds) + 's', status].join(' · ')
            return (
              <button
                key={study}
                data-tech={'study-'+study}
                aria-label={t.study + ' ' + studyNames[study]}
                aria-disabled={!!reason}
                aria-pressed={unlocked}
                data-hint={hint}
                aria-description={hint}
                onClick={() => !reason && d.change(order)}
              >
                {studyNames[study]}
                <small>{benefit}</small>
                <small>{status}</small>
              </button>
            )
          })}
      </div>
      <div class="research">
        {(['workshop','forge'] as const).map(kind=>{
          const site=s.sites.find(v=>v.kind===kind && complete(v))
          return <button key={kind} disabled={!site} onClick={()=>{
            if (!site) return
            d.click({type:'site',id:site.id},false,false)
            d.pan(site,true)
          }}>
            {ui[kind]} ↗
            <small>{kind==='workshop' ? lore.engines : [ui.armour,ui.melee,ui.archery].join(' · ')}</small>
          </button>
        })}
      </div>
      <h3>
        {lore.tech} · {house(s.realm.setup.faction).studySeconds ?? research.seconds}s
        <span>{lore.chooseTech}</span>
      </h3>
      {en.ages.slice(1).map((age, tier) => (
        <div class="branch-row">
          <strong>{age}</strong>
          <div class="research">
            {[tier * 2, tier * 2 + 1].map((index) => {
              const order = { action: 'branch', index, library } as const
              const picked = s.realm.path.tech[tier] === index
              const pending = c.projects.find((q) => q.action === 'branch' && q.index === index)
              const reason = refusal(s, order)
              const status = picked
                ? '✓ ' + t.researched
                : pending
                  ? studyStatus(d, pending) + ' · ' + t.room + ' ' + projectSite(pending)
                  : tier < s.realm.path.tech.length
                    ? ui.excluded
                    : tier > s.realm.path.tech.length
                      ? ui.previous
                      : reason
                        ? t.error[reason]
                        : t.ready
              return (
                <button
                  key={index}
                  data-tech={'branch-'+index}
                  aria-disabled={!!reason}
                  aria-pressed={picked}
                  data-hint={status}
                  aria-description={status}
                  aria-label={lore.branches[index]}
                  onClick={() => !reason && d.change(order)}
                >
                  {lore.branches[index]}
                  <small>{status}</small>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </>
  )
}
const swatch = (rgb: number) => ({ backgroundColor: '#' + rgb.toString(16).padStart(6, '0') })

export function Dress({ d, court }: Props & { court: Civilisation }) {
  const { queen } = court
  void d.revision.value
  const p = d.state.court.profile
  const { regalia } = queen.design
  const trimPalette = trims[regalia === 'axiom' || regalia === 'pelagia' ? regalia : 'hair']
  const trimNames = {
    copper: regalia === 'pelagia' ? t.coral : t.copper,
    silver: regalia === 'pelagia' ? t.ice : regalia === 'axiom' ? t.ivory : t.silver,
    raven: court.copy.textRaven,
  }
  const beard = t.beards[regalia]
  const trim = regalia === 'axiom' ? t.metalwork : regalia === 'pelagia' ? t.filaments : t.hair
  const finish = regalia === 'axiom' ? t.enamel : regalia === 'pelagia' ? t.lights : t.look
  const [draft, setDraft] = useState(p.name || queen.name)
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
          placeholder={queen.name}
          onInput={(e) => rename(e.currentTarget.value)}
          onBlur={() => setDraft(draft.trim() || queen.name)}
        />
        <button
          title={t.roll}
          aria-label={t.roll}
          onClick={() => {
            const pool = queenNameOptions(queen, draft)
            if (pool.length) rename(pool[Math.floor(Math.random() * pool.length)]!)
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
          title={beard}
          aria-description={beard}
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
            {queen.personas[style]}
          </button>
        ))}
      </div>
      <small>{t.trait[p.style]}</small>
      <h3>{trim}{p.beard && <span>{beard}</span>}</h3>
      <div class="tailor-row">
        {wigs.map((wig) => (
          <button aria-pressed={p.wig === wig} onClick={() => d.change({ action: 'look', patch: { wig } })}>
            <i class={wig} style={swatch(trimPalette[wig])} />
            {trimNames[wig]}
          </button>
        ))}
      </div>
      <h3>
        {finish}
        <span title={t.earned}>
          ✦ {p.renown} {t.wallet}
        </span>
      </h3>
      <div class="tailor-row finishes">
        {(Object.keys(gowns) as Gown[]).map((gown) => (
          <button
            aria-pressed={p.gown === gown}
            title={t.earned}
            disabled={!!refusal(d.state, { action: 'outfit', gown })}
            onClick={() => d.change({ action: 'outfit', gown })}
          >
            <i class={gown} style={swatch(finishes[regalia][gown])} />
            {queen.gowns[gown]}
            <small>{p.gown === gown ? t.wearing : p.owned.includes(gown) ? t.wear : t.unlockCost + ' ✦ ' + gowns[gown]}</small>
          </button>
        ))}
      </div>
      {p.owned.length < Object.keys(gowns).length && <small>{t.earned}</small>}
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
    u.raid && u.hp > 0 && u.operation && u.operation.objective.court === undefined
  const operation =
    (w.wave?.objective?.court === undefined ? w.wave?.objective : undefined) ??
    w.guards.find(incoming)?.operation?.objective ??
    s.realm.towns.find((town) => !town.ally && town.army.some(incoming))
      ?.army.find(incoming)?.operation?.objective
  const raiding = w.guards.some((u) => u.raid && u.hp && !u.operation)
  const wait = campaign.waves[w.difficulty]! * settings.tick - w.raidTimer
  const lastStand = w.homeHP > 0 && w.homeHP <= rules.homeHP * rules.lastStand
  const warning = s.contest ? format.defence : operation
    ? t.operations[operation.kind]
    : raiding ? t.incoming : s.realm.setup.battle==='strategic' ? (w.wave?t.mobilising:format.scouting) : wait <= 0 ? t.mobilising : t.wave + ' ' + seconds(wait)
  // The alert lives outside the speech queue. A ceremony, a new unit or a
  // completed tower must not displace a warning, even with sound disabled.
  const playing = !s.realm.setup.theatre && !s.contest && w.homeHP > 0
  const struck = w.homeHit !== undefined && s.tick - w.homeHit < rules.hallWarningSeconds * settings.tick
  const refuge = w.refuge >= 0 ? (w.returned ? saga.raiders : saga.returning) + ' ' + coast.names[w.refuge] : ''
  const danger = playing && (struck || lastStand || !!operation || raiding)
  // Low health can last the rest of the game. Keep showing the bonus
  // without hiding later raids or stacking another clock over the minimap.
  const threat = struck ? t.hallAttack : operation ? warning : refuge || (raiding ? t.incoming : '')
  const alert = threat || t.lastStand
  // Only a player-visible objective may supply a camera destination. Never
  // follow a hidden raider or turn the click into an order for selected units.
  const focus = !struck && operation && operation.kind !== 'invasion' &&
    s.chart[cell(operation.at)] === 255 ? operation.at : undefined
  const locate = focus ? t.showTarget : t.showHall
  const description = danger ? raidHint(!focus && w.aggressive) : undefined
  function showThreat() {
    d.tracking.value = false
    d.pan(focus && s.chart[cell(focus)] === 255 ? focus : meadow.hall, true)
  }
  const close = () => (d.council.value = false)
  return (
    <>
      <button class="court-key" aria-label={hint('court',t.open)} onClick={() => (d.council.value = true)}>
        <Crest id={c.era} banner={courtFor(s.realm.setup.faction).banner} />
        <span>
          {en.ages[c.era]}
          {c.ceremony ? ' · ' + seconds(c.ceremony) : ''}
          <small>{t.title}{display('court')?' · '+display('court'):''}</small>
        </span>
      </button>
      {playing && <span class="raid-announcement" role="alert" aria-atomic="true">{danger ? alert : ''}</span>}
      {danger ? (
        <button
          type="button"
          class={struck ? 'raid-clock hit' : 'raid-clock'}
          title={description}
          aria-description={description}
          onClick={showThreat}
        >
          <Icon id="centre" />
          <span>
            <strong>{lastStand ? (threat ? threat + ' · ' : '') + locate : alert}</strong>
            <span>{lastStand ? t.lastStand : locate} · {w.homeHP}/{rules.homeHP}</span>
          </span>
        </button>
      ) : playing && (refuge || w.aggressive) ? (
        <div class="raid-clock">{refuge || warning + ' · ' + w.homeHP + '/' + rules.homeHP}</div>
      ) : null}
      {d.council.value && (w.homeHP > 0||s.contest) && (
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
                <button onClick={() => (d.tree.value = 'age-' + Math.min(next, 3))}>{treeText.shortcut}</button>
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
                        <small>{(s.contest ? format.crownLevels : s.realm.setup.battle==='strategic' ? format.strategicLevels : saga.desc)[i]}</small>
                      </button>
                    ))}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={w.aggressive}
                      onChange={(e) => d.change({ action: 'raids', on: e.currentTarget.checked })}
                    />
                    {s.realm.setup.battle && s.realm.setup.battle!=='raids'? format.attack : t.aggressive}
                    <small>{w.aggressive ? warning : s.realm.setup.battle && s.realm.setup.battle!=='raids' ? format.peace : t.passive}</small>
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
