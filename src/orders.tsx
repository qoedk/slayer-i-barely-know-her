import {scoutLabel} from './i18n/animals'
import {scoutInService} from './sim/battle'
import {display,hint} from './bindings'
import {flight} from './data/flight'
import { healthLayers } from './data/graphics'
import {loadSize,dropZone} from './sim/airlift'
import {airLabels} from './i18n/flight'
import { crops, plans as farmPlans } from './data/settlement'
import { plotKey } from './sim/settlement'
import { useCommandHints } from './command-hints'
import { shinobi } from './sim/shinobi'
import {allows, dynasty, house} from './data/dynasty'
import {courtFor} from './i18n/registry'
import { disbandPlan } from './sim/disband'
import { portrait, preparePortraits, Voxel } from './voxel-icon'
import type { CommandIcon } from './data/voxels'
import { dynastyText as lore } from './i18n/dynasty'
import { mana, faction, active, flow } from './sim/dynasty'
import { saga } from './i18n/saga'
import { clean } from './match'
import { active as storyBook } from './storySave'
import { duty } from './sim/storyNaval'
import { passengerOrders, instruments as fieldHints } from './i18n/storyField'
import { beachhead, locationOf } from './data/storyMaps'
import { captions } from './i18n/realm'
import { TowerOrders, aimOrder, aimStart, table } from './realm'
import { campaignRules } from './data/saga'
import { forgeTracks, siegeStudies, tech, elite, armourCosts, campaign, research, rites } from './data/expansion'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Powers, ProjectProgress, Studies } from './court'
import { industry, recruits, requires, boat, hallUpgrades, upgrades } from './data/expansion'
import { workplace } from './sim/production'
import { buildingLevel, projectSite, projectTask, refusal, boats, type Decree } from './sim/court'
import { berthAvailable, cargo, collection, fisher, shipOrders, tripWood } from './sim/realm'
import { salvage, type Site } from './sim/settlement'
import { text as t, forgeEffect, listCost } from './i18n/court'
import { en } from './i18n/en'
import { clock, trainingRate } from './technology'
import { battle, ranks, type Troop } from './data/battle'
import { trainError, scoutError } from './sim/battle'
import { warText as war, price, troopName } from './i18n/battle'
import { soldierLabel, vesselLabel, worksLabel } from './i18n/storyRoster'
import { coast } from './i18n/coast'
import { economy, resources, blueprints, groups, plans, meadow, type Plan } from './data/settlement'
import { settings } from './data/harbour'
import type { Desk } from './strategy'
import { canOrderWorker, idleWorker, villagers, population, beds, complete, shortage, recruitError, crews } from './sim/settlement'
import { cost, deficit, ui, nameOf, task } from './i18n/strategy'
import { Icon } from './icons'
import './large-type.css'

type Art =
  | Plan
  | Troop
  | 'barracks'
  | 'attack'
  | 'grain'
  | 'timber'
  | 'ore'
  | 'workers'
  | 'idle'
  | 'build'
  | 'stop'
  | 'hall'
  | 'house'
  | 'farm'
  | 'store'
  | 'scout'
