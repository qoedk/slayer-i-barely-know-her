import {storyText} from './i18n/stories'
import {StoryHud} from './stories'
import {storyName} from './i18n/storyCast'
import {active as storyBook, fieldCourt} from './storySave'
import { Recovery } from './recovery'
import { createRenderer, graphicsFailure, GraphicsUnavailable } from './render/backend'
import {Objectives,CrownMarkers} from './objectives'
import {cell} from './sim/terrain'
import {display,hint,instructions} from './bindings'
import { TechnologyTree } from './technology-tree'
import { Mother } from './haus'
import { Diagnostics, PerformanceOverlay } from './diagnosticPanel'
import {courtFor} from './i18n/registry'

import { targets } from './sim/rival'
import { Menu, Preferences } from './menu'
import { Table, table } from './realm'
import { speakers, voiceWarning } from './i18n/banter'
import { musicError, retryMusic, subtitle, voiceError } from './sound'
import { aftermath, paused, result } from './match'
import { saga } from './i18n/saga'
import { Court, Dress } from './court'
import { text, name } from './i18n/court'
import { battle, defences } from './data/battle'
import { warText as war } from './i18n/battle'
import { complete } from './sim/settlement'
import { rivalView, lowView } from './game'
import { coast } from './i18n/coast'
import { ui } from './i18n/strategy'
import { regional, away } from './game'
import { Orders, Supply, Markers } from './orders'
import { render } from 'preact'
import { signal } from '@preact/signals'
import { en } from './i18n/en'
import { campaign } from './data/expansion'
import { settings, ages } from './data/harbour'
import { tooltip, age, guide, inspect, hidden, ready, graphicsFault, zoom, speech, play } from './game'
import { Crest, Icon, type SymbolName } from './icons'
import { audible, startSound, toggleSound } from './sound'

