import {active as campaignBook} from './storySave'
import {format} from './i18n/modes'
import {allegiance,carrying,crownView,contenders,type Owner} from './sim/crowns'
import { combine, onScreen, touches, workerBody, workersInBox, soldierBody, shipBody } from './selection'
import {flying,flight} from './data/flight'
import { stairLift } from './sim/paths'
import {courtFor} from './i18n/registry'

import { rivalry } from './banter'
import { courtAside, speak } from './sound'
import { water, transport, fisher, cargo } from './sim/realm'
import { captions as sea } from './i18n/realm'
import { campaignRules } from './data/saga'
import { saga } from './i18n/saga'
import { clean } from './match'
import { scoutLabel } from './i18n/animals'
import { soldierLabel, worksComment, worksLabel } from './i18n/storyRoster'
import { targets } from './sim/rival'
import { exposed, visibleHand, visibleOpponent, visibleOpponents } from './sim/courtCombat'
import { cell, seat,sq } from './sim/terrain'
import { canOrderWorker, idleWorker, durability } from './sim/settlement'
import { areas, industry, requires, rules } from './data/expansion'
import { refusal, type Decree } from './sim/court'
import { text } from './i18n/court'
import { persist } from './profile'
import { battle as b, melee, ranks, type Troop } from './data/battle'
import { warText as war, troopName } from './i18n/battle'
import { battlefield } from './render/war'
import { trainError, scoutError } from './sim/battle'
import { posts, region } from './data/realm'
import { claimed, visibleOpponent as opponentShown } from './sim/scouting'
import { coast } from './i18n/coast'
import { computed, signal } from '@preact/signals'
import * as T from 'three'
import { settings as cfg, type Point } from './data/harbour'
import { meadow, plans, type Plan, type Resource } from './data/settlement'
import { nameOf, task, ui, deficit } from './i18n/strategy'
import type { State, Order } from './sim/harbour'
import { shadows } from './data/shinobi'
import { snapPlot } from './sim/settlement'
import { complete, placement, recruitError, shortage, type Task } from './sim/settlement'
import type { stage } from './render/engine'
import { chime, harbourSound } from './sound'
import { homestead } from './render/homestead'

type Screen = { x: number; y: number }
type Panel = 'army' | 'queen' | 'none' | 'crew' | 'plans' | 'hall' | 'site' | 'fleet'
type Hit =
  | { type: 'soldier'; id: number }
  | { type: 'enemy'; id: number }
  | { type: 'worker'; id: number }
  | { type: 'source'; resource: Resource; node: number }
  | { type: 'site'; id: number }
  | { type: 'hall'; north?: boolean }
  | { type: 'ship'; id: number }