function Art({ kind }: { kind: Art }) {
  const figure = portrait(kind)
  if (figure) return figure
  if (kind === 'outpost') return <Art kind="hall" />
  if (kind === 'obelisk')
    return (
      <svg viewBox="0 0 40 40">
        <path fill="#f3cf86" d="M5 36h30v-4h-6L25 8l-5-7-5 7-4 24H5Z" />
        <path fill="#ba8035" d="M20 9h5l4 23h-9Z" />
      </svg>
    )
  if (kind === 'warden') return <Art kind="guard" />
  if (kind === 'ram') return <Art kind="catapult" />
  if (['witch', 'wizard', 'warlock', 'solar'].includes(kind)) return <Art kind="mage" />
  if (kind === 'tower')
    return (
      <svg class="carving" viewBox="0 0 40 40">
        <path fill="#b56e39" stroke="#ffdc96" d="M9 37l4-16-5-4v-7h24v7l-5 4 4 16ZM4 11L20 1l16 10Z" />
        <path d="M18 15h4v6h-4z" fill="#183539" />
      </svg>
    )
  if (kind === 'mine') return <Art kind="ore" />
  if (kind === 'yard') return <Art kind="timber" />
  const workers = (
    <>
      <path d="M5 33v-5q0-9 10-10h10q10 1 10 10v5l-15 4z" fill="#418583" />
      <path d="M11 20l9 10 9-10M20 30v5" fill="#1c555b" stroke="#f4c879" stroke-width="2.8" />
      <path d="M13 16l2 5 5 3 6-4 2-9-13-3z" fill="#e1a56d" />
      <path d="M11 13Q11 2 20 3q9 0 9 10l-6-4-3 3-4-1-2 5z" fill="#a14d29" />
      <path d="M10 13q10-4 19 0" fill="none" stroke="#ffe0a6" stroke-width="3" />
    </>
  )
  return (
    <svg
      viewBox="0 0 40 40"
      class="carving"
      stroke="#4e321d"
      stroke-width="1.25"
      stroke-linejoin="round"
      stroke-linecap="round"
      aria-hidden="true"
    >
      {kind === 'library' && (
        <path
          d="M3 7Q11 4 20 10Q29 4 37 7V32Q29 29 20 35Q11 29 3 32ZM20 10V35"
          fill="#32696a"
          stroke="#fdd084"
          stroke-width="2"
        />
      )}
      {kind === 'forge' && (
        <path
          d="M3 12H36L31 20H25L24 28L32 32H10L16 28L15 21Q6 21 3 12ZM18 4L20 9L22 4"
          fill="#b75739"
          stroke="#ffe0a2"
          stroke-width="2"
        />
      )}
      {(kind === 'sanctum' || kind === 'mage') && (
        <path
          d="M20 2L25 14L37 19L25 24L20 38L15 24L3 19L15 14Z"
          fill="#927bcc"
          stroke="#adfaff"
          stroke-width="2"
        />
      )}
      {kind === 'harbour' && (
        <g>
          <path d="M4 23Q20 29 36 23L31 33H10Z" fill="#d78a42" stroke="#fdd084" />
          <path d="M19 4v22" stroke="#fdd084" stroke-width="2" />
          <path d="M20 5l13 3v14l-13-3z" fill="#e7d5ac" />
          <path d="M23 6v14m6-13v14" stroke="#ac4235" stroke-width="3" />
          <path d="M2 36q5-4 9 0t9 0t9 0t9 0" fill="none" stroke="#7ad5cd" stroke-width="2" />
        </g>
      )}
      {(kind === 'range' || kind === 'archer') && (
        <g>
          {[16, 12, 8, 4].map((r, i) => (
            <circle cx="20" cy="20" r={r} fill={i % 2 ? '#ffebc1' : '#bf5941'} />
          ))}
          <path d="M20 20L36 3" stroke="#e4b46a" stroke-width="3" />
        </g>
      )}
      {(kind === 'workshop' || kind === 'catapult') && (
        <g>
          <path d="M6 17L20 2l14 15-14 11z" fill="#63bea9" stroke="#e8bd6b" stroke-width="2" />
          <path d="M20 3v21l-7-8z" fill="#cbfff9" />
          <path d="M3 19h34l-4 12H7Z" fill="#b7793b" />
          {[11, 29].map((x) => (
            <circle cx={x} cy="30" r="7" stroke="#efbb69" stroke-width="3" fill="#3c544e" />
          ))}
        </g>
      )}
      {kind === 'scout' && (
        <g>
          <path
            d="M9 36l3-13q-2-9 6-15l5-5 2 5q8 2 10 10l-4 3-6-3-3 6 3 12z"
            fill="#b9ab95"
            stroke="#ffd277"
            stroke-width="2"
          />
          <circle cx="25" cy="12" r="1.6" fill="#2a1d1a" stroke="none" />
          <path d="M18 8q-3 6 0 14" fill="none" stroke="#3a2a22" stroke-width="2.4" />
        </g>
      )}
      {kind === 'berserker' && (
        <path d="M4 5l11 9 5-6 5 6L36 5l-4 19-12 13L8 24Z" fill="#c65833" stroke="#ffd277" stroke-width="3" />
      )}
      {kind === 'guard' && (
        <g>
          <circle cx="20" cy="20" r="17" fill="#f3bd71" />
          <circle cx="20" cy="20" r="14" fill="#227376" />
          {[0, 90, 180, 270].map((a) => (
            <path transform={'rotate(' + a + ' 20 20)'} fill="#ffe29a" d="M20 6l4 10-4 4-4-4z" />
          ))}
          <circle cx="20" cy="20" r="5" fill="#e69a45" />
          <circle cx="19" cy="19" r="2" fill="#ffefb5" stroke="none" />
        </g>
      )}
      {kind === 'seer' && (
        <g transform="rotate(24 20 20)">
          <path d="M18 37V17h4v20z" fill="#d48349" />
          <path d="M20 1l8 9-8 12-8-12z" fill="#5ed5ca" stroke="#fdd68a" />
          <path d="M20 1v18l-7-9z" fill="#cafff3" stroke="none" />
          <path d="M10 10q2 11 10 12 9-1 10-12M17 25h6" fill="none" stroke="#f9bd69" stroke-width="2.8" />
        </g>
      )}
      {kind === 'attack' && (
        <g>
          <path d="M9 35V4" stroke="#f3bd71" stroke-width="3" />
          <circle cx="9" cy="4" r="3" fill="#f3bd71" />
          <path d="M11 7q6-5 13 0t13 0l-6 10 6 8q-8 3-14-1t-12 0z" fill="#b13a48" stroke="#ffcc79" />
          <path d="M16 11l4 3 3-5 3 6 4-3-2 8-11-2z" fill="#ffdb8d" />
        </g>
      )}
      {kind === 'grain' && (
        <g transform="rotate(26,20,20)">
          <path d="M20 38V12" stroke="#da9349" stroke-width="3" />
          <path d="M20 15Q13 10 20 1Q27 10 20 15" fill="#ffe993" />
          {[0, 1, 2].map((n) => (
            <g transform={'translate(0 ' + n * 7 + ')'}>
              <path d="M20 19Q9 18 10 8q9 3 10 11" fill="#e6a544" />
              <path d="M20 19Q31 18 30 8q-9 3-10 11" fill="#ffdb71" />
              <path d="M12 11l4 4m12-4-4 4" stroke="#fff1ae" />
            </g>
          ))}
        </g>
      )}
      {kind === 'timber' &&
        [
          [3, 12],
          [15, 15],
          [8, 5],
        ].map(([x, y]) => (
          <g transform={'translate(' + x + ' ' + y + ')'}>
            <path d="M1 10L11 1Q21-2 21 9l-9 10z" fill="#bd723c" />
            <path d="M8 11l9-8m-7 12 9-8" stroke="#7e3f22" stroke-width="2" />
            <circle cx="7" cy="15" r="6.8" fill="#ffcb7c" />
            <circle cx="7" cy="15" r="3.5" stroke="#b36129" fill="none" />
            <path d="M7 15l3 2" stroke="#b36129" />
          </g>
        ))}
      {kind === 'ore' && (
        <g stroke="#293b46">
          <path d="M3 29l8-16 11 2 6 14-9 7z" fill="#6796a1" />
          <path d="M9 29l6-20 8-6 10 6-5 19z" fill="#91c0ce" />
          <path d="M15 9l8 6 10-6-10-6z" fill="#dcf5ed" />
          <path d="M23 15l-4 14 9-1 5-19z" fill="#457489" />
          <path d="M17 33l6-12 9-3 5 11-6 6z" fill="#87acbc" />
          <path d="M17 33l12-3 8-1-6 6z" fill="#42687a" />
          <path d="M23 21l6 9 3-12z" fill="#c6e8ed" />
        </g>
      )}
      {kind === 'workers' && (
        <>
          <g transform="translate(-1 1) scale(.8)">{workers}</g>
          <g transform="translate(9 4) scale(.91)">{workers}</g>
        </>
      )}
      {kind === 'idle' && (
        <>
          {workers}
          <path d="M33 3l-1 10m0 4v.4" stroke="#ffda76" stroke-width="3" />
        </>
      )}
      {kind === 'build' && (
        <g transform="rotate(38,20,20)">
          <path d="M17 10h6v27h-6z" fill="#dca45d" />
          <path d="M16 25h8v9h-8z" fill="#88522c" />
          <path d="M6 4h27v13H6z" fill="#be773b" />
          <path d="M6 4h27v4H6z" fill="#f3bd72" />
          <path d="M9 4h4v13H9zm16 0h4v13h-4z" fill="#a9c4c6" />
        </g>
      )}
      {kind === 'stop' && (
        <>
          <path d="M12 4h16l8 8v16l-8 8H12l-8-8V12z" fill="#934837" stroke="#ffc687" />
          <path d="M13 20h14" stroke="#ffe9be" stroke-width="4" />
        </>
      )}
      {(kind === 'barracks' ||
        kind === 'hall' ||
        kind === 'house' ||
        kind === 'store' ||
        kind === 'farm') && (
        <>
          {kind === 'hall' && <path d="M5 22V10l16-9 14 9v12z" fill="#2f6269" stroke="#f2bc6e" />}
          <path d="M5 35V19l15-11 15 11v16z" fill="#9e5531" />
          <path d="M3 35h34M7 21v14m26 0V21" stroke="#e0aa63" stroke-width="2" />
          <path d="M15 35V22h10v13" fill="#502d23" />
          <path
            d="M3 22l-1-6q10-2 18-13 9 11 18 13l-1 6-17-12z"
            fill={kind === 'house' ? '#ad4b35' : '#37646e'}
            stroke="#ffc674"
            stroke-width="1.6"
          />
          <path d="M17 17l3-4 3 4-3 4zm-9 6h5v6H8zm19 0h5v6h-5z" fill="#ffde80" />
          {kind === 'farm' && (
            <g transform="translate(20,19) rotate(25)">
              {[0, 90, 180, 270].map((a) => (
                <path d="M0 0V-17h6v13z" fill="#f7db9f" transform={'rotate(' + a + ')'} />
              ))}
            </g>
          )}
          {kind === 'barracks' && (
            <g>
              <circle cx="20" cy="24" r="10" fill="#1e6a71" stroke="#ffd889" stroke-width="2" />
              <path d="M20 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" stroke="none" fill="#ffdfa1" />
            </g>
          )}
          {kind === 'store' && <path d="M23 25h14v11H23zm0 0 14 11m0-11L23 36" fill="#e8ad61" />}
        </>
      )}
    </svg>
  )
}

type ActionProps = {
  technology?: string
  picture?: string
  voxel?: CommandIcon
  kind: Art
  title: string
  nickname?: string
  detail?: string
  tip?: string
  action: (append: boolean) => void
  muted?: boolean
  reason?: string
  count?: number
  batch?: number
}
function Action({
  technology,
  picture,
  voxel,
  kind,
  title,
  nickname,
  detail,
  tip,
  action,
  muted,
  count,
  batch,
  reason,
}: ActionProps) {
  const quantity = batch && batch > 1 ? ' ×' + batch : ''
  const hint = [...new Set([(tip ?? title) + quantity, detail, reason ?? (muted ? ui.unavailable : '')])]
    .filter(Boolean)
    .join(' · ')
  const disabled = !!(muted || reason)
  return (
    <button
      class={'act' + (disabled ? ' muted' : '')}
      data-hint={hint}
      aria-description={hint}
      onClick={(e) => !disabled && action(e.shiftKey)}
      data-tech={technology}
      aria-label={title}
      aria-disabled={disabled}
    >
      {(picture && portrait(picture)) || (voxel ? <Voxel kind={voxel} /> : <Art kind={kind} />)}
      {count !== undefined && (
        <sup class="crew-count" title={ui.onJob}>
          {count}
        </sup>
      )}
      {nickname && <strong>{nickname}</strong>}
      <span>{title}{quantity}</span>
      {detail && <em>{detail}</em>}
    </button>
  )
}
function counter(amount: number) {
  return amount > economy.counterMax ? economy.counterMax + '+' : amount
}

