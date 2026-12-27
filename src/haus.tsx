import {instructions} from './bindings'
import { useEffect, useRef, useState } from 'preact/hooks'
import { classroom, haus, sequence, type Goal } from './data/haus'
import { settings } from './data/harbour'
import { plans, type Plan } from './data/settlement'
import { mother, tuition as t } from './i18n/haus'
import { ui } from './i18n/strategy'
import type { Desk } from './strategy'
import { achieved, goal, syllabus } from './sim/haus'
import { complete, beds, population } from './sim/settlement'
import { narrate } from './sound'
import { table } from './realm'
import './haus.css'

const buildings: Partial<Record<Goal, Plan>> = {
  house: 'house',
  yard: 'yard',
  upgrade: 'library',
  study: 'library',
  barracks: 'barracks',
  guards: 'barracks',
  tower: 'tower',
  repair: 'tower',
  siege: 'workshop',
  wizard: 'sanctum',
  port: 'harbour',
  expand: 'outpost',
}
export function Mother({ d, inactive }: { d: Desk; inactive: boolean }) {
  void d.revision.value
  const s = d.state,
    l = s.lesson,
    k = goal(s),
    count = syllabus(s).length
  const [fold, setFold] = useState(false)
  const [aside, setAside] = useState<{ index: number; until: number; id: number } | undefined>(undefined)
  const clip = useRef<HTMLAudioElement | undefined>(undefined)
  const last = useRef(-Infinity)
  const praised = useRef(-1)
  const prompted = useRef(-1)
  const done = achieved(s)
  const now = s.tick / settings.tick
  const comment = aside && aside.index === l?.index && now < aside.until ? aside.id : 0
  const id = comment || (k ? sequence.indexOf(k) + 1 : 36)
  const line = mother[id - 1]!
  const lessonTime = now - (l?.since ?? 0) / settings.tick
  const working =
    !!s.court.ceremony ||
    s.court.projects.length > 0 ||
    s.sites.some((v) => !complete(v) && s.workers.some((w) => w.job.type === 'build' && w.job.site === v.id))
  const blocked =
    !!k && ['worker', 'guards', 'mixed', 'wizard', 'siege', 'scout'].includes(k) && population(s) >= beds(s)
  const idle = s.workers.filter((w) => !w.aboard && w.job.type === 'idle').length
  function play() {
    clip.current = narrate(line.id)
  }
  function react(n: number) {
    last.current = now
    setAside({ index: l!.index, id: n, until: now + classroom.asideSeconds })
  }
  useEffect(() => {
    if (l && !inactive && (comment || aside?.index !== l.index)) play()
    return () => clip.current?.pause()
  }, [line])
  useEffect(() => {
    if (inactive) clip.current?.pause()
  }, [inactive])
  useEffect(() => {
    if (!l || inactive || fold || !k || s.realm.setup.tutorial === 1 || comment) return
    if (
      done &&
      lessonTime >= classroom.asideSeconds &&
      praised.current !== l.index &&
      now - last.current > classroom.quietSeconds
    ) {
      praised.current = l.index
      react(35)
    } else if (
      !done &&
      prompted.current !== l.index &&
      !working &&
      lessonTime >= classroom.asideSeconds &&
      now - last.current >= classroom.quietSeconds
    ) {
      if (idle === classroom.idle) react(32)
      else if (blocked) react(33)
      else if (lessonTime >= classroom.hintSeconds && !['camera', 'save', 'legend', 'banner'].includes(k))
        react(34)
      else return
      prompted.current = l.index
    }
  }, [Math.floor(now), inactive, fold, k, done])
  if (!l || inactive) return null
  const army = s.war.army
  const kind = k && buildings[k]
  const find = (kind: Plan) => s.sites.find((v) => v.kind === kind && complete(v))
  const site = kind && (find(kind) ?? s.sites.find((v) => v.kind === kind))
  const scout = army.find((u) => u.kind === 'scout')
  const boat = s.realm.ships.find((v) => v.kind === 0)
  function crew() {
    const free = s.workers.filter((w) => !w.aboard)
    const w = free.find((w) => w.job.type === 'idle') ?? free[0]
    if (w) d.select([w.id])
  }
  const job = s.court.projects.find(
    (q) =>
      (k === 'study' && q.action === 'research' && q.study === 'worker') ||
      (k === 'upgrade' && q.action === 'improve' && q.kind === 'house'),
  )
  const ticks = k === 'banner' || k === 'legend' ? s.court.ceremony : job?.left
  function hint() {
    if (done) return '✓ ' + t.done
    if (!k) return s.realm.setup.tutorial === 1 ? t.end : t.graduate
    if (ticks) return t.working + ' · ' + Math.ceil(ticks / settings.tick) + t.seconds
    if (site && !complete(site))
      return (
        ui[site.kind] +
        ' · ' +
        Math.floor((site.progress * 100) / (plans[site.kind].seconds * settings.tick)) +
        '% · ' +
        t.wait
      )
    if (d.plan.value && d.plan.value === kind) return t.placeHint
    if (k === 'raid' && s.war.aggressive) return l!.launched ? t.incoming : t.waiting
    if (k === 'sortie' && l!.marched) return t.returning
    if (k === 'capture' && army.length < classroom.squad) return t.reinforce
    if (k === 'mixed' && army.some((u) => u.kind === 'archer' && !u.role)) return t.needCavalry
    if (k === 'mixed' && army.some((u) => u.role === 2)) return t.needArcher
    if (k === 'walls' && s.realm.works.some((w) => w.kind === 'wall')) return t.gate
    if (k === 'save' && l!.saved) return t.saved
    if (k === 'crossing' && l!.boarded) return t.land
    return t[k][1]
  }
  const tools = () => {
    if (comment === 32) return <button onClick={d.showIdle}>{t.idle}</button>
    if (comment === 33)
      return (
        <button
          onClick={() => {
            crew()
            if (d.ids.value.length) {
              d.openBuild()
              d.choose('house')
            }
          }}
        >
          {t.plan} · {ui.house}
        </button>
      )
    if (kind)
      return site ? (
        <button onClick={() => d.selectSites(site.id)}>
          {complete(site) ? t.select : t.building} · {ui[kind]}
        </button>
      ) : (
        <button
          onClick={() => {
            crew()
            if (d.ids.value.length) {
              d.openBuild()
              d.choose(kind)
            }
          }}
        >
          {t.plan} · {ui[kind]}
        </button>
      )
    switch (k) {
      case 'queue':
        return <button onClick={d.all}>{t.group}</button>
      case 'income':
      case 'gather':
        return <button onClick={crew}>{t.crew}</button>
      case 'trade':
        return <button onClick={() => (table.value = 0)}>{t.market}</button>
      case 'walls':
        return (
          <button
            onClick={() => {
              crew()
              table.value = 0
            }}
          >
            {t.defences}
          </button>
        )
      case 'power':
      case 'shrine':
        return <button onClick={() => (table.value = 5)}>{t.paths}</button>
      case 'banner':
      case 'legend':
        return !ticks && <button onClick={() => (d.council.value = true)}>{t.court}</button>
      case 'scout':
        if (scout) return <button onClick={() => d.selectArmy([scout.id])}>{t.rider}</button>
        return <button onClick={() => d.openHall()}>{t.hall}</button>
      case 'worker':
        return <button onClick={() => d.openHall()}>{t.hall}</button>
      case 'mixed':
        return (
          <>
            {(['range', 'barracks'] as const).map((b) => {
              const v = find(b)
              return (
                v && (
                  <button key={b} onClick={() => d.selectSites(v.id)}>
                    {ui[b]}
                  </button>
                )
              )
            })}
          </>
        )
      case 'crossing':
        return (
          <>
            <button onClick={crew}>{t.crew}</button>
            {boat && (
              <button
                onClick={() => {
                  d.selectFleet([boat.id])
                  d.pan(boat, true)
                }}
              >
                {t.boat}
              </button>
            )}
          </>
        )
      case 'raid':
      case 'sortie':
      case 'capture':
      case 'post':
        return <button onClick={() => d.selectArmy(army.map((u) => u.id))}>{t.squad}</button>
    }
  }
  return (
    <aside class="haus" aria-label={t.host}>
      <header>
        <button onClick={() => setFold(!fold)} aria-expanded={!fold}>
          {t.host} · {Math.min(l.index + 1, count)}/{count} {fold ? '＋' : '−'}
        </button>
        <button onClick={play}>{t.replay}</button>
      </header>
      {!fold && (
        <>
          <progress value={l.index + Number(done)} max={count} />
          <div aria-live="polite">
            <h3>
              {k ? t[k][0] : t.complete}{' '}
              {k === 'guards' && army.filter((u) => u.kind === 'guard').length + '/' + haus.guards}
            </h3>
            <blockquote>{line.caption}</blockquote>
            <p>{instructions(hint() ?? '')}</p>
            {k === 'camera' && !done && (
              <p>
                {[
                  l.pan ? '✓ ' + t.pan : t.pan,
                  l.zoom ? '✓ ' + t.zoom : t.zoom,
                  l.map ? '✓ ' + t.map : t.map,
                ].join(' · ')}
              </p>
            )}
          </div>
          {!k && (
            <p>
              {t.skipped} · {l.skipped}
            </p>
          )}
          <footer>
            {!done && tools()}
            {!done && k === 'raid' && !s.war.aggressive && (
              <button onClick={() => d.lesson('invite')}>{t.invite}</button>
            )}
            {k ? (
              <button
                class={done ? 'primary' : 'skip'}
                onClick={() => {
                  d.lesson(done ? 'next' : 'skip')
                }}
              >
                {done ? t.next : t.skip}
              </button>
            ) : (
              <button class="primary" onClick={() => d.lesson('finish')}>
                {t.finish}
              </button>
            )}
          </footer>
        </>
      )}
    </aside>
  )
}
