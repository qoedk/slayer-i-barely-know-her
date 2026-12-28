import { approaches } from './i18n/storyField'
import { direct } from './sim/realm'
import { checkpoint } from './match'
import { marchCue } from './storyFilm'
import { useEffect, useState } from 'preact/hooks'
import { createPortal } from 'preact/compat'
import type { Desk } from './strategy'
import type { Run } from './sim/stories'
import { resolve } from './sim/stories'
import { type Battle, controlled, dispatch, point, limit, plan } from './sim/storyBattle'
import { closeTo, crew } from './sim/storyEvents'
import { complete } from './sim/settlement'
import { settings as cfg, type Point } from './data/harbour'
import { locationOf } from './data/storyMaps'
import { type Mark, plots, field, fleet } from './data/stories'
import { campaignRules } from './data/saga'
import { instruments as h, loads, retinue, captionFor } from './i18n/storyField'
import { storyName } from './i18n/storyCast'
import { events, scenes, storyText as t } from './i18n/stories'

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
function extra(d: Desk, r: Run, b: Battle, mark: Mark) {
  const s = d.state,
    ship = crew(s, b),
    id = b.scenario
  const alive = s.war.guards.filter((g) => g.hp && b.reserve?.includes(g.id))
  const built = b.works?.[mark]
  const work = mark in plots && !s.sites.some((q) => q.id === built && complete(q))
  const manifest = b.cargo
    .map((c) => loads[c.source])
    .filter((v, i, a) => v && a.indexOf(v) === i)
    .join(' + ')
  const roll =
    b.roll && ship
      ? (id === 'byoc1' ? storyName(r.friend) : b.pending === 'A' ? h.prisoners : h.families) +
        ' · ' +
        b.roll.length +
        '/' +
        fleet.passengers
      : undefined
  const carried = b.cargo.find((c) => c.id === undefined)
  const press = b.parade.filter((p) => p.role !== 'cavalry' && p.role !== 'thief')
  function link(at: Point, text: string, danger = false) {
    return (
      <button class={danger ? 'warning' : ''} onClick={() => d.pan(at)}>
        {text}
      </button>
    )
  }
  const list = (
    <div class="story-trace">
      {work && <span>{b.engineer ? h.provisions : events.building}</span>}
      {mark === 'barracks' && (
        <span>
          {h.originals} · {b.saved?.length ?? 0}/6
        </span>
      )}
      {b.started && !b.held && id === 'takeover11' && <span class="warning">{events.reset}</span>}
      {mark === 'ballroom' && b.turns && b.flags[0] ? <span>{h.turn}</span> : null}
      {mark === 'score' && (
        <span>
          {loads.ballroom} · {b.progress ?? 0}/3
        </span>
      )}
      {mark === 'arch' && <span>{b.held ? h.beam : h.queue}</span>}
      {ship && link(ship, roll ?? h.ship + ' · ' + Math.ceil(ship.hp), ship.hp <= fleet.shot)}
      {b.activeCourt !== undefined && (
        <span>{b.simultaneous ? events.both : storyName(b.activeCourt, r.story)}</span>
      )}
      {b.caution &&
        b.warning &&
        (!b.sent || alive.length > 0) &&
        link(
          locationOf(b.caution),
          h.break +
            ' · ' +
            (approaches[b.caution] ?? captionFor(id, b.caution)) +
            (b.sent ? ' · ' + alive.length : ''),
          true,
        )}
      {b.salvo !== undefined && id === 'takeover5' && (
        <span class="warning">
          {h.salvo} · {seconds(b.salvo - s.tick)}
        </span>
      )}
      {press.map((p) =>
        link(
          p.at,
          retinue[p.role] +
            ' · ' +
            (p.danger
              ? h.halt
              : p.arrived
                ? h.arrive
                : p.start > s.tick || (id === 'Street' && mark !== 'arch')
                  ? h.still
                  : h.procession),
          !!p.danger,
        ),
      )}
      {b.cargo.length > 0 && (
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
  const phase = plan(r, b.pending).stages[b.phase]!
  const [fold, hide] = useState(false)
  const interrupted = id === 'takeover11' && !!b.started && !b.held
  useEffect(() => {
    if (interrupted) return marchCue()
  }, [interrupted])
  const until = limit(phase, id) - b.elapsed
  const remaining = Math.min(until, b.deadline === undefined ? Infinity : b.deadline - s.tick)
  const mark = phase.targets[0]!
  const timer =
    b.deadline === undefined || b.deadline - s.tick > until
      ? h.timer
      : id === 'byoc3'
        ? h.smoke
        : id === 'byoc5'
          ? h.dinner
          : id === 'takeover3'
            ? h.sauce
            : h.trunk
  function march(index: number) {
    const commands = dispatch(s, r, b, index)
    d.selectArmy(commands.flatMap((o) => (o.type === 'march' ? o.ids : [])))
    d.queue(commands)
    d.pan(point(b, phase.targets[index]!))
  }
  const progress = (b.held / cfg.tick).toFixed(1) + ' / ' + phase.ticks / cfg.tick + t.tick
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
              const here = s.war.army.filter((u) => controlled(b, u) && closeTo(u.position, p, field.radius))
              const coming = s.war.army.some(
                (u) => controlled(b, u) && u.path.length && closeTo(u.path.at(-1)!, p, field.radius),
              )
              const state = b.flags[i]
                ? h.cleared
                : b.contested?.[i]
                  ? h.blocked
                  : coming
                    ? h.advance
                    : b.started
                      ? h.lost
                      : h.idle
              return (
                <div
                  class="story-target"
                  key={m}
                  data-post={m}
                  data-held={!!b.flags[i] ? 'held' : coming ? 'march' : 'open'}
                >
                  <button class="story-seek" title={h.ground} onClick={() => d.pan(p)}>
                    <span class="ordinal">{i + 1}</span>{' '}
                    <span>
                      {captionFor(id, m)}
                      <small class={b.contested?.[i] ? 'warning' : ''}>
                        {state}
                        {here.length ? ' · ' + here.length : ''}
                        {phase.pick ? ' / ' + phase.pick : ''}
                      </small>
                    </span>
                  </button>
                  <button class="story-march" title={h.ground} onClick={() => march(i)}>
                    {t.march}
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
            {extra(d, r, b, mark)}
          </>
        )}
      </aside>
      {phase.targets.map((m, i) => {
        const p = d.project(point(b, m), 3.78)
        if (p.x < 12 || p.y < 65 || p.x > innerWidth - 12 || p.y > innerHeight - 35) return null
        return (
          <b
            key={m}
            aria-hidden="true"
            class={'story-pin' + (b.flags[i] ? ' taken' : '')}
            style={{ left: p.x, top: p.y }}
          >
            <span>{i + 1}</span>
          </b>
        )
      })}
    </>,
    document.body,
  )
}