export function Supply({ desk: d }: { desk: Desk }) {
  void d.revision.value
  const s = d.state
  const working = crews(s)
  const bar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // A minimum font size can enlarge text without changing the viewport.
    // The first label keeps the same one-line metrics in both layouts.
    const label = bar.current!.querySelector('b')!
    const hud = label.closest('#hud')!
    const size = () => hud.toggleAttribute('data-large-type', label.offsetHeight > settings.compactLabelHeight)
    let pending: number | undefined
    // Changing the HUD also changes the measured label's width. Apply
    // later font changes after resize delivery so the browser can finish it.
    const observer = new ResizeObserver(() => {
      if (pending !== undefined) return
      pending = requestAnimationFrame(() => {
        pending = undefined
        size()
      })
    })
    observer.observe(label)
    size()
    return () => {
      observer.disconnect()
      if (pending !== undefined) cancelAnimationFrame(pending)
      hud.removeAttribute('data-large-type')
    }
  }, [])
  return (
    <div ref={bar} class="supplies" aria-label={ui.stores}>
      {resources.map((k) => (
        <div
          title={
            (k === 'grain' && s.court.profile.style === 'host' ? ui.host : ui.action[k]) +
            ' · ' +
            working[k] +
            ' ' +
            ui.onJob + ' · ' + ui[k] + ' ' + s.stock[k]
          }
        >
          <span class="stock-art">
            <Voxel kind={k} />
            <sup class="crew-count">{working[k]}</sup>
          </span>
          <span>
            <b>{ui[k]}</b>
            <strong>{counter(s.stock[k])}</strong>
          </span>
        </div>
      ))}
      <div>
        <Art kind="workers" />
        <span>
          <b>{ui.workers}</b>
          <strong>{villagers(s)}</strong>
        </span>
      </div>
      <button onClick={() => d.openHall()} title={ui.populationTip} aria-label={ui.population}>
        <span>
          <b>{ui.population}</b>
          <strong>
            {population(s)}
            <i> / {beds(s)}</i>
          </strong>
        </span>
      </button>
      <button class="coins" onClick={() => (table.value = 0)} title={captions.mine + ' · ' + captions.gold + ' ' + s.realm.gold}>
        <span><b>◆ {captions.gold}</b><strong>{counter(s.realm.gold)}</strong></span>
      </button>
      <button class="mana" onClick={() => (table.value = 5)} title={lore.tip}>
        <span>
          <b>✦ {lore.aether}</b>
          <strong>{Math.floor(s.realm.path.aether)} <i>+{Number(flow(s).toFixed(2))}/s</i></strong>
        </span>
      </button>
      <button onClick={d.rally} title={hint('army',war.tooltip)} aria-label={war.army}>
        <Art kind="guard" />
        <span>
          <b>{war.army}</b>
          <strong>
            {s.war.army.filter((u) => u.kind !== 'scout').length}
          </strong>
        </span>
      </button>
    </div>
  )
}
function Building({ d, kind }: { d: Desk; kind: Plan }) {
  void d.revision.value
  const missing = shortage(d.state.stock, kind)
  return (
    <Action
      technology={'build-' + kind}
      voxel={kind}
      kind={kind}
      title={ui[kind]}
      nickname={clean.value ? undefined : saga.puns[kind]}
      detail={d.state.court.era < (requires[kind] ?? 0) ? en.ages[requires[kind]!] : cost(kind)}
      reason={d.state.court.era < (requires[kind] ?? 0) ? ui.error.age :
        missing ? deficit(missing, plans[kind].cost[missing] - d.state.stock[missing]) : undefined}
      tip={(kind==='house'?hint('house',ui.benefit[kind]):ui.benefit[kind]) + ' · ' + plans[kind].seconds + 's'}
      action={() => d.choose(kind)}
    />
  )
}
function Rally({ d }: { d: Desk }) {
  void d.revision.value
  const id = d.producer()
  return (
    <div class="rally-point">
      <button onClick={() => (d.setting.value = !d.setting.value)}>
        {d.setting.value ? saga.placePoint : '⚑ ' + saga.setPoint}
      </button>
      {id !== undefined && d.state.rallies[id] && (
        <button onClick={() => d.setPoint()}>{saga.clearPoint}</button>
      )}
    </div>
  )
}
function blocked(d: Desk, decree: Decree) {
  const reason = refusal(d.state, decree)
  return reason && t.error[reason]
}

function trainingBlock(d: Desk, kind: Troop | 'scout') {
  const s = d.state
  const error =
    kind === 'scout'
      ? scoutError(s)
      : d.siteGroup.value.some((id) => !trainError(s, id, kind))
        ? undefined
        : trainError(s, d.siteId.value, kind)
  if (!error) return
  if (error === 'grain' || error === 'ore' || error === 'timber')
    return deficit(error, ranks[kind].cost[error] - s.stock[error])
  return kind === 'scout' && error === 'busy' ? war.error.riding : war.error[error]
}



