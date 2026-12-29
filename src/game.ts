import { fieldBeat } from './storyPercussion'
import { royalLift } from './sim/storyCarpet'
import { captionFor, instruments as fieldHints } from './i18n/storyField'
import { storyField } from './render/storyField'
import { markers, objectiveView } from './data/storyScenery'
import { courtPalette } from './theme'
import {storyName} from './i18n/storyCast'
import {choreography} from './data/stories'
import {atPools,pickBridge} from './data/storyMaps'
import {active as campaignBook} from './storySave'
import {filterCommands,objectiveHeld,plan as chapterPlan,point as waypoint} from './sim/storyBattle'
import { secondary, secondaryInput, type ClickPoint } from './secondary'
import { actionKey } from './bindings'
import { controlText } from './i18n/keys'
import { onScreen } from './selection'
import { seat } from './sim/terrain'
import {courtFor} from './i18n/registry'
import { courtAside, courtVoice } from './sound'
import { medal } from './render/medal'
import { saga } from './i18n/saga'
import { aimOrder, aim, aimStart, lineWork, selectedWorks, tableRight, table } from './realm'
import { voxelLayer } from './render/voxels'
import { realms } from './render/realms'
import { burst, effects } from './render/effects'
import { campaignRules } from './data/saga'
import { speak } from './sound'
import { skirmishText } from './i18n/skirmish'
import { harbourReply, neighbourLabel } from './i18n/animals'
import { aftermath, paused, clean, result, checkpoint, checkMatch, newMatch } from './match'
import { name as royalName, text } from './i18n/court'
import { cameraInput, edgeScroll, speeds } from './cameraInput'
import { battle as b, inVillage } from './data/battle'
import { cartographer, chartPoint } from './render/chart'
import { region, caches, homeX, homeZ, homeTerritory, posts } from './data/realm'
import { coast } from './i18n/coast'
import { commandDesk } from './strategy'
import { ui, nameOf } from './i18n/strategy'
import type { Point } from './data/harbour'
import { chime, harbourSound } from './sound'
import * as T from 'three'
import { signal, effect } from '@preact/signals'
import { safeFrameInterval } from './data/graphics'
import { graphicsFailure, GraphicsUnavailable } from './render/backend'
import { stage } from './render/engine'
import { royal } from './render/royal'
import { wardrobeView, fittingPitch } from './data/wardrobe'
import { settings as cfg, ages, type Age } from './data/harbour'
import { landing, step, type Order } from './sim/harbour'
import { vec } from './render/craft'
import { day } from './data/life'
import { town, takings, type Neighbour } from './i18n/town'
import { en } from './i18n/en'
import { graphicsMode } from './graphics'
import * as monitor from './monitor'
import { recorder, insights } from './telemetry'

const { sin, cos, exp, abs, atan2 } = Math
const cam = cfg.camera
const clamp = T.MathUtils.clamp
export const tooltip = signal<{ name: string; x: number; y: number } | null>(null)
export const lowView = signal(false),
  rivalView = signal(false),
  regional = signal(false),
  away = signal(false)
export const age = signal<Age>(cfg.initialAge),
  inspect = signal(false),
  hidden = signal(false),
  guide = signal(false),
  zoom = signal<number>(cam.normal),
  speech = signal(''),
  ready = signal(false),
  graphicsFault = signal<'lost' | 'renderer' | 'load' | ''>('')
