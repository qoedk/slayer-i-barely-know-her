import { useState } from 'preact/hooks'
import { display } from './bindings'
import { ranks } from './data/battle'
import { flight } from './data/flight'
import { settings } from './data/harbour'
import { battleType } from './data/modes'
import { clean } from './match'
import { courtFor } from './i18n/registry'
import { scoutLabel } from './i18n/animals'
import { warText } from './i18n/battle'
import { format as t } from './i18n/modes'
import { ui, deficit } from './i18n/strategy'
import { scoutError } from './sim/battle'
import {
  allegiance,
  carrying,
  contenders,
  crownView,
  survivingHall,
  type Crown,
  type Owner,
} from './sim/crowns'
import type { Desk } from './strategy'
import './objectives.css'

type Shape = Crown['state']['status'] | 'empty' | 'scout'
function Glyph({ shape }: { shape: Shape }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      fill="currentColor"
      stroke="#14272c"
      stroke-width="2"
      stroke-linejoin="round"
    >
      {shape === 'scout' ? (
        <path d="M7 30Q17 16 21 18L25 22L31 17L24 9L25 3L20 6Q6 6 6 19L10 15L5 29Z" />
      ) : (
        <>
          {shape === 'carried' && <path d="M2 5l16 5 16-5-3 10-13 18L5 15Z" />}
          {shape === 'dropped' && <path d="M18 1L35 18 18 35 1 18Z" />}
          {(shape === 'home' || shape === 'empty') && <path d="M4 23H32V27H25V30H32V34H4V30H11V27H4Z" />}
          {shape !== 'empty' && (
            <path
              fill="#ffe195"
              transform={
                shape === 'dropped'
                  ? 'translate(6 6) scale(.67)'
                  : shape === 'carried'
                    ? 'translate(6 6) scale(.67)'
                    : undefined
              }
              d="M4 7L12 12 18 2 24 12 32 7 28 21H8Z M8 21H28V24H8Z"
            />
          )}
          {shape === 'carried' && <path fill="#fff3c4" d="M11 25L18 29 25 25 18 35Z" />}
        </>
      )}
    </svg>
  )
}
function owner(d: Desk, id: Owner) {
  return id === 'player'
    ? t.own
    : id === 'main'
      ? t.enemy
      : allegiance(d.state, id) === 'player'
        ? t.ally
        : t.other
}
export function Objectives({ d }: { d: Desk }) {
  void d.revision.value
  const [detail, expand] = useState(false)
  const s = d.state,
    game = s.contest
  const mode = battleType(s.realm.setup)
  if (s.lesson) return null
  const heading = (
    <button
      class="objective-title"
      aria-expanded={detail}
      title={detail ? t.hide : t.show}
      onClick={() => expand(!detail)}
    >
      {t.title[mode]} <span>{detail ? '▴' : '▾'}</span>
    </button>
  )
  if (!game)
    return (
      <section class="objective halls" aria-label={t.objective}>
        {heading}
        <span>{t.conquest}</span>
        {detail && <small>{t.help[mode]}</small>}
      </section>
    )
  const actors = contenders(s)
  const rider = actors.find((a) => a.owner === 'player' && a.u.kind === 'scout')
  const home = game.crowns[0]!
  const holding = rider && carrying(s, rider.u.id)
  const selected = rider && !rider.aboard && d.soldiers.value.includes(rider.u.id)
  const event = game.notices.at(-1)
  const last = event && owner(d, event.owner) + ' · ' + t.events[event.event]
  const error = scoutError(s)
  const reason =
    error === 'busy' || error === 'limit'
      ? warText.error[error]
      : error
        ? deficit(error, ranks.scout.cost[error] - s.stock[error])
        : ''
  const site = survivingHall(s)
  const hall = site === 0 ? ui.hall : t.base
  const cost = ranks.scout.cost.grain + ' ' + ui.grain
  return (
    <section class="objective crowns" aria-label={t.objective}>
      <div>
        {heading}
        <strong>{home.state.status === 'home' ? t.score : t.recover}</strong>
      </div>
      <div class="objective-actions">
        {rider ? (
          <button onClick={d.locateScout} title={rider.aboard ? t.aboard : scoutLabel(courtFor(s.realm.setup.faction).art.scout, clean.value)}>
            {t.find}
          </button>
        ) : s.war.scouting ? (
          <button
            title={t.cancel}
            onClick={() => d.issue({ type: 'realm', action: 'cancelScout', index: 0 })}
          >
            {t.recruit} · {Math.ceil(s.war.scouting / settings.tick)}s ×
          </button>
        ) : (
          <button aria-disabled={!!error} title={hall + ' · ' + cost} onClick={d.scout}>
            {t.train} · {cost}
          </button>
        )}
        <button onClick={() => d.pan(crownView(s, home, 'player', actors).at)} aria-label={t.locate}>
          <Glyph shape={home.state.status} />
          {t.own} · {t.state[home.state.status]}
        </button>
        {selected && (
          <button class="snatch" onClick={() => d.snatch()}>
            {holding ? t.back : t.grab} {display('snatch')}
          </button>
        )}
      </div>
      {!rider && !s.war.scouting && (
        <small>
          {hall}
          {reason ? ' · ' + reason : ''}
        </small>
      )}
      {detail && (
        <>
          <small>{t.crownTip}</small>
          <div class="standings">
            {game.crowns.map((c) => {
              const { live, at } = crownView(s, c, 'player', actors)
              return (
                <button key={c.owner} disabled={c.state.status === 'retired'} onClick={() => d.pan(at)}>
                  <Glyph shape={c.state.status} />
                  {owner(d, c.owner)} · {t.state[c.state.status]}
                  {!live && c.state.status !== 'home' && c.state.status !== 'retired' ? ' · ' + t.last : ''}
                </button>
              )
            })}
          </div>
        </>
      )}
      <small role="status">{last}</small>
    </section>
  )
}
export function CrownMarkers({ d }: { d: Desk }) {
  // Read the same signal as construction pins for continuous camera tracking.
  void d.pins.value
  const s = d.state,
    game = s.contest
  if (!game) return null
  const actors = contenders(s)
  const rider = actors.find((v) => v.owner === 'player' && v.u.kind === 'scout')
  const selected = rider && !rider.aboard && d.soldiers.value.includes(rider.u.id)
  const mark = (c: Crown, at: { x: number; z: number }, shape: Shape, height: number, known = true) => {
    const p = d.project(at, height)
    if (p.x < 0 || p.y < 0 || p.x > innerWidth || p.y > innerHeight) return null
    const name = owner(d, c.owner)
    const label =
      name +
      ' · ' +
      (shape === 'empty' ? t.stand : shape === 'scout' ? t.snatcher : t.state[shape]) +
      (known ? '' : ' · ' + t.last)
    const action =
      !!selected && shape !== 'carried' && shape !== 'scout' && (shape !== 'empty' || c.owner === 'player')
    const props = {
      class: 'crown-pin ' + shape + (known ? '' : ' unseen') + ' ' + allegiance(s, c.owner),
      style: { left: p.x + 'px', top: p.y + 'px' },
      title: label,
    }
    return action ? (
      <button {...props} aria-label={label} onClick={() => d.snatch(c.owner)}>
        <Glyph shape={shape} />
      </button>
    ) : (
      <span {...props} role="img" aria-label={label}>
        <Glyph shape={shape} />
      </span>
    )
  }
  return (
    <>
      {game.crowns.map((c) => {
        if (c.state.status === 'retired') return null
        const { at, live } = crownView(s, c, 'player', actors)
        const state = c.state
        const air =
          state.status === 'carried' &&
          live &&
          actors.some((a) => a.u.passengers?.some((v) => v.id === state.unit))
        return (
          <div key={c.owner}>
            {mark(c, c.stand, state.status === 'home' ? 'home' : 'empty', 0.45)}
            {state.status !== 'home' &&
              mark(
                c,
                at,
                state.status,
                state.status === 'dropped' ? 0.55 : air ? flight.height + 1 : 2.6,
                live,
              )}
          </div>
        )
      })}
      {rider && !carrying(s, rider.u.id) && !rider.aboard && mark(game.crowns[0]!, rider.at, 'scout', 2.45)}
    </>
  )
}
