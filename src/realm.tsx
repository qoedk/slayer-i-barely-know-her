import { battleType, battleTypes } from './data/modes'
import { format } from './i18n/modes'
import { starts } from './data/realm'
import { portrait,Voxel } from './voxel-icon'
import { en } from './i18n/en'
import {courtFor,pickerNames,rivalNames} from './i18n/registry'
import {house,factions,otherFaction} from './data/dynasty'
import { Paths } from './paths-panel'
import { landscapesText } from './i18n/landscapes'
import { dynastyText as lore } from './i18n/dynasty'
import { signal } from '@preact/signals'
import { menu } from './i18n/menu'
import { useState } from 'preact/hooks'
import { captions as t } from './i18n/realm'
import { saga } from './i18n/saga'
import { ui } from './i18n/strategy'
import { campaignRules as c } from './data/saga'
import { resources } from './data/settlement'
import { settings, type Point } from './data/harbour'
import type { Desk } from './strategy'
import { clean, rollSeed } from './match'
import { speak } from './sound'
import { berthAvailable, shipOrders, canSummon, cargo, type Directive, type Setup, type Structure } from './sim/realm'
import { complete } from './sim/settlement'
import type { Turret, Work } from './sim/realm'

type TurretTarget = Point & Turret & { id?: number }
function at(v:Point) {
  return {x:v.x,z:v.z}
}
export const selectedWorks = signal<Work[]>([])
export const tableRight = signal(false)
export function TowerOrders({d, tower, site, walls}: {
  d:Desk; tower:TurretTarget; site?:number; walls?:Work[]
}) {
  // Upgrades mutate existing objects. Read the match revision here so that
  // a purchase refreshes levels, prices and enabled states in the open panel.
  void d.revision.value
  const towers:TurretTarget[] = walls ? walls.filter(w=>w.arrows) : site!==undefined && d.siteGroup.value.length
    ? d.siteGroup.value.flatMap(id=>d.state.sites.filter(v=>v.id===id && v.kind==='tower' && complete(v))) : [tower]
  const stone=d.state.realm.stone
  function ready(kind:'lookout'|'rapid'|'heavy') {
    const cost=kind==='lookout'?c.lookout.cost:c.volleys.cost
    return towers.filter(v=>kind==='lookout' ? (v.lookout??0)<c.lookout.ranks : !v.volley)
      .slice(0,Math.floor(stone/cost))
  }
  function apply(action:'lookout'|'rapid'|'heavy') {
    for(const v of ready(action))
      d.issue({type:'realm',action,index:v.id??0,p:walls?at(v):undefined})
  }
  const upgrades=ready('lookout')
  const count=(n:number)=>towers.length>1?' ×'+n:''
  return <div class="research">
    <button disabled={!upgrades.length} onClick={()=>apply('lookout')}>
      {ui.lookout} {tower.lookout??0}/{c.lookout.ranks}{count(upgrades.length)}
      <small>+{c.lookout.sight} {ui.sight} · {c.lookout.cost*Math.max(1,upgrades.length)} {t.stone}</small>
    </button>
    {(['rapid','heavy'] as const).map(action=>{
      const jobs=ready(action)
      const chosen=towers.every(v=>v.volley===action)
      return <button key={action} aria-pressed={chosen} disabled={!jobs.length} onClick={()=>apply(action)}>
        {ui[action]}{count(jobs.length)} · {chosen ? '✓' : c.volleys.cost*Math.max(1,jobs.length)+' '+t.stone}
        <small>{action==='rapid'?ui.rapidHint:ui.heavyHint}</small>
      </button>
    })}
  </div>
}
export const aimOrder = signal<Directive | undefined>(undefined)
// The first click of a wall or road. The second click finishes the line.
export const aimStart = signal<Point | undefined>(undefined)
export const lineWork = (a: Directive | undefined) => !!a?.kind && a.kind !== 'temple'
export const table = signal(-1)
export function aim(d: Desk, a: Directive, p: Point, q: Point) {
  d.issue({ ...a, p, q })
  aimOrder.value = undefined
  aimStart.value = undefined
}
export function freshSetup(setup: Setup): Setup {
  return { ...setup, tutorial: undefined, faction: setup.faction ?? 0, terrain: setup.terrain ?? 0,
    waterfront: 1, starts: starts.version, seed: rollSeed(), rival: setup.rival ?? otherFaction(setup.faction) }
}
export function SetupPanel({ x, set, start }: { x: Setup; set: (x: Setup) => void; start: () => void }) {
  const terrain = x.terrain ?? 0
  const [seedEmpty, setSeedEmpty] = useState(false)
  const select = (key: keyof Setup, label: string, items: string[]) => (
    <label>
      {label}
      <select aria-label={label} value={x[key] ?? 0} onChange={(e) => {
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
    <div class="setup draft">
      <div class="pair">
        {select('faction', lore.faction, pickerNames)}
        {select('rival', lore.opponent, rivalNames)}
      </div>
      <small>{courtFor(x.faction).trait}</small>
      <div class="pair">
        {select('terrain', lore.terrain, lore.maps)}
        {select('mode', t.team, t.modes)}
      </div>
      <small>{menu.terrain[terrain] ?? landscapesText[terrain - 3]?.hint}</small>
      <div class="pair">
        {select('temper', t.temper, menu.levels.map((level,i)=>clean.value ? level : level+' · '+saga.modes[i]))}
        {select('personality', t.personality, t.styles)}
      </div>
      <fieldset class="battle-types" aria-describedby="battle-help">
        <legend>{format.label}</legend>
        {battleTypes.map(id=><label key={id}>
          <input type="radio" name="battle" value={id} checked={battleType(x)===id}
            onChange={()=>set({...x,battle:id})}/>
          <span>{format.title[id]}</span>
        </label>)}
      </fieldset>
      <small id="battle-help" aria-live="polite">{format.help[battleType(x)]}</small>
      <details>
        <summary>{menu.advanced}</summary>
        {select('patron', t.patron, courtFor(x.faction).copy.captionsPrincipal)}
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
        <small>{t.mount}</small>
      </details>
      <button class="primary" onClick={start}>{t.new}</button>
    </div>
  )
}
export function Table({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    r = s.realm,
    tab = table.value,
    crew = d.ids.value,
    army = d.soldiers.value
  const live=selectedWorks.value.filter(v=>!v.rival && r.works.includes(v))
  const work=live[0]
  const works=live.filter(v=>v.kind===work?.kind && !!v.arrows===!!work?.arrows)
  const arrowJobs=works.filter(v=>!v.arrows).slice(0,Math.floor(r.stone/c.arrowCost))
  const issue = (action: Directive['action'], index = 0) => {
    if (action==='train') {
      const producers=d.panel.value==='site' && s.sites.find(v=>v.id===d.siteId.value)?.kind==='barracks'
        ? d.siteGroup.value.length ? d.siteGroup.value : [d.siteId.value] : []
      if (!producers.length) d.issue({type:'realm',action,index})
      for (const id of producers) d.issue({type:'realm',action,index,crew:[id]})
    } else d.issue({ type: 'realm', action, index, crew, army, queen:d.queenSelected.value })
  }
  const port = d.panel.value === 'site' && s.sites.find((v) => v.id === d.siteId.value && v.fleet)
  const ports=port ? s.sites.filter(v=>v.fleet && (d.siteGroup.value.length ? d.siteGroup.value.includes(v.id) : v.id===port.id)) : []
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
        <section class={'war-table royal-panel'+(tab===5 && tableRight.value ? ' opposite' : '')}>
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
                    {t.works[work.kind]}{works.length>1?' ×'+works.length:''} · {work.hp} ♥
                  </strong>
                  {work.kind === 'gate' ? (
                    t.access.map((label, i) => (
                      <button
                        aria-pressed={works.every(v=>(v.access??0)===i)}
                        onClick={() =>
                          works.forEach(w=>d.issue({ type:'realm',action:'access',index:i,p:at(w) }))
                        }
                      >
                        {label}
                      </button>
                    ))
                  ) : (
                    <button
                      disabled={work.arrows || s.court.era < 3 || r.stone < c.arrowCost}
                      onClick={() =>
                        arrowJobs.forEach(w=>d.issue({type:'realm',action:'arrows',index:0,p:at(w)}))
                      }
                    >
                      {t.arrows}{arrowJobs.length>1?' ×'+arrowJobs.length:''} · {work.arrows ? '✓' : en.ages[3] + ' · ' + c.arrowCost*Math.max(1,arrowJobs.length) + ' ' + t.stone}
                    </button>
                  )}
                  {work.arrows && <>
                    <TowerOrders d={d} tower={work} walls={works}/>
                    <button onClick={() => d.issue({type:'realm',action:'strip',index:0,p:{x:work.x,z:work.z}})}>{ui.strip}</button>
                  </>}
                  <button onClick={() => d.issue({type:'realm',action:'dismantle',index:0,p:{x:work.x,z:work.z}})}>{ui.removeWall}</button>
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
              <h3>{house(r.setup.faction).saleGold?t.tradeTitle:t.market}</h3>
              {resources.map((k, i) => (
                <div>
                  {ui[k]}{' '}
                  <button disabled={s.stock[k] < 20} onClick={() => issue('trade', i)}>
                    {t.sell}{house(r.setup.faction).saleGold ? ' → '+house(r.setup.faction).saleGold+' '+t.gold : ''}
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
              {port && port.fleet && shipOrders(port.fleet).map(job => (
                <button key={job.ticket} onClick={() => d.issue({type:'realm', action:'cancelShip', index:port.id, ticket:job.ticket})}>
                  {(clean.value ? t.kinds : t.ships)[job.hull]} ×
                </button>
              ))}
              {port ? (
                c.ships.map((v, i) => (
                  <button
                    disabled={!ports.some(v=>berthAvailable(s,v,i)) || s.stock.timber < v.timber || s.stock.ore < v.ore}
                    onClick={() => {
                      d.issue({ type: 'realm', action: 'ship', index: i, crew: ports.map(v=>v.id) })
                      speak('ship')
                    }}
                  >
                    {(clean.value ? t.kinds : t.ships)[i]} · {v.timber} {ui.timber} + {v.ore} {ui.ore}
                  </button>
                ))
              ) : (
                <small>{t.port}</small>
              )}
              {r.ships.map((v) => (
                <div>
                  <button onClick={() => d.pan(v, true)}>
                    {(clean.value ? t.kinds : t.ships)[v.kind]} · ♥ {v.hp} · {cargo(v)}/{c.ships[v.kind]!.capacity}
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
                {portrait('valkyrie') ?? portrait('colossus') ?? portrait('berserker')}{t.valk}{' '}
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
              <small>{s.contest?format.help.crown:t.rule}</small>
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