const period = 1 / cfg.tick
export function play(canvas: HTMLCanvasElement, renderer: T.WebGLRenderer) {
  const state = newMatch()
  const origin = vec(homeX(), 0, homeZ()).applyAxisAngle(vec(0, 1, 0), cam.angle)
  // Leave the western harvest clear of the War Table on narrow displays.
  const center = vec(...cam.start).add(origin)
  // Leave room above an uphill roof and below the outermost piers.
  center.z -= seat.lift * .76 + (seat.hall.x < 0 ? 1 + .68 * seat.lift : 0)
  if (seat.hall.x > 0 && !seat.lift) center.z += Math.max(0, seat.east[1] - 4) * .86
  center.x -= Math.max(0, 1.9 * cam.normal - innerWidth * cam.normal / innerHeight) / 2
  const harbour = vec(...cam.harbour).add(origin)
  const localMap = vec(...cam.map).add(origin)
  skirmishText(state.realm.setup)
  const court=courtFor(state.realm.setup.faction)
  const rival = courtFor(state.realm.setup.rival)
  const html=document.documentElement
  html.dataset.court=court.id
  for(const [key,value] of Object.entries(courtPalette(court.theme))) html.style.setProperty('--'+key,value)
  courtVoice(court,()=>state.court.profile.style,say,rival)
  const playlog = recorder(state, monitor.history, document.querySelector('#revision')?.textContent ?? undefined)
  window.addEventListener('pagehide', () => {
    if (!ready.peek()) return
    checkpoint(state)
    playlog.save()
  })
  if(campaignBook)document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||!ready.peek())return
    paused.value=true
    checkpoint(state)
  })
  const clearing = campaignBook?.battle?.scenario === 'byoc4'
    ? { at: waypoint(campaignBook.battle, 'riders'), ...markers.lock.towpath }
    : undefined
  const view = stage(renderer, court.art, rival.art, clearing)
  const drawStory = campaignBook?.battle ? storyField(view.world,state,campaignBook.run,campaignBook.battle) : undefined
  const drawRealms = realms(view.world, court.art, rival.art)
  let commanding=campaignBook?.battle?.activeCourt??state.realm.setup.faction
  let hero = royal(courtFor(commanding).queen.design)
  const cast=new Map([[commanding,hero]])
  if(campaignBook)courtVoice(courtFor(commanding),()=>state.court.profile.style,say,rival)
  const drawVoxels=voxelLayer(view.world,view.camera)
  const drawEffects = effects(view.world)
  view.world.add(hero.group, hero.marker)
  const orders: Order[] = []

  const old = { ...state.position },
    pos = { ...old }
  const target = center.clone(),
    focus = vec(0, 0, 0)
  const pointer = new T.Vector2(),
    ray = new T.Raycaster(),
    plane = new T.Plane(vec(0, 1, 0), -cfg.height)
  let accum = 0,
    last = 0,
    clock = 0,
    returning = !!state.war.yrsaReturn,
    reveal = -5,
    walk = 0,
    heading = 0.18,
    inRoom = false,
    turn = 0.18,
    zoomHeight: number = cam.normal
  let currentAge: Age = age.value,
    talkUntil = 0,
    follow = false,
    frameCount = 0
  const fieldInput = secondaryInput()
  window.addEventListener('pointerup', fieldInput.release, true)
  window.addEventListener('pointercancel', fieldInput.release, true)
  let drag:
    {
      x: number
      y: number
      tx: number
      tz: number
      rot: number
      id: number
      moved: boolean
      pan: boolean
      right: boolean
      menu: boolean
      shift: boolean
    }
    | undefined
  const desk = commandDesk(state, view, orders, say, (p, wide, height) => {
    follow = false
    target.set(p.x, 1.18, p.z).applyAxisAngle(vec(0, 1, 0), cam.angle)
    if (wide) strategyView()
    if (height) zoom.value = height
  })
  function strategyView() {
    lowView.value = false
    zoom.value = cam.normal
  }
  if(campaignBook)desk.pan(campaignBook.battle?.handoff??state.position,true,choreography.mapZoom)
  // Show the actual claimed plots in the projector. The paused loop has
  // already drawn the troops. Only the viewpoint and pennants change.
  if(campaignBook?.battle?.river || campaignBook?.battle?.postHouse)desk.survey={
    source:canvas,
    plot:key=>state.sites.find(v=>v.id===campaignBook?.battle?.works?.[key]),
    paint(p,height,time,closing){
      const at=vec(p.x,1.18,p.z).applyAxisAngle(vec(0,1,0),cam.angle)
      view.aim(at,height,cam.pitch)
      drawStory?.(clock,closing?time:undefined)
      view.draw(clock,false,hero.group.position,state,[])
    },
    restore(){
      if(graphicsFault.peek())return
      view.aim(focus,zoomHeight,pitch)
      drawStory?.(clock)
      view.draw(clock,false,hero.group.position,state,desk.ids.peek())
    },
  }
  function changeCommand(){
    const b=campaignBook?.battle
    if(!b||b.activeCourt===undefined||commanding===b.activeCourt)return
    commanding=b.activeCourt
    const actor=courtFor(commanding)
    hero.group.removeFromParent()
    hero.marker.removeFromParent()
    hero=cast.get(commanding)??royal(actor.queen.design)
    cast.set(commanding,hero)
    view.world.add(hero.group,hero.marker)
    Object.assign(state.court.profile,{name:storyName(commanding,'takeover'),beard:actor.queen.design.beard,wig:actor.queen.design.wig})
    courtVoice(actor,()=>state.court.profile.style,say,rival)
    Object.assign(old,state.position)
    lastLook=''
    desk.selectArmy(state.war.army.filter(u=>u.court===commanding).map(u=>u.id))
    desk.pan(state.position,true,choreography.mapZoom)
  }
  function storyMarkers(){
    if(!campaignBook?.battle)return
    const {battle:b,run}=campaignBook
    return chapterPlan(run,b.pending,b).stages[b.phase]?.targets.map((m,i)=>({
      p:waypoint(b,m),held:objectiveHeld(state,b,i),contested:!!b.contested?.[i],name:captionFor(b.scenario,m)
    }))
  }
  const paintMap = cartographer()
  function map() {
    if (inspect.value) portrait(false)
    hidden.value = false
    regional.value = !regional.value
    if (regional.value) {
      keys.clear()
      cursor = undefined
    }
  }
  function home() {
    regional.value = false
    overview(true)
  }
  function visit() {
    if (inspect.value) portrait(false)
    if(campaignBook?.battle){
      const current=campaignBook.battle
      const mark=chapterPlan(campaignBook.run,current.pending,current).stages[current.phase]?.targets[0]
      if(mark)desk.pan(objectiveView(mark,waypoint(current,mark)),true,choreography.mapZoom)
      return
    }
    if (rivalView.value) {
      home()
      return
    }
    regional.value = false
    follow = false
    desk.tracking.value = false
    target.set(b.camera.x, 1.18, b.camera.z).applyAxisAngle(vec(0, 1, 0), cam.angle)
    strategyView()
  }
  function travel(dest: Point, append = false) {
    follow = false
    if (desk.soldiers.value.length) {
      desk.march(dest, append)
      if (!desk.ids.value.length) return
    }
    if (desk.queenSelected.value) speak('move')
    const target = landing(dest, state.sites).target
    if (desk.queenSelected.value)
      orders.push({ type: 'move', target, append, escort: desk.escort.value ? [...desk.ids.value] : [] })
    if (desk.ids.value.length) desk.order({ type: 'go', target }, append)
  }
  // Closing the full chart can put the field under the pointer before the
  // browser sends contextmenu. Both surfaces must recognise the same press.
  function chartInput(e: MouseEvent) {
    if (!(e.currentTarget instanceof HTMLCanvasElement)) return
    if (e.type === 'pointerdown') {
      fieldInput.start()
      if (e.button !== 0 && e.button !== 2) return
      if (secondary(e) && e instanceof PointerEvent) fieldInput.hold(e)
    } else if (!fieldInput.fallback(e)) return
    if (paused.value || result.value || graphicsFault.value) return
    navigate(e.currentTarget, e.clientX, e.clientY, secondary(e) || e.shiftKey, e.shiftKey)
  }
  function navigate(chart: HTMLCanvasElement, x: number, y: number, right: boolean, append = false) {
    const p = chartPoint(chart, x, y)
    if(state.lesson && !right) state.lesson.map=true
    if (right) {
      if (desk.setPoint(p)) return
      if (desk.fleet.value.length) {
        desk.steer(p)
        regional.value = false
        if (!desk.hasUnits.value) return
      }
      if (!desk.hasUnits.value) return say(en.selectFirst)
      const fort = posts.find((q) => Math.abs(p.x - q.x) < region.rally && Math.abs(p.z - q.z) < region.rally)
      travel(fort ? { x: fort.x, z: fort.z + region.guard } : p, append)

    } else {
      follow = false
      desk.tracking.value = false
      target.set(p.x, 1.18, p.z).applyAxisAngle(vec(0, 1, 0), cam.angle)
      strategyView()
    }
    regional.value = false
  }
  let updateCamera = true
  const keys = new Set<string>()
  const replies = new Map<Neighbour, number>()
  let pitch: number = cam.pitch,
    cursor: { x: number; y: number } | undefined,
    edgeSince: number | undefined
  function overview(wide = lowView.value) {
    lowView.value = !wide
    follow = false
    desk.tracking.value = false
    if (wide) target.copy(center)
    else target.copy(harbour)
    zoom.value = wide ? cam.normal : cam.detail
    speech.value = ''
  }
  let saved: { focus: T.Vector3; height: number; low: boolean } | undefined
  function local() {
    if (inspect.value) portrait(false)
    follow = false
    desk.tracking.value = false
    if (saved && target.distanceToSquared(localMap) < 0.001 && zoom.value === cam.mapHeight) {
      target.copy(saved.focus)
      zoom.value = saved.height
      lowView.value = saved.low
      saved = undefined
    } else {
      saved = { focus: target.clone(), height: zoom.value, low: lowView.value }
      lowView.value = false
      target.copy(localMap)
      zoom.value = cam.mapHeight
    }
  }
  function meet(n: Neighbour) {
    view.life.greet(n)
    harbourSound(n)
    const words = town[n]
    let line: string
    if (n === 'float') {
      line = state.village.assisted ? words[2] : words[1]
      orders.push({ type: 'assist' })
    } else if (n === 'fish' || n === 'bread' || n === 'timber') line = takings(state.village, court.fish)
    else {
      const visits = replies.get(n) ?? 0
      replies.set(n, visits + 1)
      line = harbourReply(court.id, n, words, clean.value, visits)
    }
    say(line)
    talkUntil = clock + day.reply
  }
  function say(line: string) {
    talkUntil = clock + cfg.speechTime
    speech.value = line
  }
  const upAxis = vec(0, 1, 0), board = new T.Vector3(), queenFocus = new T.Vector3()
  function queenTarget() {
    return queenFocus.set(pos.x, 0, pos.z).applyAxisAngle(upAxis, cam.angle)
  }
  function centre() {
    if (inspect.value) portrait(false)
    desk.tracking.value = false
    const here = queenTarget()
    target.set(here.x, 1.37, here.z)
    follow = desk.queenSelected.value
  }
  function portrait(value = !inspect.value) {
    inspect.value = value
    if (value) {
      turn = 0.28
    }

    speech.value = ''
  }
  function outfit(a: Age) {
    chime(a)
    orders.push({ type: 'age', age: a })
    reveal = clock
    const actor = courtFor(commanding)
    const line = a === currentAge ? actor.moves[a]! : actor.debut[a]!
    courtAside(actor, line)
    say(actor.manuscript[line]!)
  }
  let queenPress = -Infinity
  function findQueen(focus=true,time=performance.now()) {
        if (!state.war.yrsa.hp) {endPress();return say(controlText.recovering)}
        if (state.aboard) {
          const travel=campaignBook?.battle
          const air=travel?.navy===state.aboard && royalLift(state,travel)
          if (air) {
            desk.selectArmy([air.id])
            desk.pan(air.position)
            return say(fieldHints.onCarpet)
          }
          const boat=state.realm.ships.find(v=>v.id===state.aboard)
          if (boat) {
            const again=desk.fleet.value.includes(boat.id) && time-queenPress<=cam.input.queenDoubleMs
            desk.selectFleet([boat.id])
            if (focus||again) desk.pan(boat)
            queenPress=again||focus ? -Infinity : time
          }
          return say(controlText.aboard)
        }
        const again=desk.queenSelected.value && time-queenPress<=cam.input.queenDoubleMs
        if (!again) desk.selectQueen()
        if (focus||again) centre()
        queenPress=again||focus?-Infinity:time
        return
  }
  function endPress(){ queenPress=-Infinity }
  window.addEventListener('pointerdown',endPress,true)
  let directUntil = 0
  const aspect = () => Math.max(1, (cam.input.minAspect * innerHeight) / innerWidth)
  function manualCamera() {
    endPress()
    follow = false
    desk.tracking.value = false
    directUntil = clock + cam.input.settle
  }
  function lens(delta: number) {
    if (inspect.value) {
      if (delta > 0) portrait(false)
      return
    }
    if(state.lesson) state.lesson.zoom=true
    zoom.value = clamp(zoom.value + delta, cam.close, cam.wide)
  }
  function ground(x: number, y: number) {
    pointer.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
    ray.setFromCamera(pointer, view.camera)
    const hit = ray.ray.intersectPlane(plane, vec(0, 0, 0))!
    hit.applyAxisAngle(vec(0, 1, 0), -cam.angle)
    if(state.realm.setup.theatre && !atPools(state.realm.setup.theatre) && !desk.fleet.value.length){
      const along=ray.ray.direction.clone().applyAxisAngle(vec(0,1,0),-cam.angle)
      const deck=pickBridge(hit,along)
      if(deck)return hit.addScaledVector(along,deck)
    }
    // Pick the highest tread under the pointer before falling back to the quay.
    const { stairs, lift, hall } = seat
    if (lift) {
      const along = ray.ray.direction.clone().applyAxisAngle(vec(0, 1, 0), -cam.angle)
      for (let i = stairs.count; i > 0; i--) {
        const rise = lift * i / stairs.count
        const z = hit.z + along.z * rise / along.y - homeZ()
        const tread = (stairs.foot - stairs.top) / stairs.count
        const front = stairs.foot - (i - 1) * tread
        if (z > front || z < (i === stairs.count ? stairs.door - .25 : front - tread)) continue
        if (Math.abs(hit.x + along.x * rise / along.y - homeX() - hall.x) <= 1.08)
          return hit.addScaledVector(along, rise / along.y)
      }
    }
    return hit
  }
  function overQueen(x: number, y: number) {
    if (!state.war.yrsa.hp || state.aboard) return false
    const head = desk.project(pos, currentAge === 3 ? 1.55 : 1.29)
    const h = innerHeight / zoomHeight
    return Math.abs(head.x - x) < h * (currentAge === 3 ? 1.34 : 0.74) && Math.abs(head.y - y) < h * 1.3
  }
  function location(event: ClickPoint, right: boolean) {
    const hit = ground(event.clientX, event.clientY)
    const over = overQueen(event.clientX, event.clientY)
    const who = view.life.pick(event.clientX, event.clientY, view.camera)
    const item = desk.hit(event.clientX, event.clientY, right)
    return { over, who, item, hit, ...landing(hit, state.sites) }
  }
  const cameraBlocked = () =>
    !!graphicsFault.value || !aftermath.value &&
    (paused.value || !!desk.disband.value || !!result.value || guide.value || regional.value || desk.council.value || !!desk.tree.value)
  let spaceHeld = false,
    spaceUsed = false
  canvas.onpointerdown = (e) => {
    if (cameraBlocked()) return
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return
    e.preventDefault()
    cursor = undefined
    edgeSince = undefined
    if (spaceHeld) spaceUsed = true
    fieldInput.start()
    canvas.setPointerCapture(e.pointerId)
    drag = {
      x: e.clientX,
      y: e.clientY,
      tx: target.x,
      tz: target.z,
      rot: turn,
      id: e.pointerId,
      moved: false,
      pan: aftermath.value || e.button !== 0 || e.ctrlKey || spaceHeld,
      right: secondary(e),
      menu: false,
      shift: e.shiftKey,
    }
  }
  function cancelDrag() {
    drag = undefined
    desk.box.value = undefined
    canvas.style.cursor = 'default'
  }
  function pressPoint(d: NonNullable<typeof drag>): ClickPoint {
    return { clientX: d.x, clientY: d.y, shiftKey: d.shift }
  }
  canvas.onpointercancel = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (drag.right) fieldInput.finish(pressPoint(drag), e)
    cancelDrag()
  }
  canvas.onlostpointercapture = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const start = pressPoint(drag)
    const confirmed = drag.menu && !drag.moved
    if (drag.moved || confirmed) fieldInput.finish(start, e)
    cancelDrag()
    if (confirmed) fieldClick(start, true)
  }
  canvas.onpointermove = movePointer
  function movePointer(e: PointerEvent) {
    if (aimOrder.value) {
      canvas.style.cursor = 'crosshair'
      cursor = { x: e.clientX, y: e.clientY }
      return
    }
    if (!drag) {
      cursor = { x: e.clientX, y: e.clientY }
      return
    }
    if (e.pointerId!==drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    const threshold = drag.right ? cam.input.secondaryDrag : cam.input.dragThreshold
    if (!drag.moved && dx * dx + dy * dy < threshold ** 2) return
    drag.moved = true
    canvas.style.cursor = 'grabbing'
    if (inspect.value) {
      turn = drag.rot + dx * 0.012
      return
    }
    if (!drag.pan && !desk.plan.value) {
      desk.drawBox(drag, { x: e.clientX, y: e.clientY })
      canvas.style.cursor = 'crosshair'
      return
    }
    manualCamera()
    if(state.lesson) state.lesson.pan=true
    target.x = clamp(drag.tx - (dx * zoomHeight * speeds.value.drag) / innerHeight, cam.panWest, cam.panEast)
    target.z = clamp(drag.tz - (dy * zoomHeight * speeds.value.drag) / innerHeight / sin(pitch), cam.panNorth, cam.panSouth)
  }
  // Some read-only HUD elements let pointer events pass through to the
  // canvas. Their visible bounds still need to stop edge scrolling.
  let edgePointer: {x:number; y:number} | undefined
  window.addEventListener('pointermove', e => {
    const x=e.clientX,y=e.clientY
    const near=x<cam.input.edgeSize || x>innerWidth-cam.input.edgeSize ||
      y<cam.input.verticalEdge || y>innerHeight-cam.input.verticalEdge
    const hud=near && [...document.querySelectorAll('#hud > :is(.camera,.desk,.minimap,.tools,.court-key,.war-table,.top-left,.realm-toggle,.supplies,.raid-clock,.profile,.haus),.objective,.library-list,.command-hint')].some(el=>{
      const r=el.getBoundingClientRect()
      return r.width && r.height && x>=r.left && x<=r.right && y>=r.top && y<=r.bottom
    })
    edgePointer = !near || hud || e.buttons || e.target!==canvas || !document.hasFocus() ? undefined : {x,y}
  })
  document.documentElement.addEventListener('pointerleave', () => { edgePointer = undefined })
  canvas.onpointerleave = () => {
    cursor = undefined
    edgeSince = undefined
  }
  function secondaryEvent(e: MouseEvent) {
    if (drag) {
      // Wait until release so a deliberate secondary drag can still pan.
      e.preventDefault()
      if (secondary(e) && !drag.moved) {
        drag.pan = drag.right = drag.menu = true
        drag.shift ||= e.shiftKey
      }
      return
    }
    if (fieldInput.fallback(e)) fieldClick(e, true)
  }
  canvas.oncontextmenu = secondaryEvent
  canvas.onauxclick = secondaryEvent
  function selectDefences(e:ClickPoint,multiple=false,acrossMap=false) {
    const works=state.realm.works.filter(v=>!v.rival && !v.service && (v.kind==='wall'||v.kind==='gate'))
    let section:typeof works[number]|undefined
    let best=innerHeight/zoomHeight
    for (const v of works) for (const h of v.arrows?[.8,1.6,2.4,3.2]:[.8,1.6,2.4]) {
      const p=desk.project(v,h)
      const distance=Math.hypot(p.x-e.clientX,p.y-e.clientY)
      if (distance<best) {
        best=distance
        section=v
      }
    }
    if (!section) return false
    const source=section
    const same=(v:typeof source)=>v.kind===source.kind && !!v.arrows===!!source.arrows
    const previous=selectedWorks.value
    desk.select([])
    if (multiple) {
      selectedWorks.value=[source,...works.filter(v=>v!==source && same(v) &&
        (acrossMap || onScreen(desk.project(v,v.arrows?2.4:1.6))))]
    } else if (e.shiftKey && table.value===5 && previous.every(same)) {
      selectedWorks.value=previous.includes(source)?previous.filter(v=>v!==source):[...previous,source]
    } else selectedWorks.value=[source]
    // Show the controls away from the first click so they cannot swallow the second.
    tableRight.value=e.clientX<440
    table.value=selectedWorks.value.length?5:-1
    return true
  }
  function clearDefences(){
    if (table.value===5 && selectedWorks.value.length) table.value=-1
    selectedWorks.value=[]
    tableRight.value=false
  }
  let dragged=false
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const right = drag.right || secondary(e)
    const press = pressPoint(drag)
    if (right) fieldInput.finish(press, e)
    if (aftermath.value || cameraBlocked()) return cancelDrag()
    if (aimOrder.value) {
      const order = aimOrder.value,
        end = ground(e.clientX, e.clientY)
      drag = undefined
      cursor = { x: e.clientX, y: e.clientY }
      if (e.button !== 0 || right) {
        aimOrder.value = undefined
        aimStart.value = undefined
        return
      }
      // Walls and roads: click the start, let go, move, then click the end.
      if (lineWork(order)) {
        const start = aimStart.value
        if (!start) {
          aimStart.value = { x: end.x, z: end.z }
          return
        }
        aim(desk, order, start, end)
        if (e.shiftKey) {
          aimOrder.value = order
          aimStart.value = { x: end.x, z: end.z }
        }
        return
      }
      aim(desk, order, end, end)
      return
    }
    // Trackpads can coalesce the last movement into the release event.
    if (drag.right) movePointer(e)
    if (!drag.pan && !inspect.value && !desk.plan.value &&
        (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= cam.input.dragThreshold)) {
      desk.drawBox(drag, { x: e.clientX, y: e.clientY })
      drag.moved = true
    }
    const { moved, pan } = drag
    drag = undefined
    canvas.style.cursor = 'grab'
    dragged = moved || right
    if (moved) {
      if (!pan && desk.box.value) {
        follow=false
        clearDefences()
        // The Shift key and the trackpad can release in either order.
        desk.releaseBox(press.shiftKey || e.shiftKey)
      }
      return
    }
    if (e.button === 1 || (pan && !right)) return
    // Keep the intended target even if the second finger lifts first.
    if (right) fieldClick({ ...press, shiftKey: press.shiftKey || e.shiftKey }, true)
    else if (e.button === 0) fieldClick(e, false)
  }
  function fieldClick(e: ClickPoint, right: boolean) {
    if (cameraBlocked() || aftermath.value) return
    if (right && aimOrder.value) {
      aimOrder.value = undefined
      aimStart.value = undefined
      return
    }
    if (inspect.value) {
      outfit(currentAge)
      return
    }
    const { over, who, item, hit, miss } = location(e, right)
    cursor = { x: e.clientX, y: e.clientY }
    if (right && desk.setting.value) {
      desk.setting.value = false
      return
    }
    if ((right || desk.setting.value) && desk.setPoint(hit, item?.type === 'source' ? item.node : undefined))
      return
    if (desk.plan.value) {
      if (right) desk.back()
      else desk.place(hit, e.shiftKey)
      return
    }
    // Ships take a right-click as a heading, a beach to land on or an enemy to attack.
    if (right && desk.fleet.value.length && item?.type !== 'ship') {
      desk.steer(hit, item)
      if (!desk.hasUnits.value) return
    }
    // Shift-click on another friendly unit still toggles group membership.
    const queuedClick =
      e.shiftKey && desk.hasUnits.value && !over && item?.type !== 'worker' && item?.type !== 'soldier' && item?.type !== 'ship'
    if (right || queuedClick) {
      if (!desk.hasUnits.value) return say(en.selectFirst)
      if (item?.type === 'enemy' && desk.soldiers.value.length) {
        desk.click(item, true, e.shiftKey)
        return
      }
      if (item?.type === 'ship' && desk.click(item, true, e.shiftKey)) return
      if (right && item?.type === 'site' && desk.soldiers.value.length && desk.click(item, true, e.shiftKey)) return
      if (desk.ids.value.length && item && desk.click(item, true, e.shiftKey)) return
      if (homeTerritory(hit) && miss > cfg.pickupRadius && !desk.soldiers.value.length && !item)
        return say(en.noPath)
      travel(hit, e.shiftKey)
      speech.value = ''
      return
    }
    if (!over && item?.type!=='soldier' && item?.type!=='worker' && item?.type!=='ship' && selectDefences(e)) return
    clearDefences()
    if (over) {
      follow = false
      desk.selectQueen()
      return
    }
    if (item?.type === 'soldier' || item?.type === 'enemy') {
      follow = false
      desk.click(item, false, e.shiftKey)
      return
    }
    if (item?.type === 'worker') {
      follow = false
      desk.click(item, false, e.shiftKey)
      const w = state.workers[item.id]!
      if (!e.shiftKey) {
        if (w.resident) meet(w.resident)
        else say(nameOf(w) + '  ·  ' + ui.personal[item.id % ui.personal.length])
      }
      return
    }
    if (who) {
      meet(who)
      return
    }
    if (item && desk.click(item, false, e.shiftKey)) return
    desk.select([])
  }
  canvas.ondblclick = (e) => {
    if (dragged || cameraBlocked() || aftermath.value || inspect.value || desk.plan.value || e.button!==0 || e.ctrlKey) return
    if (overQueen(e.clientX, e.clientY)) {
      portrait(true)
      return
    }
    const item = desk.hit(e.clientX, e.clientY)
    if (item?.type!=='soldier' && item?.type!=='worker' && item?.type!=='ship' && selectDefences(e,true)) return
    if (item?.type === 'hall') desk.selectSites(item.north?-1:0)
    if (item?.type === 'site') desk.selectSites(item.id)
    if (item?.type === 'worker' || item?.type === 'soldier' || item?.type === 'ship')
      desk.selectType(item, e.shiftKey)
  }
  canvas.onclick = (e) => {
    if (e.detail !== 3 || dragged || cameraBlocked() || aftermath.value || inspect.value || desk.plan.value || e.ctrlKey) return
    const item = desk.hit(e.clientX, e.clientY)
    if (item?.type!=='soldier' && item?.type!=='worker' && item?.type!=='ship' && selectDefences(e,true,true)) return
    if (item?.type === 'hall') desk.selectSites(item.north?-1:0,true)
    if (item?.type === 'site') desk.selectSites(item.id,true)
    if (item?.type === 'worker' || item?.type === 'soldier' || item?.type === 'ship')
      desk.selectType(item, e.shiftKey, true)
  }
  cameraInput(canvas, {
    placing: () => !!desk.plan.value || aimOrder.value?.action === 'build',
    blocked: () => cameraBlocked() || !!drag,
    inspecting: () => inspect.value,
    rotate: (delta) => {
      turn += delta
    },
    pan(dx, dy) {
      if (!dx && !dy) return
      manualCamera()
      if(state.lesson) state.lesson.pan=true
      const units = (zoom.value * aspect()) / innerHeight
      target.x += dx * units
      target.z += (dy * units) / sin(pitch)
    },
    scale(multiplier, anchor) {
      const before = zoom.value
      const next = clamp(before * multiplier, cam.close, cam.wide)
      if (before === next) return
      manualCamera()
      // The orthographic span is in world units. Apply the same easing to
      // span and centre so the ground beneath the pointer stays in place.
      const shift = ((before - next) * aspect()) / innerHeight
      target.x += (anchor.x - innerWidth / 2) * shift
      target.z += ((anchor.y - innerHeight / 2) * shift) / sin(pitch)
      if(state.lesson) state.lesson.zoom=true
      zoom.value = next
    },
  })
  window.onresize = () => {
    view.resize()
    updateCamera = true
    repaintStill()
  }
  window.onblur = () => {
    fieldInput.start()
    endPress()
    edgePointer = undefined
    keys.clear()
    desk.releaseShift()
    cursor = undefined
    edgeSince = undefined
    spaceHeld = false
    cancelDrag()
  }
  // A fresh worker can reuse a vacant slot. A saved group belongs to
  // the original worker, including across boarding and disembarkation.
  const groups = new Map<string, { army: number[]; crew: typeof state.workers; boats:number[] }>()
  window.onkeyup = (e) => {
    keys.delete(e.key.toLowerCase())
    if (e.key === ' ' && spaceHeld) {
      spaceHeld = false
      if (!spaceUsed && !cameraBlocked()) portrait()
    }
    if (e.key === 'Shift') desk.releaseShift()
  }
  window.onkeydown = (e) => {
    if (graphicsFault.value || e.defaultPrevented || e.isComposing || desk.tree.value || desk.disband.value) return
    const raw=e.key.toLowerCase()
    const k=actionKey(raw)
    if (k!=='q') endPress()
    const field=e.target instanceof HTMLElement &&
      (e.target.isContentEditable || e.target.matches('input,textarea,select'))
    if (field) {
      endPress()
      if (raw==='escape' && desk.council.value && e.target instanceof Element && e.target.closest('.council'))
        desk.council.value=false
      if ((raw==='escape'||raw==='enter') && e.target instanceof HTMLInputElement) e.target.blur()
      return
    }
    if (monitor.shortcut(e)) return
    if (!cameraBlocked() && !result.value && !inspect.value && !e.altKey && !e.repeat && /^[1-9]$/.test(e.key)) {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        groups.set(e.key, { army: [...desk.soldiers.value], crew: desk.ids.value.map(id => state.workers[id]!), boats:[...desk.fleet.value] })
      } else {
        const g = groups.get(e.key)
        if (g) desk.selectUnits(
          g.crew.filter(w => w && state.workers[w.id] === w && !w.aboard).map(w => w.id),
          g.army.filter(id=>state.war.army.some(u=>u.id===id && u.hp>0)),
          g.boats.filter(id=>state.realm.ships.some(v=>v.id===id && v.hp>0)),
        )
      }
      return
    }
    if (e.ctrlKey || e.altKey || e.metaKey) {endPress();return}
    if (k==='l' && !e.repeat && !paused.value && !result.value && !guide.value && !desk.council.value &&
        !inspect.value && !regional.value && !hidden.value) {
      keys.clear()
      const library=desk.panel.value==='site' && state.sites.find(v=>v.id===desk.siteId.value)?.kind==='library'
      desk.tree.value=library ? desk.studyNode.value : 'age-'+Math.min(state.court.era+1,3)
      return
    }
    if (result.value) {
      if (aftermath.value) {
        if (k === 'escape') aftermath.value = false
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          keys.add(k)
          e.preventDefault()
        }
        if (k === '+' || k === '=') lens(-2)
        if (k === '-') lens(2)
      }
      return
    }
    if (k === 'escape' && !paused.value && (table.value >= 0 || aimOrder.value)) {
      table.value = -1
      aimOrder.value = undefined
      aimStart.value = undefined
      return
    }
    if (paused.value) {
      if (k === 'p' && !e.repeat && document.querySelector('.gateway.root:not(:has(.confirm))')) paused.value = false
      return
    }
    if (k === 'p' && !e.repeat && !guide.value && !desk.council.value) {
      paused.value = true
      keys.clear()
      return
    }
    if (desk.council.value) {
      if (k === 'escape' || k === 'c') desk.council.value = false
      return
    }
    if (regional.value) {
      if (k === 'escape' || k === 'm') regional.value = false
      if (k === 'home' && !e.repeat) home()
      return
    }
    if (k === 'escape') {
      if (guide.value) guide.value = false
      else if (hidden.value) hidden.value = false
      else if (inspect.value) portrait(false)
      else if (!desk.back()) {
        // The same Escape must not also cancel the newly mounted modal dialog.
        e.preventDefault()
        keys.clear()
        paused.value = true
      }
    }
    if (guide.value) return
    const a = ages[Number(k) - 1]
    if (a !== undefined && inspect.value) outfit(a)
    if (k === 'c' && !e.repeat && !inspect.value) {
      keys.clear()
      desk.council.value = true
    }
    if (!e.repeat && !inspect.value && ['b','h','q','f','j','i','n','u','t'].includes(k)) {
      aimOrder.value=undefined
      aimStart.value=undefined
      clearDefences()
      table.value=-1
      desk.setting.value=false
      desk.releaseShift()
      follow=false
      desk.tracking.value=false
      if (k==='h'||k==='b') {
        hidden.value=false
        desk.openBuild()
        if (k==='h' && desk.panel.value==='plans') desk.choose('house')
        return
      }
      if (k==='i') return desk.showIdle()
      if (k==='j'||k==='n') {
        desk.openHall()
        if (k==='n') desk.train()
        return
      }
      if (k==='q'||k==='f') return findQueen(k==='f',e.timeStamp)
    }
    if (k === 'm' && !e.repeat) map()
    if (k === 'k' && !e.repeat) local()
    if (k === 'home' && !e.repeat) home()
    if (k === 'r' && !e.repeat) visit()
    if (k === 't' && !inspect.value && !e.repeat) desk.rally()
    if (k === 'g' && !inspect.value && !e.repeat) desk.stand()
    if (k === 'u' && !inspect.value && !e.repeat) desk.upgrade()
    if (k === 'e' && !inspect.value && !e.repeat) desk.explore()
    if (k==='x' && !inspect.value && !e.repeat) desk.snatch()
    if (k === 'v' && !inspect.value && !e.repeat) overview()
    if (
      !inspect.value &&
      ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)
    ) {
      keys.add(k)
      e.preventDefault()
    }
    if (k === 'y' && !e.repeat) hidden.value = !hidden.value
    if (k === ' ') {
      if (e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible')) return
      e.preventDefault()
      if (!e.repeat) {
        spaceHeld = true
        spaceUsed = !!drag
      }
    }
    if (k === '+' || k === '=') lens(-2)
    if (k === '-') lens(2)
    if (k === '?') guide.value = true
  }
  let seen = 0,
    lastLook = '',
    lastEra = state.court.era,
    lastMarkers = -1,
    lastHover = -1,
    lastMap = -2,
    lastMapExpanded = regional.value
  let chart: HTMLCanvasElement | null = null
  let lastCursor: typeof cursor
  function edgeAxis(position: number, length: number, size: number = cam.input.edgeSize) {
    if (position < size) return position / size - 1
    if (position > length - size)
      return 1 - (length - position) / size
    return 0
  }
  monitor.attach(view.renderer, state, () => ({
    cameraX: focus.x, cameraZ: focus.z, zoom: zoomHeight, portrait: inspect.peek(),
  }))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ready.peek()) {
      checkpoint(state)
      playlog.save()
    }
  })
  // The drawing buffer is cleared by setSize. Repaint it once on a paused
  // quality/viewport change without advancing the simulation or issuing input.
  let repaintId: number | undefined
  function repaintStill() {
    if (!ready.peek() || graphicsFault.peek() || repaintId!==undefined ||
        !(paused.peek() || (result.peek() && !aftermath.peek()))) return
    repaintId=requestAnimationFrame(()=>{
      repaintId=undefined
      if (graphicsFault.peek() || !(paused.peek() || (result.peek() && !aftermath.peek()))) return
      try {
        view.aim(focus,zoomHeight,inspect.peek() ? fittingPitch : pitch)
        view.draw(clock,inspect.peek(),hero.group.position,state,desk.ids.peek())
      } catch(error) {
        graphicsFailure(canvas, error, false)
        graphicsFault.value=renderer.getContext().isContextLost()?'lost':'renderer'
        checkpoint(state)
        console.error(error)
      }
    })
  }
  graphicsMode.subscribe(repaintStill)
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    graphicsFault.value='lost'
    cancelDrag()
    desk.releaseShift()
    spaceHeld=false
    keys.clear()
    if(ready.peek()) checkpoint(state)
    playlog.save()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    try {
      // Three reinstalls its state first. Rebuild the reflections and one
      // complete frame even if Options or the result screen owns the pause.
      view.resize()
      view.prepare()
      view.draw(clock,inspect.peek(),hero.group.position,state,desk.ids.peek())
      updateCamera=true
      last=performance.now()
      graphicsFault.value=''
    } catch (error) {
      graphicsFailure(canvas, error, false)
      graphicsFault.value='renderer'
      console.error(error)
    }
  })
  // A paused or finished match has no animation work. Reactive DOM
  // controls remain live. A single wakeup resumes with a fresh clock.
  let sleeping=false
  effect(()=>{
    const frozen=graphicsFault.value || paused.value || desk.disband.value || (!!result.value && !aftermath.value)
    if (!frozen && sleeping) {
      sleeping=false
      last=performance.now()
      requestAnimationFrame(frame)
    }
  })
  const maxDelta = 0.12
  function frame(now:number) {
    try {
      if ((graphicsMode.peek() === 'safe' || graphicsMode.peek() === 'xbox') && ready.peek() && now - last < safeFrameInterval - 1) {
        requestAnimationFrame(frame)
        return
      }
      animateFrame(now)
    } catch(error) {
      sleeping=true
      if (graphicsFailure(canvas, error, !ready.peek() && error instanceof GraphicsUnavailable)) return
      graphicsFault.value=renderer.getContext().isContextLost()?'lost':error instanceof GraphicsUnavailable?'renderer':'load'
      if(ready.peek()) checkpoint(state)
      console.error(error)
    }
  }
  function animateFrame(now: number) {
    const dt = Math.min(maxDelta, (now - last) * 0.001)
    last = now
    if (graphicsFault.value || paused.value || desk.disband.value || (result.value && !aftermath.value)) {
      monitor.suspend()
      keys.clear()
      if (drag) cancelDrag()
      cursor = undefined
      edgeSince = undefined
      sleeping=true
      edgePointer=undefined
      endPress()
      return
    }
    const measuring = !result.value && monitor.active()
    const started = measuring ? performance.now() : 0
    const initialTick = state.tick
    const playing = !result.value
    // The loader needs a rendered frame before it mounts the HUD. A restored
    // scene or decision must reach that frame without advancing its world.
    if (!result.value && (!campaignBook || (ready.peek() && campaignBook.battle?.mode === 'play')))
      accum += dt * campaignRules.speed[state.realm.setup.speed]!
    clock += dt
    while (accum >= period) {
      Object.assign(old, state.position)
      if(campaignBook?.battle)filterCommands(state,campaignBook.battle,orders)
      const before = orders.length ? playlog.balances() : undefined
      step(state, orders, playlog.trace)
      accum -= period
      checkMatch(state)
      if(campaignBook)changeCommand()
      const scene=campaignBook?.battle
      const beat=scene && fieldBeat(scene,state.tick)
      if(beat)harbourSound(beat)
      const shot=campaignBook?.battle?.pools?.last
      if(shot?.tick===state.tick)harbourSound(shot.hit==='timber'?'knock':'clash')
      playlog.observe(result.value, orders, before)
      orders.length = 0
      if(paused.peek()){accum=0;break}
      if (result.value) {
        accum = 0
        Object.assign(old, state.position)
        desk.select([])
        desk.plan.value = undefined
        desk.tracking.value = false
        desk.council.value = false
        desk.tree.value = ''
        regional.value = guide.value = inspect.value = false
        aimOrder.value = undefined
        aimStart.value = undefined
        table.value = -1
        follow = false
        spaceHeld = false
        break
      }
    }
    const simulationMs = measuring ? performance.now() - started : 0
    while (seen < state.notices.length) {
      const n = state.notices[seen++]!
      // The regional watch posts still pay tribute. Their tutorial would
      // give a competing capture order in the middle of a story objective.
      if (campaignBook && n.type === 'found') continue
      const chest = caches[n.index]!
      if (n.type === 'cache') say(coast.cache + '  ·  +' + chest.amount + ' ' + ui[chest.kind])
      else if (n.type === 'lost') say(saga.lost + ' ' + coast.names[n.index])
      else if (n.type === 'captured')
        say(
          state.forts.every((f) => f.banner)
            ? coast.won
            : coast.names[n.index] +
                '  ·  ' +
                saga.bonus[n.index] +
                '  ·  +' +
                region.tribute +
                ' ' +
                ui.timber,
        )
      else say(coast[n.type])
      if (n.type === 'cache' || n.type === 'captured') chime(2)
    }
    const dx = state.position.x - old.x,
      dz = state.position.z - old.z
    pos.x = old.x + (dx * accum) / period
    pos.z = old.z + (dz * accum) / period
    const wanted = inspect.value ? state.age : state.court.era
    const profile = state.court.profile
    const look = profile.gown + profile.wig + profile.beard
    if (lastEra !== state.court.era) {
      lastEra = state.court.era
      const line = !campaignBook && !desk.banter('age') && speak('age', state.court.era - 1)
      say(en.ages[lastEra] + ' · ' + text.chapters[lastEra] + (line ? '\n' + line : ''))
      chime(lastEra)
    }
    if (wanted !== currentAge || lastLook !== look) {
      currentAge = age.value = wanted
      const model = hero.outfit(currentAge, profile)
      html.style.setProperty('--medal', 'url(' + medal(view.renderer,model,currentAge,courtFor(commanding).theme.deep) + ')')
      lastLook = look
      reveal = clock
    }
    if (speech.value && clock > talkUntil) speech.value = ''
    const moving = !inspect.value && abs(dx) + abs(dz) > 1e-6
    const duel = state.war.yrsa.target
    const face = moving
      ? atan2(dx, dz) + cam.angle
      : duel
        ? atan2(duel.x - pos.x, duel.z - pos.z) + cam.angle
        : 0.18
    heading += atan2(sin(face - heading), cos(face - heading)) * (1 - exp(-dt * 10))
    walk += (Number(moving) - walk) * (1 - exp(-dt * 9))
    const factor = 1 - exp(-dt * (clock < directUntil ? cam.input.response : cam.input.transition))
    const display = inspect.value
    if (display !== inRoom) {
      inRoom = display
      if (display) view.room.add(hero.group)
      else view.world.add(hero.group)
      updateCamera = true
    }
    const aboard = campaignBook?.battle
    const passenger = !display && state.aboard && aboard?.navy === state.aboard ? royalLift(state, aboard) : undefined
    hero.draw(
      pos,
      clock,
      display || passenger ? 0 : walk,
      Math.min(
        clamp((clock - reveal) / cfg.revealTime, 0, 1),
        display ? 1 : (state.tick - state.war.yrsa.attack) / (cfg.tick * 0.73),
      ),
      display ? turn : heading,
      Number(display),
      !passenger && desk.queenSelected.value,
      state.path.at(-1),
      passenger,
    )
    let edgeX = 0,
      edgeZ = 0
    const canPan = !display && !cameraBlocked() && !drag
    if (canPan && edgeScroll.value && table.value < 0 && !aimOrder.value && !desk.plan.value && edgePointer) {
      edgeX = edgeAxis(edgePointer.x, innerWidth)
      edgeZ = edgeAxis(edgePointer.y, innerHeight, cam.input.verticalEdge)
    }
    if (edgeX || edgeZ) edgeSince ??= clock
    else edgeSince = undefined
    const edgeReady = edgeSince !== undefined && clock - edgeSince >= cam.input.edgeDelay
    if (canPan && (keys.size || edgeReady)) {
      desk.tracking.value = false
      const pan = dt * zoomHeight * cam.panSpeed
      const down = (key: string, arrow: string) => Number(keys.has(key) || keys.has(arrow))
      let moveX = down('d', 'arrowright') - down('a', 'arrowleft'),
        moveZ = down('s', 'arrowdown') - down('w', 'arrowup')
      if(state.lesson) state.lesson.pan=true
      if (edgeReady) {
        moveX += edgeX
        moveZ += edgeZ
        manualCamera()
      }
      const length = Math.max(1, Math.hypot(moveX, moveZ))
      follow = false
      target.x = clamp(
        target.x + (pan * moveX) / length,
        cam.panWest,
        cam.panEast,
      )
      target.z = clamp(
        target.z + (pan * moveZ) / length,
        cam.panNorth,
        cam.panSouth,
      )
    }
    if (desk.tracking.value && !drag?.moved) {
      follow = false
      const p = desk.formation()
      if (p) target.set(p.x, 1.29, p.z).applyAxisAngle(vec(0, 1, 0), cam.angle)
    }
    if (!desk.queenSelected.value) follow = false
    if (follow && !drag?.moved) {
      const point = queenTarget()
      target.set(point.x, 1.37, point.z)
    }
    board.copy(target).applyAxisAngle(upAxis, -cam.angle)
    board.x = clamp(board.x, region.west, region.east)
    board.z = clamp(board.z, region.north, region.south)
    rivalView.value = inVillage(board)
    away.value = !homeTerritory(board)
    target.copy(board.applyAxisAngle(upAxis, cam.angle))
    const studio = display && wardrobeView(courtFor(commanding).queen.design.regalia, currentAge, innerWidth, innerHeight)
    const goal = studio ? vec(studio.x, studio.y, 0) : target
    const height = studio ? studio.height : zoom.value * aspect()
    const desiredPitch = lowView.value ? cam.lowPitch : cam.pitch
    const cameraMoved =
      updateCamera ||
      abs(desiredPitch - pitch) > 0.00001 ||
      focus.distanceToSquared(goal) > 0.000001 ||
      abs(height - zoomHeight) > 0.0001
    if (cameraMoved) {
      focus.lerp(goal, updateCamera ? 1 : factor)
      zoomHeight += (height - zoomHeight) * (updateCamera ? 1 : factor)
      pitch += (desiredPitch - pitch) * (updateCamera ? 1 : factor)
      view.aim(focus, zoomHeight, display ? fittingPitch : pitch)
      updateCamera = false
    }
    if (returning && state.war.yrsa.hp) {
      reveal = clock
      burst('flash', pos.x, 1, pos.z, 8)
      burst('sparks', pos.x, 2, pos.z, 36, 1.4)
      if(!campaignBook)speak('return')
    }
    returning = !!state.war.yrsaReturn
    if (returning || state.aboard) hero.marker.visible = false
    hero.group.visible = display || ((!state.aboard || !!passenger) && !!state.war.yrsa.hp)
    desk.status()
    if (!display) desk.draw(clock, desk.plan.value && cursor ? ground(cursor.x, cursor.y) : undefined)
    const line = aimOrder.value
    if (!display) drawRealms(
      state,
      clock,
      desk.fleet.value,
      line?.kind && cursor
        ? {
            kind: line.kind,
            from: aimStart.value ?? ground(cursor.x, cursor.y),
            to: ground(cursor.x, cursor.y),
          }
        : undefined,
    )
    drawEffects(clock)
    if (!display)drawVoxels(state,clock)
    const drawStart = measuring ? performance.now() : 0
    if (!display) drawStory?.(clock)
    view.draw(clock, display, hero.group.position, state, desk.ids.value)
    const drawMs = measuring ? performance.now() - drawStart : 0
    if (!display && !hidden.value && !aftermath.value) {
      if (!regional.value && (cameraMoved || state.tick !== lastMarkers)) {
        lastMarkers = state.tick
        desk.markers()
      }
      if (state.tick - lastMap >= 2 || regional.value !== lastMapExpanded) {
        if (!chart?.isConnected) chart = document.querySelector<HTMLCanvasElement>('#chart')
        if (chart)
          paintMap(
            chart,
            state,
            [ground(0, 0), ground(innerWidth, 0), ground(innerWidth, innerHeight), ground(0, innerHeight)],
            regional.value,
            desk.ids.value,
            storyMarkers(),
          )
        lastMap = state.tick
        lastMapExpanded = regional.value
      }
    }
    if (state.tick !== lastHover || cursor !== lastCursor || cameraMoved) {
      lastHover = state.tick
      lastCursor = cursor
      let name: string | undefined
      if (cursor && (display || desk.plan.value || aimOrder.value)) {
        canvas.style.cursor = display ? 'grab' : 'crosshair'
      } else if (cursor && canPan && !hidden.value) {
        const what = desk.hit(cursor.x, cursor.y)
        const who = view.life.pick(cursor.x, cursor.y, view.camera)
        const queen = overQueen(cursor.x, cursor.y)
        const interactive =
          queen || what || who ||
          (desk.hasUnits.value && landing(ground(cursor.x, cursor.y), state.sites).miss < cfg.pickupRadius)
        canvas.style.cursor = interactive ? 'pointer' : 'default'
        if (queen)
          name = (desk.queenSelected.value ? '' : ui.select + ' ') + royalName(profile.name)
        else if (what?.type === 'worker') name = desk.label(what)
        else if (who) name = neighbourLabel(court.id, who, town[who][0], clean.value)
        else if (what) name = desk.label(what)
      }
      if (name && cursor) {
        if (tooltip.value?.name !== name || tooltip.value.x !== cursor.x || tooltip.value.y !== cursor.y)
          tooltip.value = { name, ...cursor }
      } else tooltip.value = null
    }
    if (measuring)
      monitor.record(now, state.tick, state.tick - initialTick, simulationMs, drawMs, performance.now() - started, maxDelta * 1000)
    if (playing && result.value) playlog.save()
    frameCount++
    if (!ready.value) {
      checkpoint(state)
      ready.value = true
      document.body.dataset.ready = 'true'
    }
    requestAnimationFrame(frame)
  }
  // Compile offscreen and initially hidden world materials before play.
  view.prepare()
  requestAnimationFrame(frame)
  const api = {
    desk,
    say,
    home,
    visit,
    chartInput,
    navigate,
    local,
    project: (p: Point, h?: number) => desk.project(p, h),
    worker: (id: number) => view.life.crew.project(id, view.camera),
    outfit,
    portrait,
    lens,
    centre:findQueen,
    overview: () => overview(),
    map,
    locate: (name: Neighbour) => view.life.project(name, view.camera),
    stats: () => ({
      supplies: { ...state.village },
      stock: { ...state.stock },
      selected: [...desk.ids.value],
      queenSelected: desk.queenSelected.value,
      army: state.war.army.map((u) => ({
        id: u.id,
        hp: u.hp,
        kind: u.kind,
        position: { ...u.position },
        action: u.action,
      })),
      soldiers: [...desk.soldiers.value],
      guards: state.war.guards.length,
      hall: state.war.town.hall,
      rival: rivalView.value,
      forts: state.forts.map((f) => f.banner),
      taken: [...state.taken],
      explored: state.chart.reduce((n, x) => n + Number(x > 0), 0),
      regional: regional.value,
      jobs: state.workers.map((w) => w.job.type),
      sites: state.sites.map((s) => ({ ...s })),
      queue: state.queue,
      tick: state.tick,
      pitch,
      camera: focus.toArray(),
      age: currentAge,
      frameCount,
      x: pos.x,
      z: pos.z,
      path: state.path.length,
      inspect: inspect.value,
      turn,
      zoom: zoomHeight,
      graphics: graphicsMode.value,
      ...view.renderer.info.memory,
      ...view.renderer.info.render,
    }),
  }
  Object.assign(window, {
    __game: api,
    __playlog: { log: playlog.log, insights: () => insights(playlog.log) },
  })
  return api
}