let game: ReturnType<typeof play>
const full = signal(!!document.fullscreenElement)
document.onfullscreenchange = () => {
  full.value = !!document.fullscreenElement
}
async function toggleFullscreen() {
  const exiting = !!document.fullscreenElement
  try {
    if (exiting) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    full.value = !!document.fullscreenElement
    if (exiting === full.value) game.say(exiting ? en.exitFullFailed : en.fullFailed)
  }
}
function Tool({
  id,
  title,
  action,
  tip,
  disabled = false,
}: {
  id: SymbolName
  title: string
  action: () => void
  tip?:string
  disabled?: boolean
}) {
  return (
    <button class="tool" aria-label={title} title={tip??title} disabled={disabled} onClick={action}>
      <Icon id={id} />
    </button>
  )
}
function Help() {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onClose={() => (guide.value = false)}
      aria-label={en.guide}
    >
      <Tool id="close" title={en.close} action={() => (guide.value = false)} />
      <Crest id={2} />
      <h1>{en.guide}</h1>
      <Preferences guide />
      <Diagnostics />
    </dialog>
  )
}
function MapView() {
  const big = regional.value,
    d = game.desk
  void d.revision.value

  const score = d.state.forts.filter((f) => f.banner).length
  const surveyed = big
    ? Math.round((100 * d.state.chart.reduce((n, k) => n + Number(k > 0), 0)) / d.state.chart.length)
    : 0
  return (
    <div class={big ? 'atlas' : 'minimap'}>
      <section>
        {big && (
          <>
            <header>
              <div>
                <h1>{coast.title}</h1>
                <small>
                  {surveyed}% {coast.charted} · {score} / {d.state.forts.length} {coast.posts}
                </small>
              </div>
              <button class="back" onClick={() => game.home()}>
                {coast.home}
              </button>
              <Tool id="close" title={en.close} action={game.map} />
            </header>
          </>
        )}
        {!big && (
          <button
            class={'rival-toggle' + (rivalView.value || d.state.captured ? ' home' : '')}
            title={hint('rival',storyBook?storyText.objective:rivalView.value ? war.back : war.view)}
            onClick={game.visit}
          >
            <Crest id={2} />
            {storyBook?storyText.objective:rivalView.value ? war.home : war.town}
            {display('rival') && <kbd>{display('rival')}</kbd>}
          </button>
        )}
        <canvas
          id="chart"
          aria-label={big ? coast.title : coast.small}
          onContextMenu={game.chartInput}
          onAuxClick={game.chartInput}
          onPointerDown={game.chartInput}
        />
        {big && (
          <footer>
            <div>
              <strong>
                {d.soldiers.value.length
                  ? d.soldiers.value.length + ' ' + (d.soldiers.value.length===1 ? war.troop : war.troops)
                  : d.escort.value
                    ? coast.march
                    : d.ids.value.length
                      ? d.ids.value.length + ' ' + ui.workers
                      : d.queenSelected.value
                        ? name(d.state.court.profile.name)
                        : en.noSelection}
              </strong>
              <div>{instructions(d.hasUnits.value ? coast.guide : coast.look)}</div>
              <div>{storyBook?storyText.help:d.soldiers.value.length ? (d.state.captured ? war.secured : war.hint) : coast.hint}</div>
            </div>
            {!storyBook && d.soldiers.value.length && d.state.war.town.hall ? (
              <button
                class="back"
                onClick={(e) => {
                  game.map()
                  d.command('assault', undefined, e.shiftKey)
                }}
              >
                {war.attack}
              </button>
            ) : (
              <button class="back" aria-pressed={d.escort.value} onClick={d.party}>
                {d.escort.value ? coast.disband : coast.party}
              </button>
            )}
          </footer>
        )}
        {big && speech.value && <div class="map-note">{speech.value}</div>}
      </section>
    </div>
  )
}
function Report() {
  const d = game.desk
  void d.revision.value
  const w = d.state.war,
    t = w.town,
    site = t.sites.at(-1)
  const rival = courtFor(d.state.realm.setup.rival)
  const training = w.recruit ?? defences[w.reinforcements % defences.length]!
  const seenGuards=w.guards.filter(u=>!u.hidden&&(!d.state.contest||d.state.chart[cell(u.position)]===255))
  const activity = w.hildaReturn
    ? war.fallen + ' · ' + Math.ceil(w.hildaReturn / settings.tick) + 's'
    : seenGuards.some((u) => u.target) || w.hilda.target
      ? war.fighting
      : site && !complete(site)
        ? war.building + ' · ' + rival.buildings[site.kind]
        : t.training
          ? ui.training + ' · ' + rival.units[training]
          : w.aggressive
            ? text.aggressive
            : war.peaceful
  return (
    <div class="war-report">
      {t.hall ? (
        <>
          <strong>
            {rival.buildings.hall} {en.numbers[t.level - 1]} · {en.ages[t.era]}
          </strong>
          <div>
            {targets(t).length
              ? saga.remaining + ' · ' + targets(t).length
              : w.occupation
                ? saga.holding + ' · ' + Math.ceil(campaign.hold - w.occupation / settings.tick) + 's'
                : saga.siege}
          </div>
          <div>
            {seenGuards.length} {seenGuards.length === 1 ? war.defender : war.defenders} · {activity}
          </div>
        </>
      ) : (
        <strong>{war.secured}</strong>
      )}
    </div>
  )
}
function Summoning() {
  void game.desk.revision.value
  const w = game.desk.state.war
  if (!w.yrsaReturn) return null
  const total = battle.queenReturn * settings.tick
  return <div class="profile" style={{pointerEvents:'none'}}>
    <span class="name"><QueenStatus />
      <progress max={total} value={total - w.yrsaReturn} />
    </span>
  </div>
}
function QueenStatus() {
  void game.desk.revision.value
  const rest = game.desk.state.war.yrsaReturn
  const p = game.desk.state.court.profile
  return (
    <small>
      {game.desk.state.war.crown
        ? game.desk.state.war.crown.carrier
          ? saga.stolen
          : saga.missingCrown
        : rest
          ? war.recover + ' · ' + Math.ceil(rest / settings.tick) + 's'
          : text.persona[p.style] + ' · ' + text[p.pronouns]}
    </small>
  )
}
function Sovereign() {
  void game.desk.revision.value
  return <small>{game.desk.state.war.town.hall ? war.name : name(game.desk.state.court.profile.name)}</small>
}
function RoyalName() {
  void game.desk.revision.value
  return <>{game.desk.state.court.profile.name || courtFor(fieldCourt.value ?? game.desk.state.realm.setup.faction).queen.name}</>
}
function Hud() {
  if (aftermath.value)
    return (
      <div id="hud">
        <button class="court-key" onClick={() => (aftermath.value = false)}>
          {saga.results}
        </button>
      </div>
    )
  const current = age.value
  const studio = inspect.value
  const wardrobe = courtFor(fieldCourt.value ?? game.desk.state.realm.setup.faction)
  const mission=!storyBook&&!studio&&!regional.value&&!result.value&&!game.desk.state.lesson
  const high = !lowView.value
  const hover = tooltip.value
  return (
    <div id="hud" class={studio ? 'studio' : storyBook ? 'campaign-field' : ''}>
      {audible.value && musicError.value && !paused.value && !result.value && !hidden.value &&
        <div class="score-error" role="status">{en.musicFailed}
          <button onClick={retryMusic}>{en.retryMusic}</button>
        </div>}
      {voiceError.value && (
        <div class="voice-error" role="alert">
          {voiceWarning.message} · {voiceError.value}
          <button onClick={() => (voiceError.value = '')}>{voiceWarning.dismiss}</button>
        </div>
      )}
      {!hidden.value && (
        <>
          {!studio && (
            <>
              <Markers desk={game.desk} />
              {!regional.value && !result.value && <>
                <CrownMarkers d={game.desk} />

              </>}
              {game.desk.state.realm.setup.tutorial && <Mother
                d={game.desk}
                inactive={paused.value || !!result.value || guide.value || game.desk.council.value || table.value >= 0 || regional.value}
              />}
              <Supply desk={game.desk} />
              {game.desk.tree.value && !result.value && <TechnologyTree d={game.desk} />}
              <Table d={game.desk} />
              {!storyBook && rivalView.value && <Report />}
            </>
          )}
          {studio ? <Dress key={wardrobe.id} d={game.desk} court={wardrobe} /> : <Court d={game.desk} dress={() => game.portrait(true)} />}
          <div class="top-left">
            {studio ? (
              <button class="back" onClick={() => game.portrait(false)}>
                <Icon id="back" />
                {en.return}
              </button>
            ) : (
              <>
                <div class={rivalView.value ? 'standard frost' : 'standard'}>
                  <i>
                    <Crest id={4} banner={courtFor(fieldCourt.value??(rivalView.value ? game.desk.state.realm.setup.rival : game.desk.state.realm.setup.faction)).banner} />
                  </i>
                </div>
                <div class={away.value && !rivalView.value ? 'location regional-title' : 'location'}>
                  <h1>
                    {storyBook?storyText.regions[game.desk.state.realm.setup.theatre!]:rivalView.value
                      ? war.town
                      : away.value
                        ? coast.title
                        : en.location}
                  </h1>
                  {storyBook?<small>{storyName(fieldCourt.value??game.desk.state.realm.setup.faction!,storyBook.run.story)}</small>:rivalView.value ? <Sovereign /> : <small>{away.value ? coast.rivals : en.type}</small>}
                </div>
              </>
            )}
          </div>
          <div class="tools">
            <button
              class="tool pause-key"
              aria-label={saga.pause}
              title={hint('pause',saga.pause)}
              onClick={() => (paused.value = true)}
            >
              Ⅱ
            </button>
            <Tool
              id={audible.value ? 'sound' : 'mute'}
              title={audible.value ? en.mute : en.sound}
              action={toggleSound}
            />
            <Tool id="guide" title={en.guide} action={() => (guide.value = true)} />
            {document.fullscreenEnabled && (
              <Tool
                id="full"
                title={full.value ? en.exitFull : en.full}
                action={toggleFullscreen}
              />
            )}
          </div>
          {!studio && <Summoning />}
          {(studio || game.desk.queenSelected.value) && (
            <button
              class="profile"
              title={studio ? en.return : en.inspect}
              aria-label={studio ? en.return : en.inspect}
              onClick={() => game.portrait()}
            >
              <span class="medal">
                <span class={'portrait p' + current} />
                <span class="loupe">
                  <Icon id={studio ? 'back' : 'inspect'} />
                </span>
              </span>
              <span class="name">
                <RoyalName />
                <QueenStatus />
              </span>
            </button>
          )}
          {studio ? (
            <nav class="ages" aria-label={en.agesLabel}>
              <small>{text.preview} · {wardrobe.queen.outfits[current]}</small>
              {ages.map((i) => (
                <button
                  key={i}
                  title={en.numbers[i] + ' · ' + wardrobe.queen.outfits[i]}
                  aria-pressed={i === current}
                  onClick={() => game.outfit(i)}
                >
                  <Crest id={i} banner={wardrobe.banner} />
                  <span>{en.ages[i]}</span>
                </button>
              ))}
            </nav>
          ) : (
            <Orders desk={game.desk} />
          )}
          {studio ? (
            <div class="rotate">
              <Icon id="turn" />
              {en.turn}
            </div>
          ) : (
            <div class="camera">
              <Tool id="map" title={hint('map',coast.map)} action={() => game.map()} />
              <Tool
                id={high ? 'harbour' : 'map'}
                title={hint('view',high ? en.closeUp : en.strategy)}
                action={game.overview}
              />
              <Tool id="centre" title={en.centre} tip={hint('centre',en.centre)} action={() => game.centre()} />
              <div>
                <Tool
                  id="zoomOut"
                  title={en.zoomOut}
                  disabled={zoom.value >= settings.camera.wide}
                  action={() => game.lens(2)}
                />
                <Tool
                  id="zoomIn"
                  title={en.zoomIn}
                  disabled={zoom.value <= settings.camera.close}
                  action={() => game.lens(-2)}
                />
              </div>
            </div>
          )}
          {!studio && <MapView />}
          {hover && !studio && (
            <div
              class="hover"
              style={{
                left: 'clamp(min(192px, 50vw), ' + hover.x + 'px, max(50vw, 100vw - 192px))',
                top: Math.max(90, hover.y) + 'px',
              }}
            >
              {hover.name}
            </div>
          )}
          <div class={storyBook?'campaign-notices':mission?'briefings':'plain-notices'}>
          {mission&&<Objectives d={game.desk}/>}
          {!studio && subtitle.value && (
            <div class={'exchange' + (subtitle.value.rival ? ' rival' : '')} role="status">
              <span aria-hidden="true" />
              <div>
                <strong>{subtitle.value.rival ? speakers.rival : speakers.player} · {subtitle.value.name}</strong>
                {subtitle.value.text}
              </div>
            </div>
          )}
          {speech.value && (
            <div class="speech" role="status">
              {speech.value}
            </div>
          )}
          </div>
        </>
      )}
      <PerformanceOverlay />
      {guide.value && <Help />}
      {storyBook?<StoryHud d={game.desk} visible={!studio&&!regional.value&&!hidden.value&&!guide.value&&!game.desk.council.value&&!game.desk.tree.value&&table.value<0}/>: (paused.value || result.value) && <Menu s={game.desk.state} />}
    </div>
  )
}
type Loader = import('preact').ComponentChildren
function App({ loader }: { loader: Loader }) {
  return (
    <>
      <canvas id="harbour" aria-label={en.view} />
      {ready.value ? <Hud /> : !graphicsFault.value && loader}
      {graphicsFault.value && <Recovery problem={graphicsFault.value} started={ready.value}/>}
    </>
  )
}
export function startGame(root: Element, loader: Loader) {
  render(<App loader={loader} />, root)
  requestAnimationFrame(async () => {
    const canvas=document.querySelector<HTMLCanvasElement>('#harbour')!
    let creating = true
    try {
      const renderer=await createRenderer(canvas)
      creating = false
      game = play(canvas, renderer)
      startSound(courtFor(game.desk.state.realm.setup.faction).audio.music)
    } catch (err) {
      const failed = err instanceof GraphicsUnavailable || (creating && !!canvas.dataset.api)
      if (failed && graphicsFailure(canvas, err, true)) return
      graphicsFault.value = failed ? 'renderer' : 'load'
      console.error(err)
    }
  })
}