// Use production order, not separate lists for units and projects. Cancellation
// indices still belong to each payload's own queue.
function LocalOrders({ d, id }: { d: Desk; id: number }) {
  void d.revision.value
  const s = d.state
  const [expanded, setExpanded] = useState(false)
  const line = s.production[id]
  if (!line?.order.length) return null
  const site = s.sites.find((v) => v.id === id)
  const births = s.births.flatMap((birth, i) => (workplace(birth) === id ? [i] : []))
  const camp = s.war.camp.find((c) => c.site === id)
  const specials = s.realm.recruits.filter((q) => q.camp === id)
  let worker = 0,
    ship = 0,
    troop = 0,
    special = 0
  return (
    <div class={'unit-jobs' + (expanded && line.order.length > 1 ? ' expanded' : '')}>
      {line.order.length > 1 && (
        <button
          class="queue-size"
          aria-label={ui.production + ' · ' + line.order.length}
          aria-expanded={expanded}
          data-hint={ui.production}
          onClick={() => setExpanded(!expanded)}
        >
          {line.order.length} {expanded ? '▾' : '▴'}
        </button>
      )}
      {line.order.map((task, position) => {
        const job = (name: string, left: number, refund?: string, cancel?: () => void, total?: number) => {
          const label = ui.cancel + ' ' + name
          const hint = label + ' · ' + ui.refund + ' · ' + refund
          return (
            <span class={total ? 'unit-job study-queue' : 'unit-job'}>
              {position ? ui.queued + ' ' + (position + 1) : ui.inProgress} · {name}
              {!!total && !position && <progress max={total} value={total - left} />}
              {!position && (
                <b>{task === 'ship' && left === 1 ? ui.waiting : Math.ceil(left / settings.tick) + 's'}</b>
              )}
              {cancel && (
                <button aria-label={label} aria-description={hint} data-hint={hint} onClick={cancel}>
                  ×
                </button>
              )}
            </span>
          )
        }
        if (task === 'worker') {
          const index = births[worker++]!
          return job(
            t.worker + ' ' + worker,
            economy.training * settings.tick - line.training,
            economy.recruit + ' ' + ui.grain,
            () => d.issue({ type: 'realm', action: 'cancelWorker', index }),
          )
        }
        if (task === 'scout')
          return job(war.scout, s.war.scouting, price('scout'), () =>
            d.issue({ type: 'realm', action: 'cancelScout', index: 0 }),
          )
        if (task === 'ship' && site?.fleet) {
          const { hull, ticket } = shipOrders(site.fleet)[ship++]!
          const spec = ship === 1 && site.fleet.hull === undefined ? boat.cost : campaignRules.ships[hull]!
          return job(
            (clean.value ? captions.kinds : captions.ships)[hull]!,
            site.fleet.build,
            listCost({ grain: 0, timber: spec.timber, ore: spec.ore }),
            () => d.issue({ type: 'realm', action: 'cancelShip', index: id, ticket }),
          )
        }
        if (task === 'troop' && camp) {
          const index = troop++
          const kind = camp.queue[index]!
          const magic = Math.round(Math.min(mana(kind), dynasty.limit - s.realm.path.aether) * 100) / 100
          return job(
            war[kind],
            (ranks[kind].seconds * settings.tick - camp.time) / trainingRate(kind, site?.level ?? 1),
            price(kind) + (magic ? ' + ' + magic + ' ' + lore.aether : ''),
            () => d.withdraw(index),
          )
        }
        if (task === 'special') {
          const recruit = specials[special++]!
          const cost = campaignRules.specialCost
          return job(
            troopName(recruit.unit),
            recruit.left,
            cost.gold + ' ' + captions.gold + ' + ' + cost.grain + ' ' + ui.grain,
            () => d.issue({ type: 'realm', action: 'cancelRecruit', index: recruit.unit.id }),
          )
        }
        const project = s.court.projects.find((q) => projectSite(q) === id && projectTask(q) === task)
        return (
          project &&
          job(
            task === 'engines'
              ? lore.engines
              : task === 'armour' || task === 'melee' || task === 'archery'
                ? ui[task]
                : task === 'ram' || task === 'catapult'
                  ? t.study + ' ' + war[task]
                  : t.upgrade,
            project.left,
            listCost(project.paid),
            task === 'upgrade' || task === 'troop' || task === 'ship'
              ? undefined
              : () => d.change({ action: 'cancelSpecialist', site: id, task }),
            project.total,
          )
        )
      })}
    </div>
  )
}
function Training({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    c = s.war.camp.find((a) => a.site === d.siteId.value)
  if (!c) return null
  const site = s.sites.find((v) => v.id === c.site)!
  const producers=d.siteGroup.value.length ? d.siteGroup.value : [site.id]
  const active = s.production[c.site]?.order[0] === 'troop' ? c.queue[0] : undefined
  const progress = active ? Math.floor((100 * c.time) / (ranks[active].seconds * settings.tick)) : 0
  return (
    <>
      <div class="focus-label">
        <strong>
          {worksLabel(s, site)} · {ui.population} {population(s)}/{beds(s)}
        </strong>
        <em title={c.queue.map((k) => war[k]).join(' · ')}>
          {active
            ? war[active] + ' ' + progress + '%  ·  ' + c.queue.length
            : c.queue.length
              ? ui.queued
              : war.ready}
        </em>
        {active && (
          <div class="training-line">
            <i style={{ width: progress + '%' }} />
          </div>
        )}
      </div>
      <Rally d={d} />
      {recruits[site.kind]!.filter((k) => allows(faction(s), k)).map((kind) => (
        <Action
          kind={kind}
          technology={'train-' + kind}
          title={war[kind]}
          detail={
            s.court.era < (requires[kind] ?? 0)
              ? en.ages[requires[kind]!]
              : price(kind,faction(s).siegeDiscount) + (mana(kind) ? ' · ✦' + mana(kind) : '')
          }
          tip={
            war.troopTip[kind] +
            ' · ' +
            Math.ceil(ranks[kind].seconds / trainingRate(kind, site.level ?? 1)) +
            's'
          }
          action={() => d.enlist(kind)}
          reason={trainingBlock(d, kind)}
        />
      ))}
      {site.kind === 'workshop' &&
        siegeStudies.map((action) => (
          <Action
            key={action}
            technology={'study-' + action}
            kind={action}
            title={t.study + ' ' + war[action]}
            tip={t.perk.combat + ' · ' + research.seconds + 's'}
            detail={s.court.studied.includes(action) ? t.researched : listCost(tech)}
            reason={blocked(d, { action, site: site.id })}
            action={() => d.change({ action, site: site.id })}
          />
        ))}
      {site.kind === 'workshop' && (
        <Action
          kind="workshop"
          technology={'engines' + (s.realm.path.siege + 1)}
          title={lore.engines + ' · ' + s.realm.path.siege + '/3'}
          detail={
            s.realm.path.siege >= 3
              ? t.error.max
              : s.realm.path.siege >= s.court.era
                ? en.ages[s.realm.path.siege + 1]
                : dynasty.siegeCost * (1 + s.realm.path.siege) + ' ' + ui.ore
          }
          reason={blocked(d, { action: 'engines', site: site.id })}
          action={() => d.change({ action: 'engines', site: site.id })}
        />
      )}
      {site.kind === 'barracks' && (
        <Action
          picture="mounted"
          kind="berserker"
          title={captions.recruits[1]!}
          detail={captions.cost.split(' · ').at(-1)}
          tip={captions.cost + ' · ' + campaignRules.musterSeconds + 's'}
          reason={
            !s.court.era
              ? t.error.age
              : !producers.some(id=>(s.production[id]?.order.filter(job=>job==='special'||job==='troop').length??0)<battle.queue)
                ? war.error.busy
              : population(s) + 2 > beds(s)
                ? war.error.limit
                : s.realm.gold < campaignRules.specialCost.gold ||
                    s.stock.grain < campaignRules.specialCost.grain
                  ? t.error.cost
                  : undefined
          }
          action={() => producers.forEach((id) => {
            if (s.sites.some((v) => v.id === id && complete(v))) d.issue({ type: 'realm', action: 'train', index: 1, crew: [id] })
          })}
        />
      )}

      <Action
        kind="guard"
        title={war.rally}
        detail={display('army')}
        action={d.rally}
        reason={!s.war.army.length ? ui.noArmy : undefined}
      />
    </>
  )
}
// The last group selected decides which commands appear. Keep the
// other members visible when a Shift-click changes that command bar.
function Disband({ d }: { d: Desk }) {
  void d.revision.value
  const confirm = d.disband.value
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const current = () => disbandPlan(d.state, {
    crew: d.ids.value, army: d.soldiers.value, boats: d.fleet.value,
  })
  const { count, protectedCount, goods, order } = confirm ?? current()
  const cancel = () => { d.disband.value = null }
  useLayoutEffect(() => {
    if (!confirm) return
    const box = dialog.current!
    box.showModal()
    return () => {
      box.close()
      d.disband.value = null
      trigger.current?.focus({ preventScroll: true })
    }
  }, [confirm, d])
  const tip = [count ? t.disbandTip : '', protectedCount ? t.safe : ''].filter(Boolean).join(' ')
  return (
    <>
      <button ref={trigger} class="disband" data-hint={tip} aria-description={tip}
        aria-disabled={!count} aria-haspopup="dialog"
        onClick={() => {
          const plan = current()
          if (plan.count) d.disband.value = plan
        }}>
        {t.disband} {count}
        {!!protectedCount && <small>{t.protected} {protectedCount}</small>}
      </button>
      {confirm && (
        <dialog ref={dialog} class="disband-check" onClose={cancel} aria-labelledby="disband-name"
          aria-describedby="disband-detail">
          <h2 id="disband-name">{count === 1 ? t.disbandOne : t.disbandMany.replace('{count}', String(count))}</h2>
          <div id="disband-detail">
            <ul>
              {!!order.crew.length && <li>{ui.workers}<b>{order.crew.length}</b></li>}
              {!!order.army.length && <li>{war.army}<b>{order.army.length}</b></li>}
              {!!order.boats.length && <li>{t.ships}<b>{order.boats.length}</b></li>}
              {!!goods && <li>{t.left}<b>{goods}</b></li>}
            </ul>
            {!!protectedCount && <p><strong>{t.protected} {protectedCount}</strong> · {t.safe}</p>}
            <p>{t.noRefund}</p>
          </div>
          <footer>
            <button onClick={cancel}>{t.keepUnits}</button>
            <button class="danger" onClick={() => {
              d.issue(order)
              d.selectUnits(
                d.ids.value.filter((id) => !order.crew.includes(id)),
                d.soldiers.value.filter((id) => !order.army.includes(id)),
                d.fleet.value.filter((id) => !order.boats.includes(id)),
              )
              cancel()
            }}>{t.disband} {count}</button>
          </footer>
        </dialog>
      )}
    </>
  )
}
function OtherGroups({ d }: { d: Desk }) {
  const panel = d.panel.value
  return (
    <>
      {panel !== 'army' && !!d.soldiers.value.length && <small>{war.army} ×{d.soldiers.value.length}</small>}
      {panel !== 'crew' && !!d.ids.value.length && <small>{ui.workers} ×{d.ids.value.length}</small>}
      {panel !== 'fleet' && !!d.fleet.value.length && <small>{t.fleet} ×{d.fleet.value.length}</small>}
    </>
  )
}
function Army({ d }: { d: Desk }) {
  void d.revision.value
  const units = d.state.war.army.filter((u) => d.soldiers.value.includes(u.id))
  const charter=storyBook?.battle
  const chartered=charter?.navy
  const lifts=units.filter(u=>u.kind==='airlift' && u.id!==chartered)
  const loaded=lifts.reduce((n,u)=>n+loadSize(u),0)
  const canDrop=lifts.some(u=>loadSize(u)&&dropZone(d.state,u))
  const action = units[0]?.action
  const agent=units.find(u=>shinobi(d.state,u))
  const ruse=d.state.war.ruse
  const wait=Math.max(0,Math.ceil((ruse.ready-d.state.tick)/settings.tick))
  const paper=ruse.tower
  return (
    <>
      <div class="focus-label">
        <strong>{units.length === 1 ? soldierLabel(d.state, units[0]!, clean.value) ?? troopName(units[0]!) : units.length + ' ' + war.troops}</strong>
        {chartered && units.some(u=>u.id===chartered) && (
          <small>
            <br />
            {charter?.landed ? fieldHints.inside : d.state.aboard===chartered ? fieldHints.onCarpet : fieldHints.prepareFlight}
          </small>
        )}
        <OtherGroups d={d} />
        <em>
          {agent?.hidden ? war.hidden : agent?.still ? war.hiding : units.some((u) => u.explore)
            ? war.exploring
            : units.some((u) => u.target)
              ? war.fighting
              : action === 'attack'
                ? war.advance
                : action === 'return'
                  ? war.return
                  : action === 'move'
                    ? war.move
                    : war.defence}
        </em>
      </div>
      {!!lifts.length&&<>
        <Action kind="airlift" title={airLabels.load} tip={airLabels.loadTip} detail={airLabels.full+' '+loaded+' / '+lifts.length*flight.capacity} muted={loaded===lifts.length*flight.capacity} action={()=>d.command('embarkAir')}/>
        <Action kind="guard" title={airLabels.unload} tip={airLabels.unloadTip} detail={loaded&&!canDrop?airLabels.blocked:undefined} muted={!canDrop} action={()=>d.command('landAir')}/>
      </>}
      {units.some((u) => u.kind !== 'scout') && (
        <Action kind="guard" voxel="wall" title={captions.stand} tip={hint('stand',captions.standHint)}
          detail={(units.every((u) => u.station || u.kind === 'scout') ? '✓ ' : '')+display('stand')}
          action={d.stand} />
      )}
      {!d.state.realm.setup.theatre && d.state.war.town.hall > 0 && (
        <Action
          kind="attack"
          title={war.attack}
          tip={war.tip}
          action={(append) => d.command('assault', undefined, append)}
        />
      )}
      {!d.state.realm.setup.theatre && d.state.war.aggressive && (
        <Action kind="guard" title={t.defend} action={(append) => d.march(meadow.drop, append)} />
      )}
      {units.some((u) => u.kind === 'scout') && (
        <Action kind="scout" title={war.explore} tip={hint('explore',war.exploreTip)} action={d.explore} />
      )}
      {agent && <Action kind="tower" title={war.decoy} muted={wait>0} tip={war.decoyTip+' '+war.hiddenTip}
        detail={paper?paper.hits+' · '+Math.ceil((paper.until-d.state.tick)/settings.tick)+'s':wait?wait+'s':undefined}
        action={()=>{if(!wait)d.command('decoy')}}/>}
      <Action kind="stop" title={war.halt} action={() => d.command('halt')} />
      <Action kind="hall" title={war.recall} action={(append) => d.command('recall', undefined, append)} />
      <Action kind="barracks" title={ui.barracks} action={d.camp} />
    </>
  )
}
function Upcoming({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state
  const labels: string[][] = []
  if (d.queenSelected.value) labels.push(s.waypoints.map(() => ui.waypoint))
  for (const id of d.ids.value) {
    labels.push(
      s.workers[id]!.pending.map((j) => {
        if (j.type === 'gather') return ui[j.resource]
        if (j.type === 'build') {
          const site = s.sites.find((v) => v.id === j.site)
          return site ? worksLabel(s, site) : ui.build
        }
        return ui.waypoint
      }),
    )
  }
  for (const u of s.war.army) {
    if (d.soldiers.value.includes(u.id))
      labels.push(
        u.pending.map((j) =>
          j.action === 'attack' ? war.attack : j.action === 'return' ? war.recall : ui.waypoint,
        ),
      )
  }
  const queue = labels.find((q) => q.length)
  if (!queue) return null
  const others = labels.some((q) => q.join() !== queue.join())
  return (
    <div class="upcoming" role="status" title={queue.join(' → ') + ' · ' + ui.queueTip}>
      <b>{ui.next}</b>
      {queue.slice(0, 3).map((text, index) => (
        <span key={index}>
          <i>{index + 1}</i>
          {text}
        </span>
      ))}
      {queue.length > 3 && <span>+{queue.length - 3}</span>}
      {others && <em>{ui.mixed}</em>}
    </div>
  )
}
function Library({ d, site }: { d: Desk; site: Site }) {
  // Completing a building or a study changes the catalogue without
  // changing the selected room or the scroll position.
  void d.revision.value
  const s = d.state
  const list = s.sites.filter(complete)
  const library = site.id
  const pages = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState<'start' | 'middle' | 'end'>('start')
  function page(direction: number) {
    const list = pages.current!
    list.scrollBy({ top: direction * list.clientHeight, behavior: 'instant' })
  }
  const kinds = blueprints.filter((kind) => kind === 'hall' || list.some((v) => v.kind === kind))
  function updateEdge({ scrollTop, scrollHeight, clientHeight }: HTMLDivElement) {
    setEdge(scrollTop <= 0 ? 'start' : Math.ceil(scrollTop + clientHeight) >= scrollHeight ? 'end' : 'middle')
  }
  useLayoutEffect(() => {
    // At the last page, a shorter window can reveal more rows below the
    // fold without a scroll event. New building types can add rows too.
    const element = pages.current!
    const observer = new ResizeObserver(() => updateEdge(element))
    observer.observe(element)
    return () => observer.disconnect()
  }, [kinds.length])
  return (
    <section class="library-list royal-panel">
      <ProjectProgress d={d} building={library} />
      <div class="catalogue-pages">
        <button aria-label={ui.previousPage} title={ui.previousPage} aria-disabled={edge === 'start'}
          onClick={() => page(-1)}><Icon id="right" /></button>
        <button aria-label={ui.nextPage} title={ui.nextPage} aria-disabled={edge === 'end'}
          onClick={() => page(1)}><Icon id="right" /></button>
      </div>
      <div ref={pages} class="catalogue-scroll" onScroll={e => updateEdge(e.currentTarget)} onFocusIn={e => {
        const node = (e.target as HTMLElement).closest<HTMLElement>('[data-tech]')?.dataset.tech
        if (node) d.studyNode.value = node
      }}>
        <strong>{ui.catalogue}</strong>
        {kinds.map((kind) => {
          const level = buildingLevel(s, kind)
          const order = { action: 'improve', library, kind, level: level + 1 } as const
          const cost = (kind === 'hall' ? hallUpgrades : upgrades)[level - 1]
          const queued = s.court.projects.some((q) => q.action === 'improve' && q.kind === kind)
          const reason = queued ? ui.queued : blocked(d, order)
          const seconds = kind === 'hall' ? rites[level - 1]?.seconds
            : house(s.realm.setup.faction).studySeconds ?? research.seconds
          const gain = kind === 'tower' ? ui.tier[level] : kind === 'hall'
            ? level === 1 ? saga.arrows : saga.fortify
            : t.benefit[kind in t.benefit ? (kind as keyof typeof t.benefit) : 'camp']
          const hint = cost ? [gain, listCost(cost), seconds + 's', reason].filter(Boolean).join(' · ') : t.error.max
          return (
            <div class="catalogue-levels" key={kind}>
              <button
                data-tech={'upgrade-' + (kind === 'hall' ? 'main' : kind) + '-' + Math.min(level + 1, 3)}
                aria-disabled={!cost || !!reason}
                data-hint={hint}
                aria-description={hint}
                onClick={() => cost && !reason && d.change(order)}
              >
                <Voxel kind={kind} />
                <span class="study-title">{ui[kind]}</span>
                <span class="study-level">{t.level} {en.numbers[level - 1]}{cost && ' → ' + en.numbers[level]}</span>
                <small>{gain}</small>
                <small>{!cost ? t.error.max : [listCost(cost), seconds + 's', queued ? ui.queued :
                  reason === t.error.age ? t.needsAge + en.ages[level] : reason].filter(Boolean).join(' · ')}</small>
              </button>
            </div>
          )
        })}
        <Studies d={d} library={library} />
      </div>
    </section>
  )
}
function Property({ d, site }: { d: Desk; site: Site }) {
  void d.revision.value
  const [confirm, setConfirm] = useState(false)
  const level = site.level ?? 1
  return (
    <div class={confirm ? 'property' : 'property site-upgrades'}>
      {confirm ? (
        <>
          <span>
            {t.refund} {listCost(salvage(site))}{' '}
            {site.fleet?.trips.length
              ? ' · ' + t.boatsLost
              : site.fleet?.build || d.state.war.camp.find((c) => c.site === site.id)?.queue.length
                ? ' · ' + t.refunded
                : ''}
          </span>
          <button class="danger" onClick={d.demolish}>
            {t.confirm}
          </button>
          <button onClick={() => setConfirm(false)}>{t.keep}</button>
        </>
      ) : (
        <>
          <span>
            {d.siteGroup.value.length > 1 ? ui.group + ' × ' + d.siteGroup.value.length + ' · ' : ''}
            {t.level} {en.numbers[level - 1]} {site.kind === 'tower' ? ui.tier[level - 1] : ''}
          </span>
          {!!site.loss && (
            <button onClick={() => d.repair(site.id)}>
              {saga.repair} · {listCost(campaign.repair)}
            </button>
          )}
          <button class="danger" onClick={() => setConfirm(true)}>
            {t.remove}
          </button>
        </>
      )}
    </div>
  )
}
function Fleet({ d }: { d: Desk }) {
  void d.revision.value
  const ships = d.state.realm.ships.filter((v) => d.fleet.value.includes(v.id))
  const one = ships.length === 1 ? ships[0] : undefined
  if (!ships.length) return null
  const task = (v: (typeof ships)[number]) => duty(storyBook?.battle, v.id)
  const mobile = ships.filter((v) => task(v) !== 'stranded' && task(v) !== 'escort')
  const laden = mobile.find((v) => v.kind !== fisher && cargo(v) > 0 && task(v) !== 'rescue' && task(v) !== 'wait' && task(v) !== 'ferry' && task(v) !== 'passage' && task(v) !== 'towline')
  const crossing = laden && task(laden)
  const beach = crossing === 'beach' || crossing === 'freight' ? crossing : undefined
  const mission = one && task(one)
  const state = (v: (typeof ships)[number]) =>
    v.kind === fisher
      ? (v.catch ?? 0) > 0
        ? captions.hauling
        : v.timer
          ? (v.driftwood ?? d.state.sites.find((p) => p.id === v.port)?.fleet?.trade)
            ? captions.salvaging : captions.fishing
          : captions.sailing
      : v.path.length
        ? captions.sailing
        : captions.anchored
  return (
    <>
      <div class="focus-label">
        <strong>{one ? vesselLabel(d.state, one, clean.value) : ships.length + ' · ' + [...new Set(ships.map((v) => captions.kinds[v.kind]))].join(', ')}</strong>
        <OtherGroups d={d} />
        <em>{one ? d.shipLabel(one.id) + ' · ' + state(one) : captions.steer}</em>
        {mission && !beach && <em>{passengerOrders[mission]}</em>}
      </div>
      {laden && (
        <Action
          kind="harbour"
          title={beach ? passengerOrders[beach] : captions.landHere}
          tip={captions.steer}
          action={() => {
            aimStart.value = undefined
            if (beach) {
              aimOrder.value = undefined
              d.issue({ type: 'realm', action: 'beach', index: laden.id, p: locationOf(beachhead(beach)!) })
              return
            }
            aimOrder.value = { type: 'realm', action: 'beach', index: laden.id }
          }}
        />
      )}
      {mobile.length > 0 && <Action
        kind="stop"
        title={captions.anchor}
        tip={ships.every((v) => v.kind === fisher) ? captions.fishTip : captions.steer}
        action={() => {
          for (const v of mobile)
            d.issue({ type: 'realm', action: 'sail', index: v.id, p: { x: v.x, z: v.z } })
        }}
      />}
    </>
  )
}
function Port({ d, site }: { d: Desk; site: Site }) {
  void d.revision.value
  const ports = d.state.sites.filter((v) =>
    (d.siteGroup.value.length ? d.siteGroup.value.includes(v.id) : v.id === site.id) && v.fleet && complete(v),
  )
  const fishing = ports.filter((v) => !refusal(d.state, { action: 'launch', site: v.id }))
  // The number and the combined price must reflect the orders we can pay for now.
  const offer = (kind: number, docks: number) => {
    const { timber, ore } = campaignRules.ships[kind]!
    const batch = Math.min(docks,
      timber ? Math.floor(d.state.stock.timber / timber) : Infinity,
      ore ? Math.floor(d.state.stock.ore / ore) : Infinity)
    const n = Math.max(1, batch)
    return { batch, detail: listCost({ grain: 0, timber: timber * n, ore: ore * n }) }
  }
  const fleetOrder = offer(fisher, fishing.length)
  const cargo = d.state.court.studied.includes('boat') ? boat.improved : boat.cargo
  const total = ports.reduce((n, p) => n + boats(d.state, p), 0)
  const slots = ports.reduce((n, p) => n + (p.level ?? 1), 0)
  const wood = ports.reduce((n, p) => {
    const f = p.fleet!
    return n + f.trips.filter((_, i) => tripWood(f, i)).length +
      d.state.realm.ships.filter((v) => v.kind === fisher && v.port === p.id && (v.driftwood ?? f.trade)).length
  }, 0)
  const modes = new Set(ports.map((p) => collection(p.fleet!)))
  return (
    <>
      <div class="focus-label">
        <strong>{worksLabel(d.state, site, clean.value)}</strong>
        <em>
          {t.fleet} · {total}/{slots}
        </em>
        <em>
          {t.fish}&nbsp;{total - wood} · {t.trade}&nbsp;{wood}
        </em>
      </div>
      <Rally d={d} />
      <Action
        kind="harbour"
        voxel="fish"
        title={t.launch}
        nickname={clean.value ? undefined : captions.ships[fisher]}
        {...fleetOrder}
        tip={t.launch + ' · ' + boat.seconds + 's'}
        reason={fishing.length ? undefined : ports.length && ports.every(v => shipOrders(v.fleet!).length >= battle.queue) ? t.error.portFull : blocked(d, { action: 'launch', site: site.id })}
        action={() => fishing.slice(0, fleetOrder.batch).forEach((v) => d.change({ action: 'launch', site: v.id }))}
      />
      <div role="group" aria-label={t.collection} class="catch-policy">
        {(['fish', 'wood', 'balanced'] as const).map((mode) => {
          const selected = modes.has(mode) && (modes.size > 1 ? 'mixed' : true)
          const hint = [mode === 'balanced' ? t.balancedTip : t.catchTip, cargo + ' ' + t.perLoad, t.finishCargo].join(' · ')
          return (
            <button key={mode} aria-pressed={selected} data-hint={hint} aria-description={hint}
              onClick={() => ports.forEach((v) => d.change({ action: 'trade', site: v.id, collection: mode }))}>
              <span aria-hidden="true">{selected === 'mixed' ? '–' : selected ? '✓' : ''}</span>
              {mode === 'wood' ? t.trade : t[mode]}
            </button>
          )
        })}
      </div>
      {[0, 1].map((kind) => {
        const spec = campaignRules.ships[kind]!
        const ready = ports.filter((v) => berthAvailable(d.state, v, kind))
        const order = offer(kind, ready.length)
        return (
          <Action
            kind={kind ? 'attack' : 'harbour'}
            picture={kind ? 'warship' : 'ferry'}
            voxel="sail"
            title={captions.kinds[kind]!}
            nickname={clean.value ? undefined : captions.ships[kind]}
            {...order}
            tip={captions.navy + ' · ' + campaignRules.shipSeconds[kind] + 's'}
            reason={
              !ready.length && ports.every((v) => shipOrders(v.fleet!).length >= battle.queue)
                ? t.error.portFull
                : !ready.length
                  ? ui.error.berth
                  : d.state.stock.timber < spec.timber
                    ? deficit('timber', spec.timber - d.state.stock.timber)
                    : d.state.stock.ore < spec.ore
                      ? deficit('ore', spec.ore - d.state.stock.ore)
                      : undefined
            }
            action={() => d.issue({ type: 'realm', action: 'ship', index: kind, crew: ready.slice(0, order.batch).map((v) => v.id) })}
          />
        )
      })}
    </>
  )
}
export function Orders({ desk: d }: { desk: Desk }) {
  const desk = useCommandHints()
  void d.revision.value
  const s = d.state,
    which = d.panel.value,
    crew = s.workers.filter((w) => d.ids.value.includes(w.id))
  const idle = s.workers.filter(idleWorker).length
  const site = s.sites.find((v) => v.id === d.siteId.value)
  const plan = d.plan.value
  const progress = site && Math.floor((100 * site.progress) / (settings.tick * plans[site.kind].seconds))
  const hallLevel = d.northern.value ? s.northLevel : s.hallLevel
  const building = which === 'hall' ? workplace(d.northern.value) : site?.id
  const line = building === undefined ? undefined : s.production[building]
  const workers = line?.order.filter(task => task === 'worker').length ?? 0
  const trained = Math.floor((100 * (line?.training ?? 0)) / (settings.tick * economy.training))
  const workerStatus = line?.order[0] === 'worker' ? ui.training + ' ' + trained + '%' : ui.queued
  const training = recruitError(s)
  const towers = site?.kind==='tower' ? s.sites.filter(v=>v.kind==='tower' && complete(v) &&
    (d.siteGroup.value.length ? d.siteGroup.value.includes(v.id) : v.id===site.id)) : []
  const posted=towers.reduce((n,v)=>n+(v.garrison?.length??0),0)
  const titles = crew.map(task)
  const working = crews(s)
  const aircraft = s.court.era >= (requires.hangar ?? 0)
  useEffect(() => preparePortraits(aircraft), [aircraft])
  const current = d.escort.value ? coast.march : titles.every((t) => t === titles[0]) ? titles[0] : ui.pick
  return (
    <div ref={desk} class={'desk ' + which} aria-label={ui.commands}>
      {!d.council.value && building !== undefined && (which === 'hall' || (which === 'site' && site?.kind !== 'library')) &&
        <LocalOrders key={'jobs-' + building} d={d} id={building} />}
      {!storyBook && (which === 'crew' || which === 'army' || which === 'fleet') && <Disband d={d} />}
      {which === 'army' && <Army d={d} />}
      {which === 'fleet' && <Fleet d={d} />}
      {which === 'site' && site && complete(site) && <Property key={site.id} d={d} site={site} />}
      {which === 'site' && site && recruits[site.kind] && complete(site) && <Training d={d} />}
      {which === 'queen' && (
        <>
          <div class="focus-label">
            <strong>
              {en.health} · {s.war.yrsa.hp}/{ranks.queen.hp}
            </strong>
            <div class="training-line">
              <i style={{ width: (100 * s.war.yrsa.hp) / ranks.queen.hp + '%' }} />
            </div>
            <em>{en.moveQueen}</em>
          </div>
          <Powers d={d} />
          <Action kind="mage" title={lore.paths} action={() => (table.value = 5)} />
          <Action kind="workers" title={coast.party} tip={coast.need} action={d.party} />
          <Action kind="stop" title={ui.stop} action={d.stopQueen} />
        </>
      )}
      {which === 'none' && (
        <>
          <Action
            kind="idle"
            voxel="idle"
            title={ui.idle + '  ·  ' + idle}
            tip={hint('idle',ui.selectIdle)}
            action={d.showIdle}
            reason={!idle ? ui.empty : undefined}
          />
          <Action kind="workers" title={ui.all} action={d.all} reason={!s.workers.some(canOrderWorker) ? ui.empty : undefined} />
          <Action kind="build" voxel="build" title={ui.build} tip={hint('build',ui.build)} action={d.openBuild} />
          <Action kind="hall" title={ui.hall} tip={hint('hall',ui.hall)} action={() => d.openHall()} />
          <Action kind="barracks" title={ui.barracks} tip={ui.benefit.barracks} action={d.camp} />
        </>
      )}
      {which === 'crew' && (
        <>
          <div class="focus-label">
            <strong>{crew.length === 1 ? nameOf(crew[0]!) : crew.length + ' ' + ui.workers}</strong>
            <OtherGroups d={d} />
            <em>{current}</em>
          </div>
          {resources.map((k) => (
            <Action
              kind={k}
              voxel={k}
              title={ui[k]}
              tip={ui.action[k] + ' · ' + working[k] + ' ' + ui.onJob}
              count={working[k]}
              action={(append) => d.gather(k, undefined, append)}
            />
          ))}
          <Action kind="build" voxel="build" title={ui.build} tip={hint('build',ui.build)} action={d.openBuild} />
          <Action kind="stop" title={ui.stop} action={() => d.order({ type: 'stop' })} />
        </>
      )}
      {which === 'plans' &&
        (plan ? (
          <div class="placing">
            <div class="property">
              {(plan === 'harbour' ? (['berths'] as const) : (['meadow', 'east', 'north'] as const)).map(
                (area) => (
                  <button
                    aria-pressed={d.zone.value === area}
                    disabled={area === 'north' && !s.captured}
                    title={area === 'north' && !s.captured ? ui.error.conquer : t.zone[area]}
                    onClick={() => d.district(area)}
                  >
                    {t.zone[area]}
                  </button>
                ),
              )}
            </div>
            <Voxel kind={plan} />
            <span>
              <strong>
                {ui[plan]} · {cost(plan)}
              </strong>
              <em>{d.problem.value || ui.placing}</em>
            </span>
          </div>
        ) : (
          <div class="blueprints">
            {groups.map((list, i) => (
              <section>
                <h4>{ui.categories[i]}</h4>
                {list
                  .filter((k) => k !== 'obelisk' || faction(s).monuments)
                  .map((kind) => (
                    <Building d={d} kind={kind} />
                  ))}
                {list.includes('tower') &&
                  (['wall', 'gate'] as const).map((kind) => (
                    <Action
                      kind={kind === 'wall' ? 'build' : 'hall'}
                      voxel={kind}
                      title={captions.works[kind]}
                      detail={campaignRules.building[kind] + ' ' + captions.stone}
                      tip={captions.land}
                      reason={s.realm.stone < campaignRules.building[kind] ? ui.more + ' · ' + (campaignRules.building[kind] - s.realm.stone) + ' ' + captions.stone : undefined}
                      action={() => {
                        if (s.realm.stone >= campaignRules.building[kind]) {
                          aimStart.value = undefined
                          aimOrder.value = {
                            type: 'realm',
                            action: 'build',
                            index: 0,
                            kind,
                            crew: [...d.ids.value],
                          }
                          d.back()
                        }
                      }}
                    />
                  ))}
              </section>
            ))}
          </div>
        ))}
      {which === 'hall' && (
        <>
          <Action
            kind="mage"
            title={lore.paths}
            detail={s.realm.path.skills.length + '/' + s.hallLevel}
            action={() => (table.value = 5)}
          />
          <div class="focus-label">
            <strong>
              {d.northern.value
                ? war.keep
                : clean.value
                    ? ui.hall
                    : saga.puns.hall}{' '}
              · {en.numbers[hallLevel - 1]}{d.siteGroup.value.length>1?' ×'+d.siteGroup.value.length:''}
            </strong>
            <em>
              {workers
                ? workerStatus + ' · ' + workers
                : training
                  ? ui.error[training]
                  : ui.ready}
            </em>
          </div>
          <Action
            kind="workers"
            title={ui.train}
            detail={economy.recruit + ' ' + ui.grain}
            reason={training && ui.error[training]}
            tip={(d.northern.value || d.siteGroup.value.length ? ui.train : hint('recruit',ui.train)) + ' · ' + economy.training + 's'}
            action={() => d.train()}
          />
          {!d.northern.value && (
            <Action
              kind="scout"
              title={war.scout}
              detail={
                s.war.scouting
                  ? Math.ceil(s.war.scouting / settings.tick) + 's'
                  : scoutInService(s)
                    ? '1 / 1'
                    : price('scout')
              }
              tip={scoutLabel(courtFor(s.realm.setup.faction).art.scout, clean.value) + ' · ' + war.troopTip.scout + ' · ' + ranks.scout.seconds + 's'}
              reason={trainingBlock(d, 'scout')}
              action={d.scout}
            />
          )}
          <Rally d={d} />
          <Action
            kind="hall"
            title={t.title}
            detail={en.ages[s.court.era]}
            action={() => (d.council.value = true)}
          />
          <Action kind="build" voxel="build" title={ui.build} action={d.openBuild} />
        </>
      )}
      {which === 'site' && site && (!recruits[site.kind] || !complete(site)) && (
        <>
          {!site.fleet && <div class="focus-label">
            <strong>{worksLabel(s, site, clean.value)}</strong>
            <em>{complete(site) ? ui.benefit[site.kind] : progress + '%  ·  ' + ui.building}</em>
          </div>}
          {complete(site) ? (
            <>
              {site.kind === 'outpost' && (
                <>
                  <Rally d={d} />
                  <Action
                    kind="workers"
                    title={ui.train}
                    detail={economy.recruit + ' ' + ui.grain + ' · ' + workers}
                    reason={training && ui.error[training]}
            tip={ui.train + ' · ' + economy.training + 's'}
                    action={() => d.train(site.id)}
                  />
                </>
              )}
              {site.kind === 'obelisk' && (
                <span title={courtFor(s.realm.setup.faction).pathHint}>
                  {active(site)
                    ? lore.radiant + ' · +' + (0.35 * (1 + ((site.level ?? 1) - 1) / 10)).toFixed(3) + '/s'
                    : lore.disabled}
                </span>
              )}
              {site.kind === 'tower' && <>
                <TowerOrders d={d} tower={site} site={site.id} />
                <Action kind="archer" title={posted ? captions.release : captions.garrison}
                  detail={posted + '/' + campaignRules.garrison.capacity*towers.length}
                  tip={captions.garrisonHint + ' ' + captions.escape}
                  muted={!posted}
                  action={() => towers.forEach(v=>d.issue({ type: 'realm', action: 'release', index: v.id }))} />
              </>}
              {site.kind === 'library' && <Library d={d} site={site} />}
              {site.kind === 'forge' && forgeTracks.map(action => {
                const tier = s.court[action] ?? 0
                const cost = armourCosts[tier]
                const until = s.court.forgeUntil?.[action]
                const hint = forgeEffect(action, Math.min(tier + 1, armourCosts.length))
                const required = Math.min(tier + 1, elite.forge)
                return <Action key={action} technology={action + (tier + 1)} kind={action === 'archery' ? 'archer' : 'guard'}
                  title={ui[action] + ' · ' + tier + '/' + armourCosts.length}
                  tip={hint + ' · ' + research.seconds + 's'}
                  detail={until ? clock(until - s.tick) : !cost ? t.error.max : (site.level ?? 1) < required ? ui.forge + ' ' + required
                    : s.court.era < required ? en.ages[required] : listCost(cost)}
                  reason={blocked(d, { action, site:site.id })}
                  action={() => d.change({ action, site:site.id })} />
              })}
              {site.fleet && <Port d={d} site={site} />}
              {site.kind === 'hall' && (
                <>
                  <Rally d={d} />
                  <Action
                    kind="workers"
                    title={ui.train}
                    detail={workers ? workerStatus : economy.recruit + ' ' + ui.grain}
                    reason={training && ui.error[training]}
            tip={ui.train + ' · ' + economy.training + 's'}
                    action={() => d.train(site.id)}
                  />
                </>
              )}
              {site.kind === 'farm' && (() => {
                const plot = s.plots[plotKey(site)]
                const amount = plot?.amount ?? crops.yield
                const cost = farmPlans.farm.cost.timber
                const price = cost + ' ' + ui.timber + ' ' + ui.perCrop
                return <>
                  <span>{amount} / {crops.yield} {ui.grain} · {plot?.due ?
                    Math.ceil((plot.due-s.tick)/settings.tick)+'s' :
                    !amount && s.stock.timber < cost ? ui.waitingTimber : price}</span>
                  <Action kind="farm" title={ui.replant} detail={price}
                    reason={amount ? ui.growing : plot?.due ? ui.inProgress :
                      plot?.automatic && !plot.paused ? ui.automatic :
                      s.stock.timber < cost ? ui.waitingTimber : undefined}
                    action={() => d.issue({type:'replant',site:site.id})}/>
                  <Action kind="farm" title={!plot?.automatic ? ui.automatic :
                    plot.paused ? ui.resumeCrop : ui.pauseCrop}
                    detail={(plot?.automatic ? '' : crops.automation+' '+ui.grain+' · ')+price}
                    reason={!plot?.automatic && s.stock.grain < crops.automation ? t.error.cost : undefined}
                    action={() => d.issue({type:'replant',site:site.id,automate:true})}/>
                </>
              })()}
              {industry[site.kind] && (
                <Action
                  kind={industry[site.kind]!}
                  title={ui.action[industry[site.kind]!]}
                  action={(append) => d.gather(industry[site.kind]!, site.id, append)}
                />
              )}
              <Action
                kind="hall"
                title={ui.hall}
                action={() => d.openHall()}
              />
            </>
          ) : (
            <>
              <Action kind="workers" title={ui.resume} action={(append) => d.resume(site.id, append)} />
              <Action kind="stop" title={ui.cancelBuild} action={d.cancel} />
            </>
          )}
        </>
      )}
      {d.hasUnits.value && <Upcoming d={d} />}
      {which !== 'none' && (
        <button class="dismiss" aria-label={which === 'plans' ? ui.back : ui.close} onClick={d.back}>
          <Icon id={which === 'plans' ? 'back' : 'close'} />
        </button>
      )}
    </div>
  )
}
export function Markers({ desk: d }: { desk: Desk }) {
  const rect = d.box.value
  const pins = d.pins.value
  const layered = useRef(false)
  const threshold = layered.current ? healthLayers.leave : healthLayers.enter
  let bars = 0
  if (pins.length >= threshold) {
    for (const p of pins) if (p.health && !p.label && ++bars >= threshold) break
  }
  layered.current = bars >= threshold
  const healthClass = layered.current ? ' health layered' : ' health'
  return (
    <>
      {d.setting.value && <div class="setting-point">{saga.placePoint}</div>}
      {pins.map((p) => (
        <div
          key={p.key}
          class={
            p.progress === undefined
              ? 'idle-pin'
              : 'work-pin' + (p.health && !p.label ? healthClass : '') + (p.enemy ? ' hostile' : '')
          }
          style={{ left: p.x + 'px', top: p.y + 'px' }}
        >
          {p.progress !== undefined && (
            <>
              {p.label && <span>{p.label}</span>}
              <div>
                <i
                  class={p.health && p.progress > 0 && p.progress < 1 ? 'damaged' : undefined}
                  style={{ width: p.progress * 100 + '%' }}
                />
              </div>
            </>
          )}
        </div>
      ))}
      {rect && (
        <div
          class="select-box"
          style={{
            left: rect.x + 'px',
            top: rect.y + 'px',
            width: rect.width + 'px',
            height: rect.height + 'px',
          }}
        />
      )}
    </>
  )
}
