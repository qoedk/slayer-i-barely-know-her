import { ACESFilmicToneMapping, PCFShadowMap, type WebGLRenderer } from 'three'
import { exposure, stills } from '../data/storyFilm'
import type { Run } from '../sim/stories'
import { Company } from './storyStage'
import { direction, type Shot } from './storyDirection'
import { createRenderer } from './backend'

export function project(renderer: WebGLRenderer, run: Run) {
  const cast = new Company(run, renderer)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  let aspect = 1
  return {
    cut(shot: Shot) {
      cast.reset()
      direction[shot](cast)
    },
    size(w: number, h: number, pixelRatio = 1) {
      if (!w || !h) return
      aspect = w / h
      renderer.setSize(Math.round(w * pixelRatio), Math.round(h * pixelRatio), false)
    },
    draw(time: number) {
      cast.frame(time, aspect)
      renderer.render(cast.room, cast.camera)
    },
    close() {
      cast.dispose()
      renderer.renderLists.dispose()
    },
  }
}
export async function cinema(canvas: HTMLCanvasElement, run: Run) {
  const renderer = await createRenderer(canvas)
  const film = project(renderer, run)
  const observer = new ResizeObserver(resize)
  let painted: ((time: number) => void) | undefined
  let then = 0,
    raf = 0,
    elapsed = 0,
    ready = false,
    playing = false,
    needsPaint = true
  function resize() {
    film.size(canvas.clientWidth, canvas.clientHeight, Math.min(window.devicePixelRatio, exposure.dpr))
    needsPaint = true
    if (ready && !playing) film.draw(elapsed)
  }
  function frame(now: number) {
    if (!playing) return
    const gap = now - then
    if ((needsPaint || gap >= 1000 / exposure.fps) && !document.hidden) {
      if (then) elapsed += Math.min(exposure.snap, gap * 0.001) * exposure.pace
      then = now
      film.draw(elapsed)
      painted?.(elapsed)
      needsPaint = false
    }
    raf = requestAnimationFrame(frame)
  }
  function pause() {
    playing = false
    then = 0
    cancelAnimationFrame(raf)
  }
  function play() {
    if (playing || !ready) return
    playing = true
    then = 0
    raf = requestAnimationFrame(frame)
  }
  observer.observe(canvas)
  return {
    show(shot: Shot, reduced: boolean, afterFrame?: (seconds: number) => void) {
      pause()
      painted = afterFrame
      ready = false
      resize()
      film.cut(shot)
      elapsed = reduced ? (stills[shot] ?? exposure.wait) : 0
      ready = true
      film.draw(elapsed)
      if (!reduced) play()
    },
    pause,
    play,
    close() {
      pause()
      observer.disconnect()
      film.close()
      renderer.dispose()
      // Cast changes and the archive can mount many canvases in one page.
      // Release a detached context without disturbing a reused canvas.
      queueMicrotask(() => {
        if (!canvas.isConnected) renderer.forceContextLoss()
      })
    },
  }
}