type Pin = Screen & { key: string; progress?: number; label?: string; health?: boolean; enemy?: boolean }
export function commandDesk(
  state: State,
  view: ReturnType<typeof stage>,
  orders: Order[],
  say: (s: string) => void,
  pan: (p: Point, wide?: boolean, height?: number) => void,
) {
  const rival = courtFor(state.realm.setup.rival), home=courtFor(state.realm.setup.faction)
  const banter = campaignBook?()=>false:rivalry(state, home, rival)
  let besieged = state.war.occupation > 0
  const tree = signal('')
  const council = signal(false)
  const northern = signal(false)
  const zone = signal<keyof typeof areas>('meadow')
  const saved = signal(true),
    save = campaignBook?()=>true:persist(state.court.profile, state.realm.setup.faction)
  function change(d: Decree) {
    const reason = refusal(state, d)
    if (reason) return say(text.error[reason])
    orders.push({ type: 'court', decree: d })
    if (d.action === 'cast') {
      chime(state.court.era)
      say(text.effect[d.power])
    }
    if (d.action === 'look' && d.patch.style) {
      const actor = courtFor(campaignBook?.battle?.activeCourt ?? state.realm.setup.faction)
      const line = actor.voicePreview[d.patch.style]
      courtAside(actor, line)
      say(actor.manuscript[line]!)
    }
  }
  function demolish() {
    orders.push({ type: 'demolish', site: siteId.value })
    select([])
  }
  function district(area: keyof typeof areas) {
    zone.value = area
    pan(
      areas[area],
      true,
      area === 'north' ? cfg.camera.wide : area === 'east' ? cfg.camera.mapHeight : undefined,
    )
  }
  const studyNode = signal('study-worker')
  const panel = signal<Panel>('none')
  const escort = signal(false)
  const ids = signal<number[]>([])
  const soldiers = signal<number[]>([])
  const selectedFighters = computed(() => new Set(soldiers.value))
  // Ships under the player's hand, by id.
  const fleet = signal<number[]>([])
  const disband = signal<ReturnType<typeof import('./sim/disband').disbandPlan> | null>(null)
  const queenSelected = computed(() => panel.value === 'queen' || escort.value)
  const hasUnits = computed(() => queenSelected.value || ids.value.length > 0 || soldiers.value.length > 0)
  const tracking = signal(false)
  const drawBattle = battlefield(view.world, view.camera,home,rival,view.renderer)
  const w = state.war
  const siteId = signal(0)
  const siteGroup = signal<number[]>([])
  function selectSites(id: number, acrossMap = false) {
    const source = state.sites.find(v=>v.id===id)
    const main = id===0 || id===-1
    if (!source && !main) return
    const kind = source?.kind ?? 'hall'
    const group:number[]=[]
    for (const v of state.sites) {
      if (v.kind !== kind || !complete(v)) continue
      if (acrossMap || v.id===id || kind==='harbour' || onScreen(project(v,1))) group.push(v.id)
    }
    if (kind==='hall') {
      if (acrossMap || id===0 || onScreen(project(meadow.hall,seat.lift+2.46))) group.push(0)
      if (state.captured && (acrossMap || id===-1 || onScreen(project(b.keep,2.4)))) group.push(-1)
    }
    const first = group.includes(id) ? id : group[0] ?? id
    if (first<=0) openHall(first===-1)
    else {
      select([])
      siteId.value=first
      panel.value='site'
    }
    if (group.length) siteGroup.value=[first,...group.filter(v=>v!==first)]
  }
  const plan = signal<Plan | undefined>(undefined)
  const problem = signal('')
  const pins = signal<Pin[]>([])
  const box = signal<(Screen & { width: number; height: number }) | undefined>(undefined)
  const revision = signal(0)
  const drawMeadow = homestead(view.world,home.art.architecture,rival.art.architecture)
  const people = view.life.crew
  const projected = new T.Vector3()
  function project(p: Point, h = 0) {
    projected
      .set(p.x, cfg.height + h + ('crew' in p ? 0 : stairLift(p)), p.z)
      .applyMatrix4(view.world.matrixWorld)
      .project(view.camera)
    return { x: ((1 + projected.x) * innerWidth) / 2, y: ((1 - projected.y) * innerHeight) / 2 }
  }
  function hit(x: number, y: number, right = false): Hit | undefined {
    const px = innerHeight / (2 * view.camera.top)
    function near(p: Point, h: number, r: number, ry = r) {
      const a = project(p, h)
      return ((x - a.x) / (r * px)) ** 2 + ((y - a.y) / (ry * px)) ** 2 <= 1
    }
    let foe: typeof w.hilda | undefined
    let enemyDistance = Infinity
    for (const u of visibleOpponents(state)) {
      const { h, rx, ry } = u === w.hilda ? { h: 1.42, rx: 0.86, ry: 1.38 } : soldierBody(u, rival.art.units)
      const p = project(u.position, h)
      const d = ((p.x - x) / (rx * px)) ** 2 + ((p.y - y) / (ry * px)) ** 2
      if (d <= 1 && d < enemyDistance) {
        foe = u
        enemyDistance = d
      }
    }
    let soldier:typeof w.army[number] | undefined
    let best=Infinity
    for (const unit of w.army) {
      if (unit.hp<=0) continue
      const {h,rx,ry}=soldierBody(unit,home.art.units)
      const p=project(unit.position,h)
      const d=((p.x-x)/(rx*px))**2 + ((p.y-y)/(ry*px))**2
      if (d<=1 && d<best) {
        best=d
        soldier=unit
      }
    }
    // Select our own fighter through a melee with a normal click. A secondary
    // click on the same spot targets the enemy in front of the formation.
    const attacking = right && soldiers.value.length > 0
    if (foe && (!soldier || attacking)) return { type: 'enemy', id: foe.id }
    // A worker in front of a roof must be targetable before the building behind them.
    const hand = exposed(state, 'player').find(v =>
      state.chart[cell(v.position)] === 255 && near(v.position, workerBody.h, 0.54, 0.83))
    if (hand && (!soldier || attacking)) return { type: 'enemy', id: hand.id }
    if (soldier) return { type: 'soldier', id: soldier.id }
    const paper=w.enemyRuse.tower
    if(paper&&state.chart[cell(paper)]===255&&near(paper,1.8,1.6,2.2))return {type:'enemy',id:shadows.towerId}
    // Hulls sit low in the water, below the ground plane the other units stand on.
    const vessel = state.realm.ships.find((v) => v.hp>0 && near(v,shipBody.h,shipBody.rx,shipBody.ry))
    if (vessel) return { type: 'ship', id: vessel.id }
    if (state.captured && near(b.keep, 2.4, 3.04, 3.2)) return { type: 'hall', north: true }
    if (w.town.hall && near(b.keep, 2.4, 3.04, 3.2)) return { type: 'enemy', id: b.hallId }
    const enemySite = targets(w.town).find((v) => near(v, 1, 1.9, 2.1))
    if (enemySite) return { type: 'enemy', id: -1000 - enemySite.id }
    const id = people.pick(x, y, view.camera)
    if (id !== undefined && canOrderWorker(state.workers[id])) return { type: 'worker', id }
    const site = state.sites.find((v) => near(v, 1, 1.96, 2.13))
    if (site) return { type: 'site', id: site.id }
    const node = state.nodes.findIndex(
      (v) => state.chart[cell(v)] && near(v, v.kind === 'timber' ? 1.42 : 0.61, 1.93, 2.1),
    )
    if (node >= 0) return { type: 'source', resource: state.nodes[node]!.kind, node }
    if (near(meadow.hall, seat.lift + 2.46, 3.04, 3.2)) return { type: 'hall' }
  }
  function shipLabel(id: number) {
    const v = state.realm.ships.find((a) => a.id === id)
    if (!v) return ''
    const spec = campaignRules.ships[v.kind]!
    return (
      sea.kinds[v.kind] +
      ' · ' +
      v.hp +
      ' / ' +
      spec.hp +
      (v.kind === fisher
        ? ' · ' + (v.freight === 'timber' && v.catch ? text.driftwood : v.catch ? text.tilapia : sea.catch) + ' ' + (v.catch ?? 0)
        : ' · ' + sea.aboard + ' ' + cargo(v) + ' / ' + spec.capacity + (v.queen ? ' · '+text.royal : ''))
    )
  }
  function label(h: Hit) {
    if (h.type === 'ship') return shipLabel(h.id)
    if (h.type === 'soldier' || h.type === 'enemy') {
      const hand = visibleHand(state, h.id)
      if (hand) return ui.enemyWorker + ' · ' + (hand.hp ?? melee.villagerHP) + ' / ' + melee.villagerHP
      if(h.id===shadows.towerId)return saga.rival+' '+rival.buildings.tower
      const fort = targets(w.town).find((v) => -1000 - v.id === h.id)
      if (fort)
        return saga.rival + ' ' + rival.buildings[fort.kind] + ' · ' + (durability(fort) - (fort.loss ?? 0)) + ' HP'
      const u = h.type === 'enemy' ? visibleOpponent(state, h.id) : w.army.find((a) => a.id === h.id)
      const ownerName = u && soldierLabel(state, u, clean.value)
      if (u && ownerName) return ownerName + ' · ' + u.hp + ' / ' + ranks[u.kind].hp
      if (u?.kind==='scout') return scoutLabel((h.type==='enemy'?rival:home).art.scout,clean.value) + ' · ' + u.hp + ' / ' + ranks.scout.hp
      return u
        ? (u === w.hilda ? war.name : h.type === 'enemy' && u.kind !== 'queen' ? rival.units[u.kind] : troopName(u)) + ' · ' + u.hp + ' / ' + ranks[u.kind].hp
        : war.keep + ' · ' + w.town.hall + ' / ' + b.hallHP
    }
    if (h.type === 'worker') {
      const w = state.workers[h.id]!
      return nameOf(w) + '  ·  ' + task(w)
    }
    if (h.type === 'source') {
      const v = state.nodes[h.node]!
      return (
        (ids.value.length ? ui.action[h.resource] : ui.gatheringAt[h.resource]) +
        (' · ' + (v.amount ? v.amount + ' ' + saga.left : v.recover ? saga.regrowing : saga.depleted))
      )
    }
    if (h.type === 'site') {
      const site = state.sites.find((v) => v.id === h.id)!
      return (
        worksLabel(state, site, clean.value) +
        '  ·  ' +
        (complete(site) ? ui.benefit[site.kind] : ui.resume)
      )
    }
    return (h.north ? war.keep : ui.hall) + '  ·  ' + ui.train
  }
  const setting = signal(false)
  const producer = () =>
    panel.value === 'hall'
      ? northern.value
        ? -1
        : 0
      : panel.value === 'site' &&
          (state.war.camp.some((c) => c.site === siteId.value) ||
            state.sites.some((v) => v.id === siteId.value && (v.fleet || v.kind === 'hall' || v.kind === 'outpost')))
        ? siteId.value
        : undefined
  function setPoint(target?: Point, node?: number) {
    const site = producer()
    if (site === undefined) return false
    if (target && state.sites.some((v) => v.id === site && v.fleet) && !water(target)) {
      say(saga.water)
      return true
    }
    for (const id of siteGroup.value.length ? siteGroup.value : [site])
      orders.push({ type: 'rally', target, node, site: id })
    setting.value = false
    say(target ? saga.flag : saga.clearPoint)
    return true
  }
  function select(group: number[], preserve = false) {
    siteGroup.value = []
    setting.value = false
    if (!preserve) {
      soldiers.value = []
      fleet.value = []
    }
    tracking.value = false
    escort.value = false
    ids.value = group.filter((id) => canOrderWorker(state.workers[id]))
    plan.value = undefined
    panel.value = ids.value.length ? 'crew' : soldiers.value.length ? 'army' : fleet.value.length ? 'fleet' : 'none'
    say('')
  }
  function selectFleet(group: number[], preserve = false) {
    if (!preserve || !['crew', 'army', 'fleet'].includes(panel.value)) select([])
    else if (!group.length) panel.value = soldiers.value.length ? 'army' : ids.value.length ? 'crew' : 'none'
    fleet.value = group
    if (group.length) panel.value = 'fleet'
  }
  // Right-click with ships selected: sail on water, land passengers on a
  // shore, or close on an enemy. Several ships spread out around the point.
  function steer(p: Point, item?: Hit) {
    const ships = state.realm.ships.filter((v) => fleet.value.includes(v.id))
    if (!ships.length) return
    let goal = p
    if (item?.type === 'enemy') {
      const unit = visibleOpponent(state, item.id)
      const fort = targets(w.town).find((v) => -1000 - v.id === item.id)
      goal = item.id===shadows.towerId ? w.enemyRuse.tower??p : unit?.position ?? visibleHand(state, item.id)?.position ?? fort ?? b.keep
    }
    const afloat = water(goal)
    for (const [k, v] of ships.entries()) {
      const width = Math.ceil(Math.sqrt(ships.length))
      const lane = ((k % width) - (width - 1) / 2) * region.unit
      const q = { x: goal.x + lane, z: goal.z + Math.floor(k / width) * region.unit }
      const beach = !afloat && item?.type !== 'enemy' && v.kind === transport && cargo(v) > 0
      orders.push({ type: 'realm', action: beach ? 'beach' : 'sail', index: v.id, lane, p: beach || !water(q) ? goal : q })
    }
    harbourSound('tor')
    say('')
  }
  // Selected troops or villagers walk to a ship and climb aboard.
  function board(id: number) {
    const v = state.realm.ships.find((a) => a.id === id)
    if (!v) return false
    if (queenSelected.value && v.kind !== transport) {
      say(sea.queenTransport)
      return true
    }
    if (!campaignRules.ships[v.kind]!.capacity) {
      say(sea.noBoard)
      return true
    }
    orders.push({
      type: 'realm',
      action: 'board',
      queen: queenSelected.value,
      index: id,
      army: [...soldiers.value],
      crew: [...ids.value],
    })
    say(sea.boarding + ' · ' + sea.kinds[v.kind])
    return true
  }
  function selectQueen() {
    if (!w.yrsa.hp || state.aboard) return
    select([])
    panel.value = 'queen'
    speak('select')
  }
  function stopQueen() {
    if (queenSelected.value) orders.push({ type: 'stopQueen' })
  }
  function selectArmy(group: number[], track = false, preserve = false) {
    if (!preserve || !['crew', 'army', 'fleet'].includes(panel.value)) select([])
    else if (!group.length) panel.value = fleet.value.length ? 'fleet' : ids.value.length ? 'crew' : 'none'
    soldiers.value = group
    if (!group.length) return
    panel.value = 'army'
    tracking.value = track
  }
  function camp() {
    const site = state.sites.filter((v) => v.kind === 'barracks').sort((a, b) => b.progress - a.progress)[0]
    if (!site) {
      if (!ensureCrew()) return say(ui.choose)
      panel.value = 'plans'
      choose('barracks')
      return
    }
    select([])
    siteId.value = site.id
    panel.value = 'site'
    pan(site, true)
  }
  function rally() {
    if (!w.army.length) {
      camp()
      if (w.camp.length) say(war.empty)
      return
    }
    selectArmy(
      w.army.map((a) => a.id),
      true,
    )
  }
  function formation() {
    const squad = w.army.filter((u) => selectedFighters.value.has(u.id))
    if (!squad.length) return
    const centre = { x: 0, z: 0 }
    for (const u of squad) {
      centre.x += u.position.x / squad.length
      centre.z += u.position.z / squad.length
    }
    return centre
  }
  function command(type: 'assault' | 'recall' | 'halt' | 'decoy' | 'embarkAir' | 'landAir', focus?: number, append = false) {
    if (!soldiers.value.length) return
    if (type === 'assault') speak('attack')
    orders.push({ type, ids: [...soldiers.value], focus, append })
    tracking.value = false
    say('')
  }
  function march(p: Point, append = false) {
    orders.push({ type: 'march', ids: [...soldiers.value], target: p, append })
    tracking.value = false
  }
  function enlist(kind: Troop) {
    const site = siteGroup.value.find((id) => !trainError(state, id, kind)) ?? siteId.value
    const error = trainError(state, site, kind)
    if (error) {
      if (error === 'grain' || error === 'ore' || error === 'timber')
        return say(deficit(error, ranks[kind].cost[error] - state.stock[error]))
      return say(war.error[error])
    }
    for (const id of siteGroup.value.length ? siteGroup.value : [site])
      orders.push({ type: 'enlist', site: id, kind })
    say('')
  }
  function withdraw(index?: number) {
    orders.push({ type: 'withdraw', site: siteId.value, index })
  }
  function idle() {
    return state.workers.filter(idleWorker).map((w) => w.id)
  }
  function party() {
    if (!w.yrsa.hp || state.aboard) return
    if (escort.value) {
      select([])
      return
    }
    const available = ids.value.length >= region.escort ? ids.value : idle().slice(0, region.escort)
    if (available.length < region.escort) return say(coast.need)
    select(available)
    escort.value = true
  }
  function showIdle() {
    const available = idle()
    if (!available.length) return say(ui.empty)
    select(available)
    pan(state.workers[available[0]!]!.position)
  }
  function all() {
    select(state.workers.filter(canOrderWorker).map((w) => w.id))
  }
  function ensureCrew() {
    if (!ids.value.length) {
      const free = idle()
      if (!free.length) return false
      select(free)
    }
    return true
  }
  function openBuild() {
    releaseShift()
    setting.value=false
    plan.value=undefined
    const eligible=ids.value.filter(id=>canOrderWorker(state.workers[id]))
    if (eligible.length!==ids.value.length || soldiers.value.length || fleet.value.length) select(eligible)
    if (!ensureCrew()) return say(ui.choose)
    escort.value = false
    panel.value = 'plans'
    say('')
  }
  function openHall(north = false) {
    northern.value = north
    select([])
    panel.value = 'hall'
  }
  function back() {
    if (setting.value) {
      setting.value = false
      return true
    }
    if (plan.value) {
      plan.value = undefined
      return true
    }
    if (panel.value === 'plans') {
      panel.value = 'crew'
      return true
    }
    if (panel.value !== 'none') {
      select([])
      return true
    }
    return false
  }
  function drawBox(start: Screen, end: Screen) {
    box.value = {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(start.x - end.x),
      height: Math.abs(start.y - end.y),
    }
  }
  function selectType(hit: Extract<Hit, { type: 'worker' | 'soldier' | 'ship' }>, shift = false, acrossMap = false) {
    const visible = (p: Screen | undefined) =>
      acrossMap || (p && p.x >= 0 && p.x < innerWidth && p.y >= 0 && p.y < innerHeight)
    const merge = (old: number[], group: number[]) => [...new Set([...(shift ? old : []), ...group])]
    if (hit.type === 'ship') {
      const source = state.realm.ships.find((v) => v.id === hit.id)
      const group = state.realm.ships.filter((v) => v.hp>0 && v.kind === source?.kind)
      selectFleet(merge(fleet.value, group.map((v) => v.id)), shift)
    } else if (hit.type === 'worker') {
      const group = state.workers.filter((v) => canOrderWorker(v) && visible(people.project(v.id, view.camera)))
      select(merge(ids.value, group.map((v) => v.id)), shift)
    } else {
      const source = w.army.find((a) => a.id === hit.id)
      if (!source) return
      const group = w.army.filter((a) => a.hp > 0 && a.kind === source.kind &&
        a.role === source.role && !!a.myth === !!source.myth && visible(project(a.position, soldierBody(a,home.art.units).h)))
      selectArmy(merge(soldiers.value, group.map((a) => a.id)), false, shift)
    }
  }
  function selectUnits(crew:number[],army:number[],boats:number[],add=false) {
    // Collect all three kinds before updating any panel. Selection helpers
    // normally clear other groups when switching to a new command bar.
    const next = {
      crew:combine(ids.value,crew,add),
      army:combine(soldiers.value,army,add),
      boats:combine(fleet.value,boats,add),
    }
    select(next.crew)
    fleet.value=next.boats
    soldiers.value=next.army
    if (next.army.length) panel.value='army'
    else if (!next.crew.length && next.boats.length) panel.value='fleet'
  }
  function releaseBox(shift: boolean) {
    const bounds = box.value
    box.value = undefined
    if (!bounds) return
    const scale=innerHeight/(2*view.camera.top)
    const army=w.army.filter(u=>{
      const body=soldierBody(u,home.art.units)
      return u.hp>0 && touches(bounds,project(u.position,body.h),scale,body)
    })
    const boats=state.realm.ships.filter(v=>
      v.hp>0 && touches(bounds,project(v,shipBody.h),scale,shipBody))
    const workers = state.workers.flatMap((v) => {
      const centre = canOrderWorker(v) && people.project(v.id, view.camera, workerBody.h)
      return centre ? [{ id: v.id, ...centre }] : []
    })
    selectUnits(workersInBox(bounds, workers, scale), army.map(u=>u.id), boats.map(v=>v.id), shift)
  }
  function order(cmd: Task, append = false) {
    if (!ids.value.length) return
    if (cmd.type !== 'go') escort.value = false
    orders.push({ ...cmd, ids: [...ids.value], append })
    panel.value = 'crew'
    plan.value = undefined
    say('')
  }
  function gather(resource: Resource, farm?: number, append = false) {
    if (!ensureCrew()) {
      say(ui.choose)
      return
    }
    order({ type: 'gather', resource, farm }, append)
  }
  function choose(kind: Plan) {
    if ((requires[kind] ?? 0) > state.court.era) return say(ui.error.age)
    const missing = shortage(state.stock, kind)
    if (missing) return say(deficit(missing, plans[kind].cost[missing] - state.stock[missing]))
    plan.value = kind
    say('')
  }
  function place(p: Point, append = false) {
    const kind = plan.value
    if (!kind) return
    const target = snapPlot(p, kind, state)
    const error = placement(state, target, kind)
    if (error) {
      say(ui.error[error])
      return
    }
    order({ type: 'place', kind, target }, append)
    harbourSound('tor')
    // Holding Shift lays a row of foundations. The crew builds them in order.
    if (append) {
      plan.value = kind
      panel.value = 'plans'
      chain = true
    }
  }
  let chain = false
  function releaseShift() {
    if (!chain) return
    chain = false
    if (plan.value) {
      plan.value = undefined
      panel.value = ids.value.length ? 'crew' : 'none'
    }
  }
  function upgrade() {
    const room = state.sites.find((v) => v.kind === 'library' && complete(v))
    if (room) click({ type: 'site', id: room.id }, false, false)
    else {
      openBuild()
      if (panel.value === 'plans') choose('library')
    }
  }
  function stand() {
    if (soldiers.value.length)
      orders.push({ type: 'realm', action: 'stand', index: 0, army: [...soldiers.value] })
  }
  function scout() {
    const error = scoutError(state)
    if (error === 'busy') return say(war.error.riding)
    if (error === 'limit') return say(ui.error.full)
    if (error) return say(deficit(error, ranks.scout.cost[error] - state.stock[error]))
    orders.push({ type: 'scout' })
    say('')
  }
  // Toggle the selected riders between orders and roaming the unknown.
  function locateScout(){
    const actor=contenders(state).find(p=>p.owner==='player'&&p.u.kind==='scout')
    if(!actor)return
    if(!actor.aboard)selectArmy([actor.u.id])
    else{
      const plane=w.army.find(v=>v.passengers?.includes(actor.u))
      const vessel=state.realm.ships.find(v=>v.army.includes(actor.u))
      if(plane)selectArmy([plane.id])
      if(vessel)selectFleet([vessel.id])
      say(format.aboard)
    }
    pan(actor.at)
  }
  function snatch(requested?:Owner){
    const game=state.contest
    if(!game)return
    const scout=w.army.find(u=>u.kind==='scout'&&soldiers.value.includes(u.id))
    if(!scout)return say(format.ride)
    const holding=carrying(state,scout.id)
    if(holding&&requested!==undefined&&requested!=='player')return say(format.held)
    const closest=()=>game.crowns.filter(c=>allegiance(state,c.owner)!=='player'&&
      (c.state.status==='home'||c.state.status==='dropped')&&crownView(state,c).live)
      .sort((a,b)=>sq(scout.position,crownView(state,a).at)-sq(scout.position,crownView(state,b).at))[0]
    const c=holding?game.crowns[0]:requested===undefined?closest():game.crowns.find(c=>c.owner===requested)
    if(!c||(!holding&&(c.state.status==='carried'||!crownView(state,c).live)))return say(format.fog)
    orders.push({type:'snatch',id:scout.id,owner:c.owner})
    tracking.value=false
    say(holding?format.back:format.grab)
  }
  function explore() {
    const riders = w.army.filter((u) => u.kind === 'scout' && selectedFighters.value.has(u.id))
    if (!riders.length) return false
    if(riders.some(u=>carrying(state,u.id))){say(format.held);return true}
    orders.push({ type: 'explore', ids: riders.map((u) => u.id) })
    say(riders.some((u) => !u.explore) ? war.exploring : '')
    return true
  }
  function train(site?: number) {
    const error = recruitError(state)
    if (error) return say(ui.error[error])
    const producers=siteGroup.value.length ? siteGroup.value : [site ?? (northern.value ? -1 : 0)]
    for (const id of producers)
      orders.push(id<=0 ? {type:'train',north:id===-1} : {type:'train',site:id})
    say('')
  }
  function cancel() {
    orders.push({ type: 'cancel', site: siteId.value })
    select([])
    say(ui.cancelled)
  }
  function resume(site: number, append = false) {
    if (!ensureCrew()) return say(ui.choose)
    order({ type: 'build', site }, append)
  }
  function click(target: Hit, right: boolean, shift: boolean) {
    if (target.type === 'ship') {
      if (right) return hasUnits.value ? board(target.id) : false
      const group = fleet.value
      selectFleet(
        !shift
          ? [target.id]
          : group.includes(target.id)
            ? group.filter((n) => n !== target.id)
            : [...group, target.id],
        shift,
      )
      say(shipLabel(target.id))
      return true
    }
    if (target.type === 'soldier') {
      if (right) return false
      const group = soldiers.value
      selectArmy(
        !shift
          ? [target.id]
          : group.includes(target.id)
            ? group.filter((n) => n !== target.id)
            : [...group, target.id],
        false, shift,
      )
      return true
    }
    if (target.type === 'enemy') {
      if (right && soldiers.value.length) {
        if(target.id===shadows.towerId&&w.enemyRuse.tower)march(w.enemyRuse.tower,shift)
        else command('assault', target.id, shift)
      } else if (!right) say(label(target) + '  ·  ' + war.tip)
      else return false
      return true
    }
    if (target.type === 'worker') {
      if (right) return false
      const group = ids.value
      select(
        !shift
          ? [target.id]
          : group.includes(target.id)
            ? group.filter((id) => id !== target.id)
            : [...group, target.id],
        shift,
      )
      return true
    }
    if (target.type === 'hall') {
      if (right) return false
      openHall(target.north)
    } else if (target.type === 'source') {
      if (!ids.value.length && right) return false
      if (!ensureCrew()) {
        say(ui.choose)
        return true
      }
      if (!state.nodes[target.node]!.amount) {
        say(label(target))
        return true
      }
      order({ type: 'gather', resource: target.resource, farm: 0, node: target.node }, shift)
    } else {
      const site = state.sites.find((v) => v.id === target.id)!
      if (right) {
        if (site.kind === 'tower' && complete(site) &&
            w.army.some((u) => selectedFighters.value.has(u.id) && u.kind === 'archer')) {
          orders.push({ type: 'realm', action: 'garrison', index: site.id, army: [...soldiers.value] })
          say(sea.garrisonHint)
          return true
        }
        if (!ids.value.length) return false
        if (!complete(site)) resume(site.id, shift)
        else if (site.loss) order({ type: 'mend', site: site.id }, shift)
        else if (industry[site.kind]) gather(industry[site.kind]!, site.id, shift)
        else return false
      } else {
        if (shift && panel.value === 'site' && complete(site) &&
            state.sites.some((v) => v.id === siteId.value && v.kind === site.kind && complete(v))) {
          const group = siteGroup.value.length ? siteGroup.value : [siteId.value]
          const next = group.includes(site.id) ? group.filter((id) => id !== site.id) : [...group, site.id]
          if (!next.length) select([])
          else {
            siteId.value = next[0]!
            siteGroup.value = next
          }
          return true
        }
        select([])
        siteId.value = site.id
        panel.value = 'site'
      }
    }
    return true
  }
  let previousWorkers = state.workers.slice()
  const announced = new Set(state.sites.filter(complete).map((v) => v.id))
  let lastStrike = 0,
    events = state.tick ? w.events.length : 0,
    refresh = -1
  function status() {
    if (state.tick < refresh && (w.homeHP || refresh === Infinity)) return
    refresh = w.homeHP ? state.tick + 3 : Infinity
    revision.value++
    saved.value = save() ?? saved.value
    if (siteGroup.value.length) {
      const live = siteGroup.value.filter(id=>id===0 || (id===-1 && state.captured) || state.sites.some(v=>v.id===id))
      if (live.length !== siteGroup.value.length) {
        siteGroup.value = live
        if (live.length && live[0]!<=0) {
          panel.value='hall'
          northern.value=live[0]===-1
        } else if (live.length) {
          siteId.value=live[0]!
          panel.value='site'
        }
      }
    }
    if ((state.aboard || !w.yrsa.hp) && queenSelected.value) select(ids.value)
    if (panel.value === 'site' && !state.sites.some((v) => v.id === siteId.value)) select([])
    if (ids.value.length) {
      const live = ids.value.filter((id) => canOrderWorker(state.workers[id]))
      if (live.length !== ids.value.length) {
        ids.value = live
        if (!live.length && panel.value === 'crew') panel.value = soldiers.value.length ? 'army' : fleet.value.length ? 'fleet' : 'none'
      }
    }
    if (soldiers.value.length) {
      const present = new Set(w.army.map((u) => u.id))
      const live = soldiers.value.filter((id) => present.has(id))
      if (live.length !== soldiers.value.length) selectArmy(live, tracking.value, true)
    }
    if (fleet.value.length) {
      const live = fleet.value.filter((id) => state.realm.ships.some((v) => v.id === id))
      if (live.length !== fleet.value.length) selectFleet(live, true)
    }
    if (w.contact && w.town.hall) {
      const recent = [...w.guards, ...w.army, w.hilda, w.yrsa].find(
        (u) => u.attack > lastStrike && state.tick - u.attack <= 3,
      )
      if (recent) {
        lastStrike = state.tick
        harbourSound(recent.kind === 'guard' ? 'clash' : 'rune')
      }
    }
    while (events < w.events.length) {
      const event = w.events[events++]!
      if(campaignBook&&['contact','queenBack','fallen','victory','defeat','outpost','retreat','raid'].includes(event))continue
      const talking = banter(event)
      const cue = event === 'queenFalls' ? 'crown' : event === 'victory' ? 'win' : event
      const line = !campaignBook && !talking && (cue === 'raid' || cue === 'crown' || cue === 'defeat' || cue === 'win') && speak(cue)
      const alert = state.contest && (event==='victory'||event==='defeat')?format.result[event]:event === 'raid' && w.wave?.objective ? text.operations[w.wave.objective.kind] : war.event[event]
      if (!talking || (event !== 'contact' && event !== 'queenBack')) say(alert + (line ? '\n' + line : ''))
      if (event === 'arrived' || event === 'victory' || event === 'contact')
        chime(event === 'victory' ? 3 : event === 'contact' ? 1 : 0)
    }
    if (!besieged && w.occupation > 0) banter('siege')
    besieged = w.occupation > 0
    for (const site of state.sites) {
      if (complete(site) && !announced.has(site.id)) {
        announced.add(site.id)
        if (w.defeatedAt >= 0 && state.tick - w.defeatedAt < 4) continue
        chime(1)
        say(worksLabel(state, site) + ' ' + ui.finished + '  ·  ' + worksComment(state, site))
      }
    }
    // A replacement hire takes a vacant slot, so the array length can stay the same.
    if (state.workers.some((worker, i) => previousWorkers[i] !== worker)) {
      previousWorkers = state.workers.slice()
      chime(0)
      say(ui.trained)
    }
  }
  function draw(t: number, p: Point | undefined) {
    const active = panel.value === 'site' ? state.sites.find((v) => v.id === siteId.value) : undefined
    const cursor = plan.value && p ? snapPlot(p, plan.value, state) : undefined
    const error = cursor && placement(state, cursor, plan.value)
    problem.value = error ? ui.error[error] : ''
    drawMeadow(state, t, active, plan.value, cursor, siteGroup.value)
    drawBattle(state, t, soldiers.value)
  }
  function markers() {
    const next: Pin[] = []
    for (const w of state.workers) {
      if (!idleWorker(w) || ids.value.includes(w.id)) continue
      const pt = people.project(w.id, view.camera, 1.58)
      if (pt) next.push({ ...pt, key: 'i' + w.id })
    }
    for (const v of [...targets(w.town), ...state.sites])
      if (v.loss)
        next.push({
          ...project(v, 3.8),
          key: 'hp' + v.x + ',' + v.z,
          progress: 1 - v.loss / durability(v),
          health: true,
          enemy: !state.sites.includes(v),
        })
    for (const site of state.sites) {
      if (complete(site)) continue
      const progress = site.progress / (plans[site.kind].seconds * cfg.tick)
      const active = state.workers.some((w) => w.job.type === 'build' && w.job.site === site.id)
      const queued = state.workers.some((w) =>
        w.pending.some((j) => j.type === 'build' && j.site === site.id),
      )
      next.push({
        ...project(site, 3.82),
        key: 's' + site.id,
        progress,
        label: active ? worksLabel(state, site) : queued ? ui.queued : ui.paused,
      })
    }
    for (const [i, p] of posts.entries()) {
      const fort = state.forts[i]!
      if (!fort.known) continue
      next.push({
        ...project(p, 6),
        key: 'p' + i,
        progress: claimed(state, i),
        label: fort.banner
          ? saga.bonus[i]
          : fort.rival
            ? saga.rival + ' ' + coast.names[i]
            : fort.progress
              ? coast.claim
              : coast.names[i],
      })
    }
    const fighters = [...w.army, ...w.guards, w.hilda, w.yrsa]
    for (const [i, u] of fighters.entries()) {
      const enemy = i >= w.army.length && u !== w.yrsa
      if (enemy && !opponentShown(state, u)) continue
      const health = u.hp / ranks[u.kind].hp
      if (
        !u.hp ||
        (health === 1 &&
          !selectedFighters.value.has(u.id) &&
          (!enemy || (u !== w.hilda && !soldiers.value.length)))
      )
        continue
      const p = project(u.position, flying(u.kind)?flight.height+1.55:u.kind === 'queen' ? 3.76 : 1.85)
      p.y -= u.kind === 'queen' ? 22 : 8
      if (p.x < 0 || p.x > innerWidth || p.y < 0 || p.y > innerHeight) continue
      next.push({
        ...p,
        key: 'u' + u.id,
        health: true,
        enemy,
        progress: health,
        label: u === w.hilda ? war.name : undefined,
      })
    }
    for (const v of state.realm.ships) {
      const max = campaignRules.ships[v.kind]!.hp
      if (v.hp >= max && !fleet.value.includes(v.id)) continue
      const p = project(v, 1.4)
      if (p.x < 0 || p.x > innerWidth || p.y < 0 || p.y > innerHeight) continue
      next.push({ ...p, key: 'ship' + v.id, health: true, progress: v.hp / max })
    }
    if (w.town.hall && w.town.hall < b.hallHP)
      next.push({
        ...project(b.keep, 5.62),
        key: 'keep',
        progress: w.town.hall / b.hallHP,
        label: war.keep,
        enemy: true,
      })
    if (w.homeHP < rules.homeHP)
      next.push({
        ...project(meadow.hall, seat.lift + 5.62),
        key: 'home',
        progress: w.homeHP / rules.homeHP,
        label: ui.hall,
      })
    const id = producer(),
      point = id === undefined ? undefined : state.rallies[id]
    if (point) next.push({ ...project(point, 1), key: 'rally', label: '⚑ ' + saga.flag, progress: 1 })
    if (state.contest || next.length || pins.value.length) pins.value = next
  }
  return {
    setting,
    setPoint,
    producer,
    pan,
    survey: undefined as import('./storySurvey').Survey | undefined,
    queue: (list:Order[])=>orders.push(...list),
    lesson: (action: import('./sim/haus').LessonOrder['action']) => orders.push({type:'lesson', action}),
    disband,
    issue: (d: import('./sim/disband').DisbandOrder | import('./sim/realm').Directive | Extract<import('./sim/settlement').Command, {type:'replant'}>) => orders.push(d),
    repair: (site: number) => {
      const crew = idle()
      if (!crew.length) return say(ui.empty)
      select(crew)
      order({ type: 'mend', site })
    },
    selectArmy,
    fleet,
    selectFleet,
    steer,
    board,
    shipLabel,
    council,
    tree,
    change,
    northern,
    district,
    zone,
    saved,
    demolish,
    soldiers,
    tracking,
    formation,
    rally,
    enlist,
    withdraw,
    camp,
    command,
    march,
    queenSelected,
    hasUnits,
    selectQueen,
    stopQueen,
    escort,
    party,
    state,
    ids,
    panel,
    studyNode,
    siteId,
    siteGroup,
    selectSites,
    plan,
    box,
    problem,
    pins,
    revision,
    hit,
    label,
    select,
    click,
    all,
    showIdle,
    openBuild,
    openHall,
    back,
    drawBox,
    selectType,
    selectUnits,
    releaseBox,
    order,
    gather,
    choose,
    place,
    releaseShift,
    scout,
    snatch,locateScout,
    explore,
    upgrade,
    stand,
    train,
    cancel,
    resume,
    draw,
    status,
    banter,
    markers,
    project,
  }
}
export type Desk = ReturnType<typeof commandDesk>
