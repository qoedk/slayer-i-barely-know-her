import { launchQuery } from './launchQuery'
import { upgradeSites } from './sim/advancement'
import {storyName} from './i18n/storyCast'
import { active, address, enterStory, openStory, saveStory, storyTick } from './storySave'
import {validContest} from './sim/crowns'
import { battleType, difficultySlugs, UnsupportedBattle, type BattleType } from './data/modes'
import { resources } from './data/settlement'
import { crops } from './data/settlement'
import { applyLevel } from './sim/court'
import { restoreProduction } from './sim/production'
import { ruse } from './sim/shinobi'
import { campaign, rules } from './data/expansion'
import { warlord } from './data/battle'
import { campaignRules } from './data/saga'
import { courtFor } from './i18n/registry'
import { factionSlug, otherFaction, house } from './data/dynasty'
import { dynastyState } from './sim/dynasty'
import { signal } from '@preact/signals'
import { settings } from './data/harbour'
import { start, type State } from './sim/harbour'
import { restore } from './profile'
import { realm, standard, type Setup } from './sim/realm'
import { mapSlugs } from './data/landscapes'
import { generate, length } from './sim/terrain'

export const aftermath = signal(false)
export const paused = signal(false),
  result = signal<'victory' | 'defeat' | 'draw' | ''>(''),
  clean = signal(false),
  storageError = signal(false)
export const unsupported = signal(false)
const prefix = 'ravenfjord.saga.2.'
// The first visit is strategic. A historical ticket or unlabelled URL is always raids.
const pref=prefix+'battle'
export function preferredBattle():BattleType {
  try {
    const saved=localStorage.getItem(pref)
    return saved===null?'strategic':battleType({battle:saved})
  } catch (e) {
    if (e instanceof UnsupportedBattle) unsupported.value=true
    return 'strategic'
  }
}
function accept(setup:{battle?:unknown,tutorial?:number}) {
  try {battleType(setup);return true} catch {unsupported.value=true;return false}
}
export function futureSave(raw:string|null){
  try {
    if(raw)battleType(JSON.parse(raw).state.realm.setup)
  } catch(e) {return e instanceof UnsupportedBattle}
  return false
}
export function futureSlot(id:number){
  try {return futureSave(localStorage.getItem(slotKey(id)))}catch{return false}
}
export const slotKey = (id:number) => prefix + id
export const onLocalSave = new Set<(id:number)=>void>()
export const resumeSlot = 4
export const defaultSetup = { ...standard, temper: warlord.defaultTemper }
let gameId = ''
let saveName = ''
let requestedSetup: Setup | undefined
export let previousGraphicsError = ''
let requestedSlot: number | undefined
let restored: State | undefined

