import { starts } from './data/realm'
import { portrait,Voxel } from './voxel-icon'
import { en } from './i18n/en'
import {courtFor,pickerNames,rivalNames} from './i18n/registry'
import {factions,otherFaction} from './data/dynasty'
import { Paths } from './paths-panel'
import { landscapesText } from './i18n/landscapes'
import { dynastyText as lore } from './i18n/dynasty'
import { signal } from '@preact/signals'
import { useState } from 'preact/hooks'
import { captions as t } from './i18n/realm'
import { saga } from './i18n/saga'
import { ui } from './i18n/strategy'
import { campaignRules as c } from './data/saga'
import { resources } from './data/settlement'
import { settings, type Point } from './data/harbour'
import type { Desk } from './strategy'
import { clean, rollSeed } from './match'
import { voiceVolume, speak } from './sound'
import { canSummon, cargo, type Directive, type Setup, type Structure } from './sim/realm'
export const aimOrder = signal<Directive | undefined>(undefined)
// The first click of a wall or road. The second click finishes the line.
export const aimStart = signal<Point | undefined>(undefined)
export const lineWork = (a: Directive | undefined) => !!a?.kind && a.kind !== 'temple'
export const selectedWork = signal<Point | undefined>(undefined)
export const table = signal(-1)
export function aim(d: Desk, a: Directive, p: Point, q: Point) {
  d.issue({ ...a, p, q })
  aimOrder.value = undefined
  aimStart.value = undefined
}
export function SetupPanel({ setup, confirm }: { setup: Setup; confirm: (cb: () => void) => void }) {
  const [x, set] = useState(() => ({ ...setup, starts: starts.version, seed: rollSeed(), rival: setup.rival ?? otherFaction(setup.faction) }))
  const landscape = landscapesText[(x.terrain ?? 0) - 3]
  const [seedEmpty, setSeedEmpty] = useState(false)
  const select = (key: keyof Setup, label: string, items: string[]) => (
    <label>
      {label}
      <select value={x[key] ?? 0} onChange={(e) => {
        const value = Number(e.currentTarget.value)
        set({ ...x, [key]: value, rival: key === 'faction' ? otherFaction(factions[value]) : key === 'rival' ? factions[value]! : x.rival })
      }}>
        {items.map((name, i) => (
          <option value={i}>{name}</option>
        ))}
      </select>
    </label>
  )
  return (
    <>
      <label>
        {t.volume}
        <input
          type="range"
          min="0"
          max="1"
          step=".05"
          value={voiceVolume.value}
          onInput={(e) => (voiceVolume.value = Number(e.currentTarget.value))}
        />
      </label>
      <details class="setup">
        <summary>{t.setup}</summary>
        {select('faction', lore.faction, pickerNames)}
        <small>{courtFor(x.faction).trait}</small>
        {select('rival', lore.opponent, rivalNames)}
        {select('terrain', lore.terrain, lore.maps)}
        {landscape && <small>{landscape.hint}</small>}
        <small>{t.mount}</small>
        <label>
          {t.seed}
          <input
            type="number"
            min={0}
            max={999999}
            value={seedEmpty ? '' : x.seed}
            onFocus={(e) => e.currentTarget.select()}
            onInput={(e) => {
              const value = e.currentTarget.value
              setSeedEmpty(value === '')
              set({ ...x, seed: Math.min(999999, Math.max(0, Math.floor(+value))) })
            }}
            onBlur={() => setSeedEmpty(false)}
          />
        </label>
        <button onClick={() => set({ ...x, seed: rollSeed() })}>{t.roll}</button>
        <small>{t.currentSeed} {setup.seed}</small>
        {select('mode', t.team, t.modes)}
        {select('temper', t.temper, clean.value ? saga.mild : saga.modes)}
        {select('personality', t.personality, t.styles)}
        {select('patron', t.patron, t.principal)}
        <button
          onClick={() =>
            confirm(() => {
              sessionStorage.setItem('ravenfjord.saga.2.options', JSON.stringify(x))
              location.reload()
            })
          }
        >
          {t.new}
        </button>
      </details>
    </>
  )
}
export function Table({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    r = s.realm,
    tab = table.value,
    crew = d.ids.value,
    army = d.soldiers.value
  const work = r.works.find((v) => v.x === selectedWork.value?.x && v.z === selectedWork.value?.z)
  const issue = (action: Directive['action'], index = 0) =>
    d.issue({ type: 'realm', action, index, crew, army, queen:d.queenSelected.value })
  const port = d.panel.value === 'site' && s.sites.find((v) => v.id === d.siteId.value && v.fleet)
  const choose = (action: Directive['action'], index: number, kind?: Structure) => {
    aimStart.value = undefined
    aimOrder.value = { type: 'realm', action, index, kind, crew }
    table.value = -1
  }
  const row = (action: Directive['action'], options: string[], active = -1) => (
    <div>
      {options.map((n, i) => (
        <button aria-pressed={i === active} onClick={() => issue(action, i)}>
          {action==='train'&&portrait(['herbalist','mounted','patrol'][i]!)}{n}
        </button>
      ))}
    </div>
  )
  const idle = s.workers.filter((v) => !v.aboard && v.job.type === 'idle').length
  if (aimOrder.value)
    return (
      <button
        class="realm-toggle"
        onClick={() => {
          aimOrder.value = undefined
          aimStart.value = undefined
        }}
      >
        {lineWork(aimOrder.value) ? (aimStart.value ? t.aimEnd : t.aim) : t.point}
      </button>
    )
  return (
    <>
      <button class="realm-toggle" onClick={() => (table.value = tab < 0 ? 0 : -1)}>
        {tab < 0 ? t.open : t.close} · {idle} {t.idle}
      </button>
      {tab >= 0 && (
        <section class="war-table royal-panel">
          <nav>
            {t.tabs.map((n, i) => (
              <button aria-pressed={tab === i} onClick={() => (table.value = i)}>
                {n}
              </button>
            ))}
          </nav>
          <strong>
            {t.gold} {r.gold}　{t.stone} {r.stone}　{t.favour} {r.favour}
          </strong>
          {s.war.crown && <button onClick={() => d.pan(s.war.crown!, true)}>{t.crown}</button>}
          {tab === 5 && (
            <>
              <h3>{lore.fort}</h3>
              {work && (work.kind === 'wall' || work.kind === 'gate') ? (
                <div>
                  <strong>
                    {t.works[work.kind]} · {work.hp} ♥
                  </strong>
                  {work.kind === 'gate' ? (
                    t.access.map((label, i) => (
                      <button
                        aria-pressed={(work.access ?? 0) === i}
                        onClick={() =>
                          d.issue({ type: 'realm', action: 'access', index: i, p: { x: work.x, z: work.z } })
                        }
                      >
                        {label}
                      </button>
                    ))
                  ) : (
                    <button
                      disabled={work.arrows || s.court.era < 3 || r.stone < c.arrowCost}
                      onClick={() =>
                        d.issue({ type: 'realm', action: 'arrows', index: 0, p: { x: work.x, z: work.z } })
                      }
                    >
                      {t.arrows} · {work.arrows ? '✓' : en.ages[3] + ' · ' + c.arrowCost + ' ' + t.stone}
                    </button>
                  )}
                </div>
              ) : (
                <small>{t.selectWork}</small>
              )}
              <Paths d={d} />
            </>
          )}
          {tab === 0 && (
            <>
              <small>
                {t.perMinute}
                <br />
                {resources.map((k) => ui[k] + ' ' + r.income[k]).join(' · ')}
              </small>
              <small>{t.speed}</small>
              {row(
                'speed',
                c.speed.map((v) => v + '×'),
                r.setup.speed,
              )}
              <small>
                {t.mine} {t.land}
              </small>
              {(Object.keys(c.building) as Structure[]).map((k) => (
                <button
                  disabled={!crew.length || r.stone < c.building[k]}
                  onClick={() => choose('build', 0, k)}
                >
                  <Voxel kind={k} /> {t.works[k]} · {c.building[k]}
                </button>
              ))}
              <h3>{t.market}</h3>
              {resources.map((k, i) => (
                <div>
                  {ui[k]}{' '}
                  <button disabled={s.stock[k] < 20} onClick={() => issue('trade', i)}>
                    {t.sell}
                  </button>
                  <button disabled={r.gold < 10} onClick={() => issue('trade', i + 3)}>
                    {t.buy}
                  </button>
                </div>
              ))}
              <small>{t.pause}</small>
            </>
          )}
          {tab === 1 && (
            <>
              <small>{t.navy}</small>
              {port && !!port.fleet?.build && (
                <button onClick={() => issue('cancelShip', port.id)}>
                  {t.ships[port.fleet.hull ?? 2]} ×
                </button>
              )}
              {port ? (
                c.ships.map((v, i) => (
                  <button
                    disabled={!!port.fleet?.build || s.stock.timber < v.timber || s.stock.ore < v.ore}
                    onClick={() => {
                      d.issue({ type: 'realm', action: 'ship', index: i, crew: [port.id] })
                      speak('ship')
                    }}
                  >
                    {t.ships[i]} · {v.timber} {ui.timber} + {v.ore} {ui.ore}
                  </button>
                ))
              ) : (
                <small>{t.port}</small>
              )}
              {r.ships.map((v) => (
                <div>
                  <button onClick={() => d.pan(v, true)}>
                    {t.ships[v.kind]} · ♥ {v.hp} · {cargo(v)}/{c.ships[v.kind]!.capacity}
                  </button>
                  <button onClick={() => issue('load', v.id)}>{t.load}</button>
                  <button onClick={() => choose('sail', v.id)}>{t.sail}</button>
                  <button onClick={() => choose('land', v.id)}>{t.unload}</button>
                </div>
              ))}
            </>
          )}
          {r.recruits
            .filter((q) => tab === (q.unit.myth ? 3 : 2))
            .map((q) => (
              <button onClick={() => issue('cancelRecruit', q.unit.id)}>
                {q.unit.myth ? t.valk : t.recruits[(q.unit.role ?? 1) - 1]}{' '}
                · {Math.ceil(q.left / settings.tick)}s ×
              </button>
            ))}
          {tab === 2 && (
            <>
              <small>{t.army}</small>
              {row('formation', t.forms, r.formation)}
              {row('stance', t.stances, r.stance)}
              <h3>{t.extra}</h3>
              <small>
                {t.cost} ·{' '}
                {r.recruits
                  .filter((q) => q.camp !== undefined)
                  .map((q) => Math.ceil(q.left / settings.tick) + 's')
                  .join(' ')}
              </small>
              {row(
                'train',
                t.recruits,
              )}
            </>
          )}
          {tab === 3 && (
            <>
              <small>{t.bless}</small>
              <strong>{t.principal[r.setup.patron]}</strong>
              <small>{t.faith}</small>
              <h3>{t.minor}</h3>
              {t.gods.map((n, i) => (
                <button
                  aria-pressed={r.patrons.includes(i)}
                  disabled={r.patrons.includes(i) || r.patrons.length >= s.court.era}
                  onClick={() => issue('patron', i)}
                >
                  {n}
                </button>
              ))}
              <small>
                {t.summon}
              </small>
              <button disabled={!canSummon(s)} onClick={() => issue('summon')}>
                {portrait(courtFor(s.realm.setup.faction).id==='fjord'?'valkyrie':'colossus')}{t.valk}{' '}
                {r.recruits
                  .filter((q) => q.unit.myth)
                  .map((q) => Math.ceil(Math.max(0, q.left) / settings.tick) + 's')
                  .join(' ')}
              </button>
              <button
                disabled={r.favour < 50 || s.court.era < 3 || r.storm > s.tick || !s.war.yrsa.hp}
                onClick={() => issue('storm')}
              >
                {t.storm}
              </button>
            </>
          )}
          {tab === 4 && (
            <>
              <small>{t.rule}</small>
              {r.towns.map((a, i) => (
                <button onClick={() => d.pan(a, true)}>
                  {a.outpost ? t.outpost : t.courts[i]} · {a.ally ? t.ally : t.enemy} · {a.hp || t.fallen}
                </button>
              ))}
              <small>
                {t.hearts} {r.flirt} · {t.scandal} {r.scandal} · {t.peace}{' '}
                {Math.ceil(Math.max(0, r.truce - s.tick) / settings.tick)}s
              </small>
              {row('court', [t.flirt, t.truce, t.betray])}
            </>
          )}
        </section>
      )}
    </>
  )
}
