import { objectiveView } from './data/storyScenery'
import { beamDrop } from './data/storyFilm'
import { approaches } from './i18n/storyField'
import { direct } from './sim/realm'
import { checkpoint } from './match'
import { useState } from 'preact/hooks'
import { createPortal } from 'preact/compat'
import type { Desk } from './strategy'
import type { Run } from './sim/stories'
import { landowner, resolve } from './sim/stories'
import {
  type Battle,
  controlled,
  crownScout,
  dispatch,
  returnEscort,
  helpStand,
  objectiveHeld,
  point,
  limit,
  plan,
} from './sim/storyBattle'
import { closeTo, crew, unsealed } from './sim/storyEvents'
import { boardingParty, garden, royalLift } from './sim/storyCarpet'
import { overBridge, rankAt } from './sim/storyReception'
import { guns } from './sim/storyNaval'
import { firingBank } from './sim/storyDeparture'
import { barge, gatehouse } from './sim/storyPost'
import { blockadeShip } from './sim/storyBreakout'
import { callWatch } from './sim/storyBanks'
import { cell } from './sim/terrain'
import { visibleOpponent } from './sim/scouting'
import { alongside, lockWindow } from './sim/storyBarge'
import { complete, durability } from './sim/settlement'
import { plans } from './data/settlement'
import { settings as cfg, type Point } from './data/harbour'
import { atSea, beachhead, district, locationOf } from './data/storyMaps'
import {
  type Mark,
  plots,
  foundation as fair,
  field,
  fleet,
  operations as op,
  choreography as cue,
  evening,
  banks,
  departure,
  postHouse,
  breakout,
  palace,
  silver,
  interview,
} from './data/stories'
import { campaignRules } from './data/saga'
import { instruments as h, loads, retinue, captionFor } from './i18n/storyField'
import { storyName } from './i18n/storyCast'
import { events, places, scenes, storyText as t } from './i18n/stories'