// A launch ticket is consumed once. Only a matching checkpoint can reopen a
// game address. In particular, stored setup data never changes the root URL.
export function entry() {
  const url = new URL(location.href)
  const { params, short } = launchQuery(url.search)
  // Keep the address editable on a controller. Reload still requires the
  // exact matching checkpoint, just like the normal ?game= address.
  if (short && !params.has('game') && history.state?.short === short && typeof history.state.gameId === 'string') {
    params.delete('seed')
    params.set('game', history.state.gameId)
  }
  try {
    clean.value = localStorage.getItem(prefix + 'clean') === 'yes'
  } catch {
    storageError.value = true
  }
  const story=params.get('story')
  if(story==='byoc'||story==='takeover'){
    const session=enterStory(story,decode)
    if(!session){history.replaceState(null,'','?campaigns');return 'home'}
    requestedSetup=session.setup
    restored=session.state
    gameId=crypto.randomUUID()
    return 'play'
  }
  const side = factionSlug(params.get('faction'))
  const seed = params.get('seed') ?? ''
  const explicit = /^\d{1,6}$/.test(seed)
  const map = mapSlugs.indexOf(params.get('terrain') ?? '')
  const battle=params.get('battle')??undefined
  if(!accept({battle}))return 'home'
  if (side !== undefined || explicit || map >= 0 || battle!==undefined) {
    // Only a new custom game takes a difficulty from the URL. A reload
    // must retain the actual level stored in the save or launch ticket.
    const temper = difficultySlugs.findIndex((value) => value === params.get('difficulty'))
    requestedSetup = {
      ...defaultSetup,
      temper: temper < 0 ? defaultSetup.temper : temper,
      ...(battle===undefined?{}:{battle:battleType({battle})}),
      terrain: Math.max(0, map),
      faction: side,
      rival: factionSlug(params.get('rival')) ?? otherFaction(side),
      seed: explicit ? Number(seed) : rollSeed(),
    }
    gameId = crypto.randomUUID()
    if (short) history.replaceState({ short, gameId }, '', '?' + short)
    else {
      for (const key of ['seed', 'rival', 'terrain', 'faction', 'battle', 'difficulty']) params.delete(key)
      params.set('game', gameId)
      url.search = params.toString()
      history.replaceState(null, '', url)
    }
    return 'play'
  }
  gameId = params.get('game') ?? ''
  if (!gameId) return params.has('menu') ? 'home' : 'intro'
  if (short) history.replaceState({ short, gameId }, '', '?' + short)
  try {
    const key = prefix + 'launch.' + gameId
    const raw = sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    const ticket = raw ? (JSON.parse(raw) as { setup?: Setup; slot?: number; fallback?: string }) : undefined
    if (typeof ticket?.fallback === 'string') previousGraphicsError = ticket.fallback.slice(0, 500)
    if (ticket?.setup) {
      if(!accept(ticket.setup))return 'home'
      requestedSetup = ticket.setup
      return 'play'
    }
    if(futureSlot(ticket?.slot??resumeSlot))unsupported.value=true
    const saved = readSlot(ticket?.slot ?? resumeSlot)
    if (saved && (ticket?.slot !== undefined || saved.gameId === gameId)) {
      requestedSlot=ticket?.slot ?? resumeSlot
      restored = saved.state
      if(ticket?.slot && ticket.slot!==resumeSlot && restored.lesson?.saved) restored.lesson.resumed=true
      saveName = saved.name
      return 'play'
    }
  } catch {
    storageError.value = true
  }
  history.replaceState(null, '', '?menu')
  return 'home'
}

// A new document releases the first canvas, listeners and simulation together.
// Consume the reason with the ticket so a second failure cannot retry forever.
export function retryLegacy(fallback: string) {
  if (previousGraphicsError || (!requestedSetup && requestedSlot === undefined)) return false
  try {
    const id = crypto.randomUUID()
    // A skirmish ticket cannot restore a chapter's cast, order and checkpoint.
    if (active) {
      location.replace(address(active.run.story) + '&xbox&webgl1')
      return true
    }
    const ticket = { setup: requestedSetup, slot: requestedSlot, fallback }
    sessionStorage.setItem(prefix + 'launch.' + id, JSON.stringify(ticket))
    const { short } = launchQuery(location.search)
    const retry = short ? 'w1' + short.replace(/^(x1?|w1)/, '') : 'xbox'
    location.replace('?game=' + id + '&' + retry)
    return true
  } catch {
    storageError.value = true
    return false
  }
}

export function retryGame(started:boolean) {
  // A failed import consumes the first ticket before the simulation starts.
  // Issue a new ticket for exactly that setup or saved slot, never a new roll.
  if (active || started || !requestedSetup && requestedSlot===undefined) location.reload()
  else {
    const { short } = launchQuery(location.search)
    if (requestedSlot !== undefined) enterGame({ slot: requestedSlot }, short)
    else if (requestedSetup) enterGame({ setup: requestedSetup }, short)
  }
}

export function loadingSetup() {
  return restored?.realm.setup ?? requestedSetup
}

let launchHere: ((url:string)=>boolean) | undefined
export function onMenuLaunch(handler:(url:string)=>boolean) {
  launchHere = handler
}
function enterGame(ticket: { setup: Setup } | { slot: number }, retryCode = '') {
  try {
    const id = crypto.randomUUID()
    sessionStorage.setItem(prefix + 'launch.' + id, JSON.stringify(ticket))
    const { params: flags } = launchQuery(location.search)
    const options = retryCode || ['xbox', 'webgl1', 'safe'].filter(k => flags.has(k)).join('&')
    const url = '?game=' + id + (options ? '&' + options : '')
    if (!launchHere?.(url)) location.replace(url)
  } catch {
    storageError.value = true
  }
}
export function launch(setup?: Setup) {
  if (setup) {
    if(!accept(setup))return
    if(!setup.tutorial)try{localStorage.setItem(pref,battleType(setup))} catch {storageError.value=true}
    enterGame({setup})
  }
  else location.replace('?menu')
}
export const slots = [1, 2, 3, 0]
export function snapshot(s: State, name: string, gameId?: string) {
  const town=s.war.town
  // Keep the original harbour's wire format until a new order actually
  // needs storage. Decode reinstates defaults for absent queues and timers.
  const stored=s.realm.setup.waterfront!==undefined ? town : {
    ...town,
    levels:Object.keys(town.levels).length ? town.levels : undefined,
    parallel:town.parallel.length ? town.parallel : undefined,
    support:town.support.length ? town.support : undefined,
    supportAfter:town.supportAfter || undefined,
    reconsider:town.reconsider || undefined,
    siege:town.siege || undefined,
  }
  return JSON.stringify({
    name,
    gameId,
    time: Date.now(),
    homeMax: rules.homeHP,
    capitalHold: campaign.hold,
    homeLimit: rules.hallDamagePerSecond[s.hallLevel - 1],
    state: {
      ...s,
      chart: Array.from(s.chart),
      memory: Array.from(s.memory),
      notices: [],
      war: {
        ...s.war,
        largestRaid: s.realm.setup.waterfront === undefined && !s.war.largestRaid ? undefined : s.war.largestRaid,
        town: stored,
        events: [],
      },
    },
  })
}
export function decode(raw: string) {
  const data = JSON.parse(raw) as {
    name: string
    time: number
    gameId?: string
    homeMax?: number
    capitalHold?: number
    homeLimit?: number
    state: State
  }
  const s = data.state
  battleType(s.realm.setup)
  if (
    s.chart.length !== length ||
    s.memory.length !== length ||
    !s.war.town ||
    !s.court.profile ||
    !s.workers.length ||
    !Number.isSafeInteger(s.tick)
  )
    throw Error()
  // Preserve the fraction of health remaining when loading pre-fortification saves.
  const previous = data.homeMax ?? rules.legacyHomeHP
  if (previous !== rules.homeHP) s.war.homeHP = Math.ceil((s.war.homeHP * rules.homeHP) / previous)
  s.war.ruse ??= ruse()
  s.war.enemyRuse ??= ruse()
  // Retain the fraction spent in this second and the uninterrupted share
  // of each occupation. Round towards the defender, never grant a capture
  // or another free volley just because the player resumed an old match.
  const tier = s.hallLevel - 1
  const oldLimit = data.homeLimit ?? rules.previousHallDamage[tier]!
  const limit = rules.hallDamagePerSecond[tier]!
  s.war.hallDamage ??= 0
  // Old saves only counted musters. Estimate their previous Medium strength
  // from the original wave curve and keep any party already in the field.
  s.war.largestRaid ??= data.capitalHold === undefined && s.war.difficulty === 2 && s.war.waveCount
    ? Math.max(warlord.waveBase[2]! + (s.war.waveCount - 1) * warlord.waveGrowth[2]!,
        s.war.wave?.launched && s.war.wave.objective?.court === undefined ? s.war.wave.ids.length : 0)
    : 0
  if (oldLimit > 0 && limit && oldLimit !== limit)
    s.war.hallDamage = Math.min(limit, Math.ceil((s.war.hallDamage * limit) / oldLimit))
  function elapsed(ticks: number, oldSeconds: number) {
    if (!ticks || oldSeconds <= 0 || oldSeconds === campaign.hold) return ticks
    return Math.min(campaign.hold * settings.tick - 1, Math.floor((ticks * campaign.hold) / oldSeconds))
  }
  if (s.war.town.hall) s.war.occupation = elapsed(s.war.occupation, data.capitalHold ?? campaign.previousHold)
  for (const job of s.court.projects ?? []) {
    if (job.action === 'upgrade') job.level ??= (s.sites.find((v) => v.id === job.site)?.level ?? 1) + 1
    if (job.action === 'hall') job.level ??= (job.north ? s.northLevel : s.hallLevel) + 1
  }
  if (!s.court.levels) {
    s.court.levels = {}
    // Preserve the highest purchased tier from saves with individual upgrades.
    for (const v of s.sites) {
      if ((v.level ?? 1) > (s.court.levels[v.kind] ?? 1)) s.court.levels[v.kind] = v.level
    }
    for (const [kind, level] of Object.entries(s.court.levels))
      applyLevel(s, kind as keyof typeof s.court.levels, level)
    applyLevel(s, 'hall', Math.max(s.hallLevel, s.court.levels.hall ?? 1))
  }
  // Old Court studies had no workplace. Return their payment without changing completed studies.
  s.court.projects = (s.court.projects ?? []).filter((job) => {
    if (job.action !== 'research' || job.library !== undefined) return true
    for (const k of resources) s.stock[k] += job.paid[k]
    return false
  })
  const main=s.war.town
  main.perimeter ??= []
  main.reconsider ??= 0
  main.parallel ??= []
  main.support ??= []
  main.supportAfter ??= 0
  main.siege ??= 0
  if (!main.levels) {
    main.levels = {}
    const sites = [...main.sites, ...main.perimeter]
    for (const v of sites) if ((v.level ?? 1) > (main.levels[v.kind] ?? 1)) main.levels[v.kind] = v.level
    for (const v of sites) {
      const level = main.levels[v.kind]
      if (level && (v.level ?? 1) < level) upgradeSites(sites, v.kind, level)
    }
  }
  // Earlier games recorded the score for every court but kept the damage
  // deadline on the capital itself. Keep an unfinished local delay.
  if (s.war.razed) main.capitalRaid ??= main.rebuildAfter > 0 &&
    (main.quiet ?? 0) < campaignRules.frontier.capitalQuiet * settings.tick
  main.automatic??=false
  main.patrons??=[]
  main.favour??=0
  main.claims??=0
  main.kills??=0
  if(main.builderIndex===undefined&&'builder' in main){
    main.builderIndex=main.hands.length
    main.hands.push({...main.builder as typeof main.hands[number],wait:0})
    delete main.builder
  }
  if(main.founding?.funding){
    for(const k of resources)main.stock[k]+=main.founding.funding[k]
    delete main.founding.funding
  }
  s.war.town.surveyed ??= []
  s.war.town.discovered ??= []
  s.war.town.explored ??= []
  s.war.town.farmGrain ??= crops.yield
  s.war.town.replantAt ??= 0
  s.war.town.melee ??= 0
  s.war.town.archery ??= 0
  s.war.town.armour ??= 0
  s.war.town.skills ??= []
  s.war.town.shrines ??= []
  s.war.town.ready ??= [0,0,0]
  s.war.town.haste ??= 0
  s.war.town.shield ??= 0
  s.war.town.landingAfter ??= 0
  s.war.town.ships ??= []
  s.war.town.fishDelivered ??= 0
  s.war.town.fortified ??= false
  s.war.town.scoutReady ??= 0
  s.war.town.tech ??= []
  s.war.town.stone ??= 0
  s.rallies ??= {}
  s.realm ??= realm(standard)
  for (const town of s.realm.towns) {
    if (town.hp && !town.outpost)
      town.occupation = elapsed(town.occupation, data.capitalHold ?? campaignRules.frontier.holdSeconds)
    town.gold ??= 0
    town.stone ??= 0
    town.aether??=town.outpost?0:dynastyState().aether
    town.favour??=0
    if(town.outpost){
      for(const k of resources){main.stock[k]+=town.stock[k];town.stock[k]=0}
      main.gold+=town.gold
      main.stone+=town.stone
      town.gold=town.stone=0
    }
    town.discovered ??= []
    town.explored ??= []
  }
  s.realm.setup.starts ??= 0
  house(s.realm.setup.faction)
  house(s.realm.setup.rival)
  s.realm.recruits ??= []
  if (!s.plots) {
    s.plots = {}
    for (const node of s.nodes) if (node.kind === 'grain') node.amount = crops.yield
  }
  s.court.melee ??= 0
  s.court.archery ??= 0
  if(!validContest(s))throw Error()
  restoreProduction(s)
  s.realm.path ??= dynastyState()
  s.chart = Uint8Array.from(s.chart)
  s.memory = Uint8Array.from(s.memory)
  return data
}
export function readSlot(id: number) {
  try {
    const raw = localStorage.getItem(prefix + id)
    return raw ? decode(raw) : undefined
  } catch {
    return undefined
  }
}
export function writeSlot(s: State, id: number, name: string) {
  if(s.realm.setup.theatre)return false
  try {
    if(futureSlot(id)){unsupported.value=true;return false}
    const named=id>0 && id!==resumeSlot
    const saved=named && s.lesson ? {...s,lesson:{...s.lesson,saved:true}} : s
    localStorage.setItem(slotKey(id), snapshot(saved, name, gameId))
    if(named && s.lesson)s.lesson.saved=true
    if (id > 0 && id !== resumeSlot) saveName = name
    storageError.value = false
    if (slots.includes(id)) for (const listener of onLocalSave) queueMicrotask(() => listener(id))
    return true
  } catch {
    storageError.value = true
    return false
  }
}
export function loadSlot(id: number) {
  if(futureSlot(id))unsupported.value=true
  else if (readSlot(id)) enterGame({ slot: id })
  else storageError.value = true
}