const seconds = (ticks: number) => Math.max(0, Math.ceil(ticks / cfg.tick)) + t.tick
function clockLabel(ticks: number) {
  const n = Math.max(0, Math.ceil(ticks / cfg.tick))
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
export function Pace({ d }: { d: Desk }) {
  const [speed, set] = useState(d.state.realm.setup.speed)
  return (
    <span class="campaign-pace" role="group" aria-label={h.speed}>
      {campaignRules.speed.map((rate, i) => (
        <button
          type="button"
          aria-pressed={i === speed}
          onClick={() => {
            direct(d.state, { type: 'realm', action: 'speed', index: i })
            set(d.state.realm.setup.speed)
            checkpoint(d.state)
          }}
        >
          {rate}×
        </button>
      ))}
    </span>
  )
}
function lockTimer(b: Battle) {
  if (b.block === undefined) return h.floodgate
  return b.heldSites.includes('riders') ? h.lift : h.breaksFree
}
// Clearing the square and bringing the two escorts are separate jobs.
// Distinguish an ordinary march from a stopped or split party.
function escortStatus(d: Desk, b: Battle, mark: Mark) {
  if ((mark === 'square' || mark === 'arch') && b.flags[0] && !b.held) {
    const fan = b.cargo[0]
    if (fan && fan.id === undefined && !returnEscort(d.state, b, 0).length)
      return { label: h.needTroop, alert: true }
    if (b.parade.some((p) => !p.arrived && p.danger)) return { label: h.saveStand, alert: true }
    if (fan && (fan.id === undefined || !closeTo(fan.at, locationOf(mark), field.arrival)))
      return { label: h.bringFan, alert: fan.id === undefined || !!b.started }
    if (mark === 'arch') return { label: b.progress === 2 ? h.guardArch : h.waitForPair, alert: false }
    return { label: b.parade.some((p) => !p.arrived) ? h.waitForAll : h.stopCordon, alert: false }
  }
  if (b.scenario === 'Judges' && !b.held && b.flags[0]) {
    const s = d.state
    if (mark === 'score') {
      const away = b.cargo.filter(
        (c) => c.id === undefined || !closeTo(c.at, locationOf(mark), field.arrival),
      )
      const missing = away.find((c) => c.id === undefined)
      if (missing && !returnEscort(s, b, missing.serial).length) return { label: h.needTroop, alert: true }
      if (away.length)
        return {
          label: away.some((c) => c.guest !== undefined) ? h.bringJudges : h.bringFan,
          alert: !!missing || !!b.started,
        }
      return { label: h.stopRecount, alert: false }
    }
    if (mark === 'ballroom' || mark === 'chute') {
      const free = s.war.army.filter((u) => controlled(b, u) && !b.cargo.some((c) => c.id === u.id))
      if (free.length < op.witnesses) return { label: h.needTroop, alert: true }
      if (free.filter((u) => closeTo(u.position, locationOf(mark), field.radius)).length < op.witnesses)
        return { label: h.threeEscorts, alert: true }
      return { label: h.shieldPanel, alert: false }
    }
    if (mark === 'keys' && !b.parade[0]?.arrived) return { label: h.intercept, alert: false }
  }
  const recall = b.scenario === 'Pact' && mark === 'recall'
  if (b.held || (!recall && (b.scenario !== 'byoc5' || (mark !== 'bird' && mark !== 'postmistress')))) return
  const p = locationOf(mark)
  const missing = b.cargo.find((c) => c.id === undefined || !closeTo(c.at, p, field.arrival))
  if (!missing) return b.flags[0] && mark === 'bird' ? { label: h.escortNeeded, alert: true } : undefined
  const guard = d.state.war.army.find((u) => u.id === missing.id)
  const path = guard?.path.at(-1)
  const returning = !!path && closeTo(path, p, field.arrival)
  const wrong = !returning && unsealed(b)
  if (wrong) return { label: h.wrongLoft, alert: true }
  if (!b.flags[0] && missing.id !== undefined) return
  const label =
    missing.id === undefined
      ? t.dropped + ' · ' + loads[missing.source]
      : recall
        ? returning
          ? h.coloursComing
          : h.signal
        : returning
          ? mark === 'bird'
            ? h.keeperComing
            : h.bothComing
          : mark === 'bird'
            ? h.fetchKeeper
            : missing.source === 'keeper'
              ? h.keeper
              : h.fetchBird
  return { label, alert: !returning }
}
function extra(d: Desk, r: Run, b: Battle, mark: Mark, sendBoth?: () => void) {
  const s = d.state,
    ship = crew(s, b),
    id = b.scenario
  const alive = s.war.guards.filter((g) => g.hp && b.reserve?.includes(g.id) && !b.distracted?.includes(g.id))
  const seen = alive.filter((g) => visibleOpponent(s, g))
  const convoy = b.convoy
  const team = b.interview
  const workers = team && s.war.army.filter((u) => u.hp && team.watch.includes(u.id))
  const pit = convoy && mark === 'wharf' && b.phase >= 2
  const plot = pit ? 'mine' : mark
  const site = s.sites.find((q) => q.id === b.works?.[plot])
  const f = b.foundation
  const oven = f && s.sites.find((q) => q.id === b.works?.kitchen)
  const raid =
    f && s.war.guards.filter((g) => g.hp && g.raid && (b.pending ? f.riders : f.raid).includes(g.id))
  const raising = f && site && !complete(site)
  const file = s.war.army.find((u) => u.hp && b.delegation?.ids.includes(u.id))
  const pursuers = b.pursuers ? s.war.guards.filter((u) => u.hp && b.pursuers!.includes(u.id)) : []
  const prize = b.cargo.find((c) => c.source === 'fan' || c.source === 'escort')
  const work = plot in plots && (!site || !complete(site))
  const manifest = b.cargo
    .map((c) => loads[c.source])
    .filter((v, i, a) => v && a.indexOf(v) === i)
    .join(' + ')
  const roll =
    b.roll && ship && id !== 'byoc7'
      ? (id === 'byoc1' ? storyName(r.friend) : b.pending === 'A' ? h.prisoners : h.families) +
        ' · ' +
        b.roll.length +
        '/' +
        fleet.passengers
      : undefined
  // The ship already has its own pursuit button. Find the next passenger
  // until the last of the six is safely aboard.
  const waiting = roll && b.roll && b.roll.length < fleet.passengers ? s.workers[b.roll.length] : undefined
  const quay = id === 'Pact' && (b.phase === 2 || b.phase === 3) ? locationOf('landing') : undefined
  const sentries = quay
    ? s.war.army.filter((u) => controlled(b, u) && closeTo(u.position, quay, field.radius)).length
    : 0
  const carried = b.cargo.find((c) => c.id === undefined)
  const water = b.pools
  const enemy = water && guns(s, b)
  const hits = water && (b.pending ? water.damage : water.garden)
  const party = water && s.war.army.filter((u) => u.hp && water.guard.includes(u.id))
  const launch = water && s.realm.ships.find((v) => v.id === water.raft)
  const press = b.parade.filter(
    (p) => !(f && p.arrived) && p.role !== 'cavalry' && p.role !== 'thief' && p.role !== 'rival',
  )
  const conceded = b.pending === 'A' ? 'jewels' : 'rose'
  const head = b.train && s.war.army.find((u) => u.id === b.lead && u.hp)
  const stopped = b.train?.find((row) => row.danger)
  const tail = stopped ?? b.train?.at(-1)
  const river = b.river
  const passage = b.departure
  const post = passage?.post
  const escape = b.breakout
  const cutter = escape && blockadeShip(s, b)
  const officer = escape && closeTo(s.position, locationOf(mark), field.radius)
  const office = b.postHouse
  const landing = office?.boat && !b.landed ? barge(s, b) : undefined
  const engines =
    office && !office.entered && office.engines.length
      ? s.war.army.filter((u) => u.hp && office.engines.includes(u.id))
      : []
  const door = engines.length ? gatehouse(s) : undefined
  const witness = office && b.cargo.find((c) => c.source === 'post')
  const nearBook =
    witness && witness.id !== undefined && closeTo(witness.at, locationOf('book'), field.arrival)
  const letter = passage?.launch && s.realm.ships.find((v) => passage.letters.includes(v.id) && v.path.length)
  const queen = passage && mark === 'quay' && closeTo(s.position, locationOf('quay'), field.radius)
  const exposed = passage && firingBank(s, mark)
  const relief = river && callWatch(s, b)
  function reliefOrder(p: Battle['parade'][number]) {
    const index = b.parade.indexOf(p)
    const ready = helpStand(s, b, index).length > 0
    return (
      <button
        key={p.role}
        class="warning"
        title={ready ? (mark === 'arch' ? h.supportColumn : h.supportStand) : h.needTroop}
        onClick={() => {
          d.pan(p.at)
          d.queue(helpStand(s, b, index))
        }}
      >
        {ready ? h.saveStand : h.locate} · {retinue[p.role]} · {seconds(cue.escortDanger - p.danger)}
      </button>
    )
  }
  function link(at: Point, text: string, danger = false) {
    return (
      <button class={danger ? 'warning' : ''} onClick={() => d.pan(at)}>
        {text}
      </button>
    )
  }
  const air = b.navy && !b.landed ? royalLift(s, b) : undefined
  const flying = air && s.aboard === air.id
  const approach =
    flying && !air.path.length && b.elapsed > 0 && !closeTo(air.position, locationOf('checkpoint'), 1)
  const list = (
    <div class="story-trace">
      {escape && (
        <>
          {link(
            s.position,
            (officer ? h.escaped : escape.follow ? h.queenWaiting : s.path.length ? h.forward : h.queenPier) +
              ' · ' +
              s.war.yrsa.hp,
            !officer && !escape.follow && !s.path.length && !!b.flags[0],
          )}
          {mark === 'tables' &&
            link(
              breakout.screen,
              h.cloth + ' · ' + s.war.army.filter((u) => u.hp && escape.cover.includes(u.id)).length,
            )}
          {mark === 'seal' && link(locationOf('seal'), h.signet)}
          {mark === 'gallery' && link(breakout.gallery, h.sideGate)}
          {mark === 'orchestra' &&
            link(
              locationOf(mark),
              h.shortCut + ' · ' + Math.ceil(b.held / breakout.beat) + '/' + breakout.beats,
            )}
          {(['admirals', 'cavalry'] as const).map((key) => {
            const party = b.cargo.find((c) => c.source === key)
            return link(
              party?.at ?? locationOf(key),
              loads[key]! +
                (party
                  ? ' · ' +
                    (party.id === undefined
                      ? h.separated
                      : closeTo(party.at, locationOf(mark), field.arrival)
                        ? h.arrive
                        : h.procession)
                  : ''),
              !!party && party.id === undefined,
            )
          })}
          {mark === 'turnGuns' &&
            (escape.sunk ? (
              <span>{h.drowned}</span>
            ) : cutter && s.chart[cell(cutter)] === 255 ? (
              link(cutter, h.frigate + ' · ' + Math.ceil(cutter.hp), true)
            ) : (
              link(breakout.blockade, h.frigate)
            ))}
          {mark === 'stableCourt' && link(breakout.gate, b.held ? h.armed : h.lever)}
          {escape.opened && b.phase === 4 && <span>{b.pending === 'A' ? h.drowned : h.passageClear}</span>}
          {!!b.deadline && (
            <span>
              {h.custody} · {seconds(b.deadline - s.tick)}
            </span>
          )}
          {!!escape.danger && (
            <span class="warning">
              {h.unguarded} {seconds(breakout.loose - escape.danger)}
            </span>
          )}
        </>
      )}
      {office && (
        <>
          {landing && ship && (
            <>
              {link(ship, h.tug + ' · ' + Math.ceil(ship.hp), ship.hp <= fleet.shot)}
              {link(landing, h.landingBarge + ' · ' + Math.ceil(landing.hp), landing.hp <= fleet.shot)}
            </>
          )}
          {engines[0] &&
            link(
              engines[0].position,
              h.guns + ' · ' + engines.length + '/' + postHouse.engines,
              engines.length < postHouse.engines,
            )}
          {door && link(door, office.opened ? h.breach : h.gateStrength + ' · ' + Math.ceil(door.hp))}
          {b.deadline !== undefined &&
            link(
              locationOf('book'),
              h.postFire + ' · ' + seconds(b.deadline - s.tick),
              b.deadline - s.tick <= op.fire / 3,
            )}
          {mark === 'book' &&
            witness &&
            !nearBook &&
            witness.id !== undefined &&
            link(witness.at, h.toLedger, true)}
          {(['post', 'book'] as const).map((source) => {
            const parcel = b.cargo.find((c) => c.source === source)
            const at = parcel?.at ?? locationOf(source)
            const status = !parcel
              ? h.still
              : parcel.id === undefined
                ? h.separated
                : mark === 'safe' && closeTo(at, locationOf('safe'), field.arrival)
                  ? h.savedFromFire
                  : h.shelter
            return link(at, loads[source] + ' · ' + status, !!parcel && parcel.id === undefined)
          })}
          {!!office.danger && (
            <span class="warning">
              {h.inferno} {seconds(postHouse.unattended - office.danger)}
            </span>
          )}
        </>
      )}
      {passage && ship && (
        <>
          {mark === 'quay' && link(s.position, queen ? h.queenReady : h.queenPier, !queen)}
          {mark === 'quay' && (
            <span class={(b.progress ?? 0) < departure.minGuard ? 'warning' : ''}>
              {h.royalParty} · {Math.min(departure.minGuard, b.progress ?? 0)}/{departure.minGuard}
            </span>
          )}
          {post && link(locationOf(post), storyName(r.friend) + ' · ' + places[post])}
          {letter && link(letter, h.letters + ' · ' + passage.letters.length)}
          {exposed && link(locationOf(exposed), h.unopposed + ' · ' + seconds(passage.next - s.tick), true)}
          {!!passage.shots && !passage.board && !exposed && ship.hp < departure.repair && (
            <span>{h.coverBank}</span>
          )}
        </>
      )}
      {river && (
        <>
          {!river.horn && mark !== 'outpost' && link(locationOf('mirror'), h.mirror)}
          {ship &&
            !b.landed &&
            link(
              ship,
              river.waiting ? h.awaitSignal : h.pilot + ' · ' + ship.army.length + ' + ' + ship.crew.length,
              !!river.waiting,
            )}
          {(mark === 'hedge' || mark === 'gap') && (
            <span>
              {h.pioneers} · {b.progress ?? 0}/{banks.settlers}
            </span>
          )}
          {b.landed &&
            !b.heldSites.includes('outpost') &&
            link(locationOf('lookout'), h.lookBelow + ' · ' + b.landed.length)}
          {mark === 'ferry' && b.flags[1] && <span>{h.toll}</span>}
          {mark === 'outpost' &&
            site &&
            !complete(site) &&
            link(site, Math.floor((site.progress * 100) / (plans[site.kind].seconds * cfg.tick)) + '%')}
          {!!relief?.length && (
            <button
              class={!b.flags[1] ? 'warning' : ''}
              onClick={() => {
                d.queue(relief)
                d.selectArmy(relief.flatMap((o) => (o.type === 'march' ? o.ids : [])))
                d.pan(locationOf('crossing'))
              }}
            >
              {river.called ? h.relief : h.watch}
            </button>
          )}
          {!!river.vacated &&
            link(locationOf('outpost'), h.watchLeft + ' · ' + seconds(banks.empty - river.vacated), true)}
          {b.warning === 'crossing' && !river.horn && (
            <span class="warning">
              {h.sounding} {seconds(banks.drums - b.elapsed)}
            </span>
          )}
          {river.cleared && <span>{h.sentBack}</span>}
        </>
      )}
      {b.navy && !flying && link(s.position, h.shah + ' · ' + Math.ceil(s.war.yrsa.hp))}
      {air &&
        mark === 'ridge' &&
        (resolve(r).hostess === 'Sari' ? link(evening.picket, h.double) : link(evening.train, h.trainRoad))}
      {air && mark === 'checkpoint' && (
        <>
          {link(air.position, h.queueGuard + ' · ' + boardingParty(s, b).length)}
          {sendBoth && !b.flags.some(Boolean) && (
            <button title={h.split} onClick={sendBoth}>
              {h.sendBoth}
            </button>
          )}
          <span>{h.prepareFlight}</span>
        </>
      )}
      {flying && (
        <>
          {link(air.position, h.onCarpet + ' · ' + (air.passengers?.length ?? 0))}
          {link(
            locationOf('carpet'),
            !garden(s) ? h.blockedGarden : approach ? h.circle : h.roll,
            !!approach,
          )}
        </>
      )}
      {b.navy && b.landed && link(locationOf(mark), mark === 'gate' ? h.gate : h.inside)}
      {id === 'takeover1' && link(locationOf(conceded), h.concede + ' · ' + places[conceded])}
      {head && link(head.position, h.lead + ' · ' + Math.ceil(head.hp))}
      {tail &&
        !b.pending &&
        link(
          rankAt(tail),
          (stopped ? h.trapped : h.across) + ' · ' + overBridge(s, b) + '/' + cue.animals,
          !!stopped,
        )}
      {b.train &&
        b.phase === 1 &&
        link(
          locationOf('elephant'),
          h.tail +
            ' · ' +
            s.war.army.filter((u) => u.hp && closeTo(u.position, locationOf('elephant'), cue.screen)).length,
        )}
      {mark === 'orchard' && !b.flags[0] && s.tick >= op.ahead - cue.tempo && (
        <span class="warning">{h.escape}</span>
      )}
      {id === 'byoc1' &&
        ship &&
        !b.roll?.length &&
        link(ship, b.salvo !== undefined ? h.patched : b.rescue ? h.turns : h.aiming)}
      {mark === 'ready' && (
        <>
          <span>{h.inspect}</span>
          {link(locationOf('horses'), h.cavalry)}
          {link(locationOf('siegeCrew'), h.siegeTrain)}
        </>
      )}
      {mark === 'horses' && b.flags.some(Boolean) && <span>{h.join}</span>}
      {b.recalled === mark && <span>{h.recall}</span>}
      {id === 'Pact' &&
        b.cargo.map((item) => link(item.at, h.locate + ' · ' + loads[item.source], item.id === undefined))}
      {quay &&
        link(
          quay,
          b.exposed
            ? h.cutOffQuay + ' · ' + seconds(op.pressure - b.exposed)
            : sentries
              ? h.sentries + ' · ' + sentries
              : h.noSentry,
          !sentries,
        )}
      {id === 'Pact' &&
        ship &&
        link(
          ship,
          b.roll?.length === fleet.passengers ? h.boatLeaving : h.ship + ' · ' + Math.ceil(ship.hp),
          ship.hp <= fleet.shot,
        )}
      {id === 'Crown' && ship && (
        <span>
          {b.landed ? h.landed : h.coffin} · {b.landed?.length ?? ship.army.length}
        </span>
      )}
      {id === 'Crown' && b.sent && <span>{h.breach}</span>}
      {mark === 'first' && (
        <span>
          {h.exposed} · {b.flags.filter(Boolean).length}/3
        </span>
      )}
      {mark === 'first' && b.assists.includes('first') && (
        <span>
          {h.alongside} · {storyName(r.rival)}
        </span>
      )}
      {id === 'byoc5' && (
        <>
          {b.deadline !== undefined &&
            link(
              locationOf('bird'),
              h.sealed + ' · ' + seconds(b.deadline - s.tick),
              b.deadline - s.tick <= cfg.tick * 10,
            )}
          {b.cargo.map((c) =>
            link(
              c.at,
              h.locate + ' · ' + loads[c.source],
              c.id === undefined || !!(c.source === 'keeper' && unsealed(b)),
            ),
          )}
        </>
      )}
      {id === 'takeover3' && !b.pending && (
        <>
          {link(locationOf('kitchen'), h.shahTable)}
          {link(locationOf('service'), h.sariTable)}
        </>
      )}
      {id === 'takeover3' && !!b.cargo.length && (
        <span>
          {h.dishes} ·{' '}
          {b.cargo.filter((c) => c.id !== undefined && closeTo(c.at, locationOf(mark), field.arrival)).length}
          /{op.dishes}
        </span>
      )}
      {b.delegation &&
        file &&
        link(
          file.position,
          (b.delegation.post === 'heralds' ? h.heralds : h.column) +
            ' · ' +
            (b.delegation.returning ? h.returning : b.delegation.moving ? h.rendezvous : h.still),
        )}
      {b.pursuers &&
        b.block &&
        s.tick < b.block &&
        link(locationOf('crossing'), h.blockade + ' · ' + seconds(b.block - s.tick))}
      {pursuers.length > 0 &&
        s.tick >= (b.block ?? 0) &&
        link(pursuers[0]!.position, h.pursuers + ' · ' + pursuers.length, true)}
      {mark !== 'score' &&
        mark !== 'square' &&
        mark !== 'arch' &&
        prize?.id !== undefined &&
        b.bearerGuard?.includes(prize.id) &&
        link(prize.at, prize.source === 'fan' ? h.officialFan : h.royalFan)}
      {f && (
        <>
          {!f.delivered && (
            <span>
              +{f.source === 'timber' ? fair.cart.timber : fair.herd.timber} {h.beams}
            </span>
          )}
          {site &&
            link(
              site,
              (b.pending
                ? b.pending === 'A'
                  ? h.roof
                  : storyName(landowner(r, 'build'), r.story)
                : h.rivalHall) +
                ' · ' +
                (raising
                  ? Math.floor((site.progress * 100) / (plans[site.kind].seconds * cfg.tick)) + '%'
                  : Math.ceil(durability(site) - (site.loss ?? 0)) + '/' + durability(site)),
              !!site.loss && !!raid?.length,
            )}
          {!b.pending && f.delivered && !s.workers.some((w) => !w.aboard) ? (
            <span class="warning">{h.hire}</span>
          ) : !b.pending && b.engineer && site && complete(site) ? (
            <span class="warning">{h.saving}</span>
          ) : raid?.[0] ? (
            link(raid[0].position, (b.pending ? h.riders : h.hopefuls) + ' · ' + raid.length, true)
          ) : b.pending && !f.riders.length ? (
            <span class="warning">
              {h.rafters} · {seconds(fair.roof - b.elapsed)}
            </span>
          ) : (
            f.repelled && <span>{h.repelled}</span>
          )}
          {!b.pending && oven && link(oven, h.kitchen + ' · +' + f.meals * fair.meal + ' ' + h.meals)}
          {f.delivered && !site && work && !b.engineer && (
            <span>
              {h.crew} · {s.workers.filter((w) => !w.aboard).length}
            </span>
          )}
        </>
      )}
      {work &&
        (mark !== 'barracks' || site || b.engineer) &&
        (!f || b.engineer) &&
        (!pit || site || b.engineer) && (
          <span>{b.engineer ? h.provisions : pit ? h.buildingMine : events.building}</span>
        )}
      {team && b.cargo.length > 0 && (
        <>
          {b.phase === 1 &&
            (b.cargo[0]?.id === undefined || !closeTo(b.cargo[0].at, locationOf('bag'), field.arrival)) &&
            link(b.cargo[0]!.at, h.fetchBag)}
          {b.phase === 2 && (
            <span>
              {h.proof} ·{' '}
              {
                b.cargo.filter((c) => c.id !== undefined && closeTo(c.at, locationOf(mark), field.arrival))
                  .length
              }
              /2
            </span>
          )}
          {workers?.[0] && link(workers[0].position, h.dockers + ' · ' + workers.length)}
          {(['witness', 'bag'] as const).map(
            (key) =>
              team[key] > 0 &&
              link(
                b.cargo.find((c) => c.source === key)!.at,
                loads[key] + ' · ' + h.seizure + ' ' + seconds(interview.seizure - team[key]),
                true,
              ),
          )}
        </>
      )}
      {convoy && (
        <>
          {!b.phase &&
            link(
              convoy.carts.find((c) => c.path.length)?.at ?? silver.bays[0],
              h.wagons +
                ' · ' +
                convoy.carts.filter((c) => !c.path.length).length +
                '/' +
                convoy.carts.length,
            )}
          {!b.phase && (
            <span class={convoy.uncovered ? 'warning' : ''}>
              {convoy.uncovered ? h.coverLost : mark === 'wings' ? h.curtain : h.road}
            </span>
          )}
          {b.phase <= 1 && link(silver.kiosk, h.kiosk)}
          {ship &&
            b.phase === 1 &&
            link(
              b.landed ? locationOf('wharf') : ship,
              (b.landed ? h.landedParty : h.marines) + ' · ' + (b.landed?.length ?? ship.army.length),
            )}
          {mark === 'copse' && <span>{h.supports}</span>}
          {convoy.seized &&
            b.control?.wharf !== landowner(r, 'wharf') &&
            link(locationOf('wharf'), h.retake, true)}
          {pit && !work && <span>{h.mineOpen}</span>}
        </>
      )}
      {id === 'byoc4' && (
        <>
          {link(
            b.block !== undefined && mark === 'hawser' ? b.parade[0]!.at : locationOf('lock'),
            lockTimer(b) + ' · ' + seconds(lockWindow(s, b)),
            lockWindow(s, b) <= cfg.tick * 10,
          )}
          {ship &&
            link(
              ship,
              h.aboard + ' · ' + ship.army.length + '/' + op.passageCrew,
              ship.army.length < op.passageCrew,
            )}
        </>
      )}
      {id === 'byoc7' && (
        <>
          {mark === 'battery' && <span class="warning">{h.chargeGuns}</span>}
          {mark === 'breach' && <span>{h.through}</span>}
          {mark === 'ovens' && <span>{h.takeArms}</span>}
          {mark === 'workers' && (
            <span>
              {h.underGuard} · {s.workers.filter((w) => w.captive).length}
            </span>
          )}
          {mark === 'barracks' && (
            <span>
              {h.originals} · {b.saved?.length ?? 0}/{fleet.passengers}
            </span>
          )}
          {mark === 'hall' && b.control?.hall !== undefined && (
            <span>
              {h.heldBy} {storyName(b.control.hall)}
            </span>
          )}
        </>
      )}
      {b.siege && (
        <>
          {link(s.position, h.shah + ' · ' + Math.ceil(s.war.yrsa.hp))}
          {!b.phase && link(palace.gate, h.raised)}
          {mark === 'supply' && (
            <span>
              {h.stair} · {b.siege.loads}/{palace.stair / palace.relay}
            </span>
          )}
          {mark === 'cover' && <span>{h.sheltered}</span>}
          {mark === 'perimeter' && link(locationOf('keys'), h.jewel)}
          {mark === 'throne' &&
            (b.started && !b.held ? (
              <span class="warning">{events.reset}</span>
            ) : (
              <span>{b.siege.entered ? events.march : h.theatre}</span>
            ))}
        </>
      )}
      {(mark === 'ballroom' || mark === 'chute') &&
      !!b.turns &&
      b.turns < (mark === 'ballroom' ? op.turn : op.drawers) ? (
        <span>
          {mark === 'ballroom' ? h.turn : h.sliding} ·{' '}
          {seconds((mark === 'ballroom' ? op.turn : op.drawers) - b.turns)}
        </span>
      ) : null}
      {id === 'Crowd' && mark === 'cordon' && <span>{h.lockedJudges}</span>}
      {id === 'Crowd' && b.parade.length > 0 && (
        <span>
          {h.fountainCount} · {b.parade.filter((p) => p.arrived).length}/3
        </span>
      )}
      {(mark === 'score' || mark === 'square' || mark === 'arch') && (
        <>
          {mark === 'score' && (
            <span>
              {loads.ballroom} · {b.progress ?? 0}/{op.witnesses}
            </span>
          )}
          {b.cargo.map((c) => {
            const arrived = c.id !== undefined && closeTo(c.at, locationOf(mark), field.arrival)
            const label = c.guest === undefined ? loads.fan : storyName(c.guest, r.story)
            if (arrived)
              return c.guest === undefined
                ? link(c.at, mark === 'score' ? h.fanSafe : mark === 'arch' ? h.fanAtArch : h.fanAtPool)
                : null
            const dropped = c.id === undefined
            const canSend = !dropped || returnEscort(s, b, c.serial).length > 0
            return (
              <button
                key={c.serial}
                class={dropped || b.started ? 'warning' : ''}
                title={
                  canSend
                    ? dropped
                      ? h.sendRelief
                      : mark === 'square'
                        ? h.fanHome
                        : mark === 'arch'
                          ? h.archEscort
                          : h.singleEscort
                    : h.needTroop
                }
                onClick={() => {
                  d.pan(c.at)
                  d.queue(returnEscort(s, b, c.serial))
                }}
              >
                {canSend ? (dropped ? t.dropped : h.splitJudge) : h.locate} · {label}
              </button>
            )
          })}
        </>
      )}
      {mark === 'arch' && (
        <>
          <span>
            {h.pairCount} · {b.progress ?? 0}/2
          </span>
          {b.held ? (
            <span>
              {h.beam} · {beamDrop(b.held).toFixed(1)}/2 {h.inches}
            </span>
          ) : b.late !== undefined && b.progress !== 2 ? (
            <span class="warning">
              {h.queue} · {seconds(cue.processionTimeout - (s.tick - b.late))}
            </span>
          ) : (
            <span>{b.alignedAt ? (b.progress === 2 ? h.guardArch : h.together) : h.queue}</span>
          )}
        </>
      )}
      {b.distracted && (
        <span>
          {convoy ? h.cutOff : h.diverted} · {b.distracted.length}
        </span>
      )}
      {mark === 'wharf' &&
        id === 'Street' &&
        ship &&
        link(ship, h.marines + ' · ' + (b.landed?.length ?? ship.army.length))}
      {mark === 'keys' && <span class="warning">{h.intercept}</span>}
      {ship &&
        (id !== 'byoc7' || mark === 'battery') &&
        !river &&
        !office &&
        link(
          waiting && !waiting.aboard ? waiting.position : ship,
          roll ??
            (mark === 'first' && b.salvo !== undefined && closeTo(ship, district.moorings, op.ferry)
              ? h.range
              : h.ship) +
              ' · ' +
              Math.ceil(ship.hp),
          ship.hp <= fleet.shot,
        )}
      {b.activeCourt !== undefined && (
        <span>{b.simultaneous ? events.both : storyName(b.activeCourt, r.story)}</span>
      )}
      {b.caution &&
        b.warning &&
        (!b.sent || alive.length > 0) &&
        link(
          ((b.siege ||
            river ||
            passage ||
            office ||
            escape ||
            id === 'Crown' ||
            id === 'Courts' ||
            id === 'Pact') &&
            seen[0]?.position) ||
            locationOf(b.caution),
          (team ? h.footmen : h.break) +
            ' · ' +
            ((id === 'Crown' || id === 'Courts' || id === 'Pact') && seen.length
              ? captionFor(id, b.warning)
              : (approaches[b.caution] ?? captionFor(id, b.caution))) +
            (b.sent && seen.length ? ' · ' + seen.length : ''),
          true,
        )}
      {b.otherLane &&
        (!b.sent || alive.length > 0) &&
        link(locationOf(b.otherLane), h.otherLane + ' · ' + captionFor(id, b.otherLane), true)}
      {water && (
        <>
          {!b.phase && <span>{h.callRiders}</span>}
          {b.salvo !== undefined && enemy && (
            <span class="warning">
              {h.salvo} · {seconds(b.salvo - s.tick)}
            </span>
          )}
          {water.enemy !== undefined && !enemy && <span>{h.blockadeLost}</span>}
          {enemy && s.chart[cell(enemy)] === 255 && link(enemy, h.battery + ' · ' + enemy.hp, true)}
          {!!b.phase &&
            link(
              b.pending === 'A' ? water.pavilion : locationOf(b.pending ? 'seats' : 'chain'),
              (b.pending === 'A' ? h.judges : b.pending ? h.seats : h.garden) +
                ' · ' +
                (op.blockadeHp - (hits ?? 0)) +
                '/' +
                op.blockadeHp,
              !!hits,
            )}
          {s.realm.setup.theatre === 'culvert' && link(locationOf('chain'), h.culvert)}
          {party?.length && !b.pending
            ? link(party[0]!.position, water.stopped ? h.delayed : h.goingOver)
            : null}
          {water.timber && <span>{h.cover}</span>}
          {water.last &&
            s.tick - water.last.tick < cfg.tick * 3 &&
            (water.last.hit === 'timber' ? (
              <span>{h.splinters}</span>
            ) : water.last.hit === 'ship' ? (
              <span class="warning">{h.dangerHull}</span>
            ) : null)}
          {launch &&
            !b.pending &&
            link(
              water.rescued ? locationOf('chain') : launch,
              (water.rescued ? h.ashore : h.stranded) + ' · ' + water.stranded.length,
              !water.rescued,
            )}
          {water.wake && link(water.pavilion, h.tow)}
          {b.pending === 'B' &&
            ship &&
            link(
              b.landed ? locationOf('seats') : ship,
              (b.landed ? h.rescued : h.launch) + ' · ' + (b.landed?.length ?? ship.army.length),
            )}
        </>
      )}
      {press.map((p) =>
        (id === 'Crowd' || mark === 'arch') && !p.arrived && p.danger > 0
          ? reliefOrder(p)
          : link(
              p.at,
              retinue[p.role] +
                ' · ' +
                (p.role === 'barge'
                  ? b.block !== undefined
                    ? alongside(s, b)
                      ? h.grappled
                      : h.gateShut
                    : ((p.pause ?? 0) > s.tick
                        ? h.waitingAt + ' ' + b.turns
                        : h.lock + ' ' + ((b.turns ?? 0) + 1)) +
                      '/' +
                      cue.locks.length
                  : p.danger && !p.arrived
                    ? h.halt
                    : p.waiting
                      ? id === 'takeover1'
                        ? h.waiting
                        : b.train
                          ? h.still
                          : h.junction
                      : p.arrived
                        ? h.arrive
                        : p.start > s.tick || (id === 'Street' && mark !== 'arch')
                          ? h.still
                          : h.procession),
              !!p.danger,
            ),
      )}
      {mark !== 'score' && mark !== 'square' && mark !== 'arch' && b.cargo.length > 0 && (
        <button
          class={carried ? 'warning' : ''}
          onClick={() => {
            const orders = dispatch(s, r, b, 0, true)
            d.queue(orders)
            d.pan(carried?.at ?? b.cargo[0]!.at)
          }}
        >
          {carried ? t.dropped : manifest} · {carried ? loads[carried.source] : t.carrier}
        </button>
      )}
    </div>
  )
  return list
}
export function FieldOrders({ d, r, b, stamp }: { d: Desk; r: Run; b: Battle; stamp: number }) {
  const { id, n } = resolve(r),
    s = d.state
  const phase = plan(r, b.pending, b).stages[b.phase]!
  const [fold, hide] = useState(false)
  const until = limit(phase, id) - b.elapsed
  const building = b.foundation && b.pending && !b.foundation.riders.length
  const remaining = Math.min(
    until,
    building ? fair.roof - b.elapsed : Infinity,
    id === 'byoc4' ? lockWindow(s, b) : b.deadline === undefined ? Infinity : b.deadline - s.tick,
  )
  const mark = phase.targets[0]!
  const missing = b.cargo.find((c) => c.id === undefined)
  const awaitingCrown = id === 'byoc1' && b.phase > 0 && b.flags[0] && !objectiveHeld(s, b, 0)
  const carrier = awaitingCrown && !missing && s.war.army.find((u) => u.id === b.cargo[0]?.id)
  const path = carrier ? carrier.path.at(-1) : undefined
  const returning = path && closeTo(path, point(b, mark), field.arrival)
  const beacon = missing && d.project(missing.at, 0.675)
  const picket = mark === 'checkpoint'
  const shortOnRiders =
    picket && s.war.army.filter((u) => controlled(b, u) && u.role === 2).length <= evening.escort
  const street = id === 'Street' && b.phase === 3
  const simultaneous = street || (id === 'Crown' && b.phase === 2) || mark === 'first' || mark === 'recall'
  const shortHanded = simultaneous && s.war.army.filter((u) => controlled(b, u)).length < phase.targets.length
  const timer = building
    ? h.rafters
    : id === 'byoc4'
      ? lockTimer(b)
      : b.deadline === undefined || b.deadline - s.tick > until
        ? h.timer
        : id === 'byoc6'
          ? h.custody
          : id === 'byoc3'
            ? h.smoke
            : id === 'byoc5'
              ? h.dinner
              : id === 'takeover3'
                ? b.pending
                  ? h.serving
                  : h.sauce
                : id === 'Judges'
                  ? h.intercept
                  : id === 'takeover1'
                    ? h.guests
                    : h.trunk
  function march(index: number, together = false) {
    const commands = dispatch(s, r, b, index)
    if (together && picket) commands.push(...dispatch(s, r, b, 1))
    if (atSea(phase.targets[index]!) && b.flagship !== undefined) d.selectFleet([b.flagship])
    else d.selectArmy(commands.flatMap((o) => (o.type === 'march' ? o.ids : [])))
    d.queue(commands)
    const target = phase.targets[index]!
    d.pan(objectiveView(target, point(b, target)))
  }
  const progress =
    (mark === 'throne' ? b.held + '/' + phase.ticks + ' ' + h.ticks + ' · ' : '') +
    (b.held / cfg.tick).toFixed(
      mark === 'throne' || mark === 'score' || mark === 'square' || mark === 'arch' || simultaneous ? 2 : 1,
    ) +
    ' / ' +
    phase.ticks / cfg.tick +
    t.tick
  return createPortal(
    <>
      <aside
        class={'chronicle orders' + (fold ? ' folded' : '')}
        data-stamp={stamp}
        data-count={phase.targets.length}
        data-phase={b.phase}
        data-story={id}
        aria-label={h.heading}
      >
        <header>
          <button
            class="unfold"
            aria-expanded={!fold}
            title={fold ? h.open : h.close}
            onClick={() => hide(!fold)}
          >
            <span aria-hidden="true">{fold ? '▸' : '▾'}</span> {n + 1} · {scenes[id].title}
          </button>
          <time
            class={remaining <= cfg.tick * 10 ? 'warning' : ''}
            title={timer}
            aria-label={timer + ' ' + seconds(remaining)}
          >
            {clockLabel(remaining)}
          </time>
        </header>
        {!fold && (
          <>
            {phase.targets.map((m, i) => {
              const p = point(b, m)
              const afloat = atSea(m)
              const ship = afloat && crew(s, b)
              const here = afloat
                ? []
                : s.war.army.filter((u) => controlled(b, u) && closeTo(u.position, p, field.radius))
              const lift = m === 'carpet' && !b.landed && royalLift(s, b)
              const coming = lift
                ? lift.path.length && closeTo(lift.path.at(-1)!, p, field.radius)
                : ship
                  ? ship.path.length && closeTo(ship.path.at(-1)!, p, field.radius)
                  : s.war.army.some(
                      (u) => controlled(b, u) && u.path.length && closeTo(u.path.at(-1)!, p, field.radius),
                    )
              const silenced = !!phase.parallel && !!b.flags[i]
              const runner = crownScout(s, b)
              const missingScout = runner && !here.includes(runner)
              const onCourse =
                missingScout && runner.path.length > 0 && closeTo(runner.path.at(-1)!, p, field.radius)
              const stalled = missingScout && b.flags[i] && !onCourse
              const boarding = (m === 'launch' || m === 'lock') && id === 'byoc4'
              const embarked = boarding ? (crew(s, b)?.army.length ?? 0) : 0
              const short = boarding && embarked < op.passageCrew && !b.contested?.[i]
              const escort = escortStatus(d, b, m)
              const understaffed =
                (shortHanded && !dispatch(s, r, b, i).length) || (shortOnRiders && i === 1 && !b.flags[i])
              const shortage = picket ? h.needRider : h.needTroop
              const relief =
                !coming &&
                ((simultaneous &&
                  !here.length &&
                  (b.sent || b.started || ((street || mark === 'first') && b.flags.some(Boolean)))) ||
                  (picket && b.flags[1 - i] && !b.flags[i] && !b.contested?.[i]))
              const alert =
                understaffed ||
                relief ||
                escort?.alert ||
                stalled ||
                (awaitingCrown && !returning) ||
                (short && !coming)
              const bearers = phase.pick
                ? Math.min(
                    phase.pick,
                    here.filter((u) => (!runner || u === runner) && !b.cargo.some((c) => c.id === u.id))
                      .length,
                  )
                : 0
              const state =
                b.river?.waiting && m === 'ferry'
                  ? h.underGate
                  : b.flags[i]
                    ? silenced
                      ? h.cut
                      : afloat
                        ? h.moored
                        : b.held
                          ? h.holding
                          : h.cleared
                    : b.contested?.[i]
                      ? h.blocked
                      : coming
                        ? h.advance
                        : b.started
                          ? h.lost
                          : h.idle
              const status = short
                ? coming || here.length + embarked > op.passageCrew
                  ? h.loading
                  : embarked
                    ? h.lastHand
                    : h.manBoat
                : awaitingCrown
                  ? missing
                    ? h.lostCrown
                    : returning
                      ? h.crownComing
                      : h.sendCrown
                  : stalled
                    ? h.scoutMarch
                    : missingScout && b.flags[i]
                      ? h.advance
                      : state
              return (
                <div
                  class="story-target"
                  key={m}
                  data-post={m}
                  data-held={
                    objectiveHeld(s, b, i) ? 'held' : (coming || returning) && !alert ? 'march' : 'open'
                  }
                >
                  <button class="story-seek" title={h.ground} onClick={() => d.pan(objectiveView(m, p))}>
                    <span class="ordinal">{i + 1}</span>{' '}
                    <span>
                      {b.river && m === 'outpost' && b.heldSites.includes('outpost')
                        ? r.owner === 'Both'
                          ? h.rightBank
                          : h.secureFort
                        : b.river && m === 'crossing' && r.owner === 'Both'
                          ? h.westBank
                          : captionFor(id, m)}
                      {street && ' · ' + storyName(landowner(r, m), r.story)}
                      <small class={b.contested?.[i] || alert ? 'warning' : ''}>
                        {understaffed
                          ? shortage
                          : relief
                            ? b.started
                              ? h.restartHold
                              : h.reinforce
                            : m === 'coffin' && b.flags[i] && !b.landed
                              ? h.waitCoffin
                              : (escort?.label ?? status)}
                        {m === 'bird'
                          ? ' · ' +
                            (bearers +
                              Number(
                                b.cargo.some(
                                  (c) =>
                                    c.source === 'keeper' &&
                                    c.id !== undefined &&
                                    closeTo(c.at, p, field.arrival),
                                ),
                              )) +
                            '/2'
                          : phase.pick
                            ? ' · ' + bearers + '/' + phase.pick
                            : here.length
                              ? ' · ' + here.length
                              : ''}
                      </small>
                    </span>
                  </button>
                  <button
                    class="story-march"
                    disabled={silenced || understaffed}
                    title={
                      understaffed
                        ? shortage
                        : relief
                          ? h.dispatchRelief
                          : escort?.alert && !missing
                            ? m === 'bird'
                              ? h.sealed
                              : captionFor(id, m)
                            : stalled
                              ? h.scoutHere
                              : b.breakout && Object.hasOwn(breakout.guardPosts, m)
                                ? h.bringingUp
                                : afloat
                                  ? b.river
                                    ? r.owner === 'Both'
                                      ? h.bridgeOrders
                                      : h.ferryOrders
                                    : h.sailHint
                                  : h.ground
                    }
                    onClick={() => march(i)}
                  >
                    {lift ? h.fly : beachhead(m) && !b.landed ? h.unload : afloat ? h.sail : t.march}
                  </button>
                </div>
              )
            })}
            {phase.ticks >= cfg.tick && (
              <div class="story-clock">
                <progress value={b.held} max={phase.ticks} aria-label={h.quiet} />
                <output>{progress}</output>
              </div>
            )}
            {extra(d, r, b, mark, picket && !shortOnRiders ? () => march(0, true) : undefined)}
          </>
        )}
      </aside>
      {phase.targets.map((m, i) => {
        const p = d.project(point(b, m), 3.78)
        if (p.x < 16 || p.y < 108 || p.x > innerWidth - 16 || p.y > innerHeight - 35) return null
        return (
          <b
            key={m}
            aria-hidden="true"
            class={'story-pin' + (objectiveHeld(s, b, i) ? ' taken' : '')}
            style={{ left: p.x, top: p.y }}
          >
            <span>{i + 1}</span>
          </b>
        )
      })}
      {beacon &&
        missing &&
        beacon.x > 33 &&
        beacon.x < innerWidth - 33 &&
        beacon.y > 105 &&
        beacon.y < innerHeight - 55 && (
          <span class="story-drop" role="status" style={{ left: beacon.x, top: beacon.y }}>
            <strong
              style={{
                transform:
                  'translateX(' + (Math.max(98, Math.min(innerWidth - 98, beacon.x)) - beacon.x) + 'px)',
              }}
            >
              {t.dropped} ·{' '}
              {missing.guest === undefined ? loads[missing.source] : storyName(missing.guest, r.story)}
            </strong>
          </span>
        )}
    </>,
    document.body,
  )
}