export function checkpoint(s: State) {
  if(s.realm.setup.theatre)return active&&saveStory(s,snapshot)
  if (!result.value && !s.resolved) writeSlot(s, resumeSlot, saveName)
}

export const rollSeed = () => 1 + Math.floor(Math.random() * 999999)
export function newMatch() {
  const s = restored ?? start(requestedSetup ?? { ...defaultSetup, seed: rollSeed() })
  restored = undefined
  // Keep the persistent wardrobe and wallet, but restore the saved gameplay perk.
  generate(
    s.realm.setup.seed,
    s.realm.works.filter((a) => a.kind === 'bridge'),
    s.realm.matched ? s.realm.setup.mode : 0,
    !s.realm.matched,
    s.realm.setup.terrain,
    s.realm.setup.starts,
    s.realm.setup.port,
    s.realm.setup.waterfront === 1,
    s.realm.setup.theatre,
  )
  if (!s.court.profile.name) {
    const court = courtFor(s.realm.setup.faction)
    s.court.profile.name = court.queen.profileName
    s.court.profile.beard = court.queen.design.beard
    s.court.profile.wig = court.queen.design.wig
  }
  const style = s.court.profile.style
  if(active){
    openStory(s)
    const id=active.battle?.activeCourt??s.realm.setup.faction!
    const {design}=courtFor(id).queen
    Object.assign(s.court.profile,{name:storyName(id,active.run.story),beard:design.beard,wig:design.wig})
  }else restore(s.court.profile, s.realm.setup.faction)
  if (s.tick) s.court.profile.style = style
  if(active&&!active.world)saveStory(s,snapshot)
  return s
}
export function toggleClean() {
  clean.value = !clean.value
  try {
    localStorage.setItem(prefix + 'clean', clean.value ? 'yes' : 'no')
  } catch {
    storageError.value = true
  }
}
export function checkMatch(s: State) {
  if(s.realm.setup.theatre){if(storyTick(s,snapshot))paused.value=true
    return
  }
  if(s.contest){
    if(s.contest.result)result.value=s.contest.result.outcome
    else if(s.tick%(settings.tick*120)===0)writeSlot(s,0,'')
  }else if (!s.war.homeHP) result.value = 'defeat'
  else if (!s.war.town.hall && !s.verdict && s.realm.towns.every((t) => t.ally || !t.hp))
    result.value = 'victory'
  else if (s.tick % (settings.tick * 120) === 0) writeSlot(s, 0, '')
  if (result.value && readSlot(resumeSlot)?.gameId === gameId) {
    try {
      localStorage.removeItem(prefix + resumeSlot)
    } catch {
      storageError.value = true
    }
  }
}
