import * as T from 'three'
import { courts } from '../src/i18n/registry'
import { gameTitle } from '../src/i18n/title'
import { settings } from '../src/data/harbour'
import { fitting } from '../src/data/wardrobe'
import { rivalQueen } from '../src/render/frostholm'
import { makeQueen } from '../src/render/queen'
import { makeQueen as original } from '@previous/render/queen'
import { medal } from '../src/render/medal'
import { medal as previousMedal } from '@previous/render/medal'

export const names = courts.map((c) => c.id)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
// Leave each stage at the same scale. The full span of the leopard and
// coin chains needs 384 pixels in the final column, plus room at each edge.
const labels = 238
const panels = [250, 250, 250, 420]
const panelX = (age) => labels + panels.slice(0, age).reduce((a, b) => a + b, 0)
const rowWidth = panelX(panels.length)
const rowHeight = 300
renderer.setSize(2 * Math.max(...panels), 2 * rowHeight)
const scene = new T.Scene()
const sun = new T.DirectionalLight(0xffe6c6, 2.45),
  rim = new T.DirectionalLight(0xffc674, 2.25)
sun.position.set(-5, 6, 9)
rim.position.set(6, 3, -6)
scene.add(sun, rim, new T.HemisphereLight(0xe4f6ff, 0xffcdb3, 1.74))
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
const cream = '#fff2d6',
  gold = '#dbb773',
  pine = '#0a242c'
const family = []
function card(w, h, background = pine) {
  const page = document.createElement('canvas')
  page.width = w
  page.height = h
  const p = page.getContext('2d')
  p.fillStyle = background
  p.fillRect(0, 0, w, h)
  return p
}
function label(p, t, x, y, size, colour = cream, bold = true, max = 500) {
  p.textAlign = 'center'
  p.font = (bold ? 'bold ' : '') + size + 'px ' + (size <= 15 ? 'Arial' : 'Georgia')
  p.fillStyle = colour
  p.fillText(t, x, y, max)
}
function draw(p, rig, x, y, w, h, scale, elev, rot, centre, background, grey = false) {
  const half = w / (2 * scale)
  camera.left = -half
  camera.right = half
  camera.top = h / (2 * scale)
  camera.bottom = -camera.top
  camera.updateProjectionMatrix()
  camera.position.set(0, centre + 30 * Math.sin(elev), 30 * Math.cos(elev))
  camera.lookAt(0, centre, 0)
  rig.root.rotation.y = rot
  renderer.setViewport(0, 0, w * 2, h * 2)
  renderer.render(scene, camera)
  p.save()
  if (grey) p.filter = 'grayscale(100%)'
  p.fillStyle = background
  p.fillRect(x, y, w, h)
  p.drawImage(renderer.domElement, 0, renderer.domElement.height - h * 2, w * 2, h * 2, x, y, w, h)
  p.restore()
}
// The gallery is for direct comparisons. Check the actual projected
// vertices, including moving fabric, instead of scaling individual figures.
function clearance(rig, w, h) {
  const point = new T.Vector3()
  let spare = Infinity
  rig.root.traverseVisible((mesh) => {
    if (!mesh.isMesh) return
    const count = mesh.geometry.getAttribute('position').count
    for (let i = 0; i < count; i++) {
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).project(camera)
      spare = Math.min(spare, (1 - Math.abs(point.x)) * w / 2, (1 - Math.abs(point.y)) * h / 2)
    }
  })
  return Math.floor(spare)
}
const encode = (p) => p.canvas.toDataURL('image/jpeg', 0.942)
const { pitch, angle, normal } = settings.camera
// The newest courts use a bright accent as their deep colour. Reserve
// it for the in-game medal and use their shadow behind gold labels.
const wash = (c) => ['fae', 'pelagia', 'axiom'].includes(c.id) ? c.theme.shade : c.theme.deep
const stages = ['HEARTH', 'BANNER', 'CROWN', 'LEGEND']
function clear(rig) {
  scene.remove(rig.root)
  rig.root.traverse((o) => {
    if (!o.isMesh) return
    o.geometry.dispose()
    for (const m of [o.material].flat()) m.dispose()
  })
}
export async function review(id) {
  const c = courts.find((c) => c.id === id)
  const d = c.queen.design
  const metrics = { id, name: c.queen.name, calls: [], triangles: [], bounds: [], margin: [] }
  const playing = card(8 * 172, 4 * 158, '#e3dbbe')
  const lineup = card(4 * 316, 2 * 296)
  const shape = card(4 * 250, 2 * 218)
  const rivals = card(4 * 316, 2 * 296)
  const medals = card(8 * 146, 2 * 146)
  const motion = card(6 * 180, 4 * 165)
  const inspection = card(4 * 262, 2 * 255)
  const unadorned = card(5 * 200, 202)
  const publicRow = card(rowWidth, rowHeight)
  const close = card(320, 312)
  const light = '#d2c49b',
    dark = '#25454b'
  for (const [version, model] of [original, makeQueen].entries())
    for (let age = 0; age < 4; age++) {
      for (const beard of [false, true]) {
        const rig = model(age, { ...d, beard })
        rig.animate(0.66, 0, 0, 1)
        scene.add(rig.root)
        const x = 2 * age + version
        const { height } = renderer.domElement
        if (height !== 600) throw Error('Viewport changed')
        if (!beard) {
          draw(playing, rig, x * 172, 0, 172, 158, 720 / normal, pitch, angle, 1.3, light)
          draw(playing, rig, x * 172, 158, 172, 158, 720 / normal, pitch, angle + Math.PI, 1.3, dark, true)
          draw(lineup, rig, age * 316, version * 296, 314, 294, 50, 0.17, -0.18, 2.03, dark)
          if (version) {
            metrics.calls.push(renderer.info.render.calls)
            metrics.triangles.push(renderer.info.render.triangles)
            const b = new T.Box3().setFromObject(rig.root, true)
            if (![...b.min.toArray(), ...b.max.toArray()].every(Number.isFinite))
              throw Error('Invalid bounds for ' + id)
            metrics.bounds.push([b.min.toArray(), b.max.toArray()])
            const left = panelX(age)
            const width = panels[age] - 2
            const mid = left + width / 2
            const ground = publicRow.createRadialGradient(mid, 134, 5, mid, 134, 170)
            ground.addColorStop(0, '#67757a')
            ground.addColorStop(1, wash(c))
            draw(publicRow, rig, left, 2, width, rowHeight - 4, 61, 0.16, -0.28, 1.91, ground)
            const margin = clearance(rig, width, rowHeight - 4)
            if (!Number.isFinite(margin) || margin < 5) throw Error('Tight gallery frame for ' + id + ' at ' + age)
            metrics.margin.push(margin)
          }
          if (age === 0 || age === 1) {
            const y = age * 218
            const special = version && (id === 'pelagia' || id === 'axiom')
            const head = special ? (id === 'pelagia' ? 2.19 : 1.94) : 2.18 * d.body[1]
            const detail = special ? (id === 'pelagia' ? 113 : 93) : 237
            draw(shape, rig, version * 500, y, 250, 218, detail, 0.03, -0.07, head, dark)
            draw(shape, rig, version * 500 + 250, y, 250, 218, detail, 0.04, -1.34, head, light, true)
            if (version && age === 1) {
              const backdrop = close.createRadialGradient(165, 119, 10, 165, 119, 210)
              backdrop.addColorStop(0, '#859290')
              backdrop.addColorStop(0.8, wash(c))
              backdrop.addColorStop(1, pine)
              draw(close, rig, 0, 0, 320, 258, special ? (id === 'pelagia' ? 129 : 114) : 245, 0.13, -0.25, head, backdrop)
              label(close, c.queen.name, 160, 287, 22, cream, true, 306)
              label(close, c.label.toUpperCase(), 160, 306, 12, gold, true, 300)
            }
          }
          rig.animate(1.7, 0.92, 0.78, 1)
          draw(playing, rig, x * 172, 316, 172, 158, 720 / normal, pitch, angle, 1.3, dark)
        } else {
          draw(playing, rig, x * 172, 474, 172, 158, 720 / normal, pitch, angle, 1.3, light, true)
        }
        rig.animate(0.66, 0, 0, 1)
        rig.root.rotation.y = 0
        const pic = new Image()
        pic.src = (version ? medal : previousMedal)(renderer, rig.root, age, c.theme.deep)
        await pic.decode()
        const mx = 146 * x,
          my = Number(beard) * 146
        medals.save()
        medals.beginPath()
        medals.arc(mx + 73, my + 73, 70, 0, Math.PI * 2)
        medals.clip()
        medals.drawImage(pic, mx + 3, my + 3, 140, 140)
        medals.restore()
        if (version && age === 3 && !beard) {
          for (let i = 0; i < 8; i++) {
            rig.animate((1.36 * i + 0.89) % 12, 0, 0, 1)
            draw(
              inspection,
              rig,
              (i % 4) * 262,
              Math.floor(i / 4) * 255,
              260,
              253,
              40,
              0.119,
              [0.28, 1.2, 2.8, 3.8, -1.7, -0.6, 0.38, 0.22][i],
              1.95,
              i < 4 ? light : dark,
            )
          }
          for (let i = 0; i < 24; i++) {
            const walking = i >= 12
            rig.animate((i % 12) * 0.88, walking ? 0.92 : 0, i === 15 ? 0.92 : 0, i < 2 ? i * 0.45 : 1)
            draw(
              motion,
              rig,
              (i % 6) * 180,
              Math.floor(i / 6) * 165,
              178,
              163,
              28,
              walking ? pitch : 0.3,
              walking ? angle + Math.PI : angle,
              1.9,
              walking ? light : dark,
            )
          }
        }
        clear(rig)
      }
    }
  for (let age = 0; age < 4; age++) {
    const rig = rivalQueen(age, c)
    rig.animate(0.66, 0, 0.1, 1)
    scene.add(rig.root)
    draw(rivals, rig, age * 316, 0, 314, 294, 50, 0.17, -0.18, 2.03, dark)
    draw(rivals, rig, age * 316, 296, 314, 294, 50, 0.26, Math.PI + 0.18, 2.03, light, true)
    clear(rig)
  }
  // A second test without her national headpiece, wig, beard or colours.
  // Mask out her headgear in the rig while keeping real body proportions.
  const neutral = makeQueen(0, { ...d, beard: false, wig: 'raven', head: 'plain' })
  const diadem = neutral.root.getObjectByName('diadem')
  if (diadem) diadem.visible = false
  scene.add(neutral.root)
  neutral.animate(0.65, 0, 0)
  for (const [i, yaw] of [0, -0.85, 1.53, 2.64, -1.53].entries())
    draw(unadorned, neutral, 200 * i, 0, 198, 202, 64, 0.12, yaw, 1.36, dark, true)
  clear(neutral)
  label(publicRow, c.label.toUpperCase(), labels / 2, 128, 14, gold, true, 216)
  label(publicRow, c.queen.name, labels / 2, 162, 23, cream, true, 218)
  family.push({ publicRow, close, playing, unadorned })
  const character = card(1376, 632 + 592 + 436 + 202)
  character.drawImage(playing.canvas, 0, 0)
  character.drawImage(lineup.canvas, 56, 632)
  character.drawImage(shape.canvas, 188, 1224)
  character.drawImage(unadorned.canvas, 188, 1660)
  const legend = card(1264, 592 + 660 + 510)
  legend.drawImage(rivals.canvas, 0, 0)
  legend.drawImage(motion.canvas, 92, 592)
  legend.drawImage(inspection.canvas, 108, 1252)
  return {
    images: {
      character: encode(character),
      legend: encode(legend),
      inspection: encode(inspection),
      playing: encode(playing),
      stages: encode(lineup),
      rivals: encode(rivals),
      face: encode(shape),
      portraits: encode(medals),
      motion: encode(motion),
    },
    metrics,
  }
}
export function finish() {
  const columns = Math.min(4, family.length)
  const sheet = card(rowWidth + 36, 104 + family.length * (rowHeight + 6))
  const faces = card(24 + columns * 326, 90 + 318 * Math.ceil(family.length / columns))
  const play = card(1376, family.length * 632)
  const neutral = card(1000, family.length * 202)
  label(sheet, gameTitle + '   ·   The four ages', sheet.canvas.width / 2, 43, 33)
  label(
    faces,
    gameTitle + '   ·   Queens of the courts',
    faces.canvas.width / 2,
    53,
    35,
    cream,
    true,
    faces.canvas.width - 20,
  )
  for (let i = 0; i < 4; i++) label(sheet, stages[i], 18 + panelX(i) + panels[i] / 2, 87, 14, gold)
  for (const [i, row] of family.entries()) {
    sheet.drawImage(row.publicRow.canvas, 18, 98 + i * (rowHeight + 6))
    faces.drawImage(row.close.canvas, 15 + 326 * (i % columns), 78 + 318 * Math.floor(i / columns))
    play.drawImage(row.playing.canvas, 0, i * 632)
    neutral.drawImage(row.unadorned.canvas, 0, i * 202)
  }
  renderer.dispose()
  renderer.forceContextLoss()
  return {
    gallery: encode(faces),
    appearances: encode(sheet),
    comparison: encode(play),
    neutral: encode(neutral),
  }
}

// An optional silent reel. Animate the same rigs as the match, including
// the independently hinged companion and a rear walk cycle.
export function film(id) {
  const c = courts.find((c) => c.id === id)
  const d = c.queen.design
  const p = card(1280, 720)
  const large = card(640, 690)
  const small = card(600, 214)
  renderer.setSize(1280, 1380)
  const [centre, span] = fitting(d.regalia, 3)
  const scale = Math.min(109, 640 / span)
  const floor = large.createRadialGradient(320, 358, 5, 320, 350, 432)
  floor.addColorStop(0, '#67757a')
  floor.addColorStop(0.7, wash(c))
  floor.addColorStop(1, pine)
  const smallGround = '#15333b'
  p.fillStyle = gold
  p.fillRect(22, 18, 1, 684)
  p.fillRect(659, 18, 1, 684)
  label(p, 'R A V E N F J O R D', 962, 73, 15, gold, true)
  label(p, c.queen.name, 962, 146, 46, cream, true, 565)
  label(p, c.label.toUpperCase(), 962, 184, 15, gold, true, 520)
  for (let n = 0; n < 3; n++) {
    const rig = makeQueen(n, { ...d, beard: false })
    scene.add(rig.root)
    rig.animate(id === 'fae' ? 0.55 : 0.82, 0, 0, 1)
    draw(small, rig, 200 * n, 0, 198, 214, 56, 0.12, -0.22, 1.56, smallGround)
    clear(rig)
    label(p, stages[n], 762 + 200 * n, 673, 14, gold)
  }
  p.drawImage(small.canvas, 662, 431)
  const walking = makeQueen(3, { ...d, beard: true })
  const legend = makeQueen(3, { ...d, beard: false })
  const close = makeQueen(1, { ...d, beard: false })
  const special = id === 'pelagia' || id === 'axiom'
  const aim = special ? (id === 'pelagia' ? 2.21 : 1.94) : 2.18 * d.body[1]
  function render(t) {
    const reveal = Math.min(1, t / settings.revealTime)
    const walk = 0.5 + 0.5 * Math.tanh(2.6 * (t - 5.5))
    scene.add(legend.root)
    legend.animate(t, walk, Math.sin(Math.PI * reveal), reveal)
    draw(large, legend, 0, 0, 636, 688, scale, 0.15, 0.21 * Math.sin(t * 0.87) - 0.07, centre + 0.22, floor)
    scene.remove(legend.root)
    p.drawImage(large.canvas, 23, 16)
    label(p, stages[3], 342, 678, 15, gold)
    scene.add(close.root)
    close.animate(t, 0, Math.sin(Math.PI * reveal), reveal)
    draw(
      p,
      close,
      662,
      209,
      298,
      210,
      special ? 105 : 204,
      0.12,
      0.35 * Math.cos(t * 0.82) - 0.18,
      aim,
      smallGround,
    )
    scene.remove(close.root)
    scene.add(walking.root)
    walking.animate(t, 0.94, 0.11, 1)
    draw(
      p,
      walking,
      962,
      209,
      298,
      210,
      39,
      pitch,
      Math.PI + angle + 0.39 * Math.sin(t * 1.1),
      1.6,
      '#cfbd94',
    )
    scene.remove(walking.root)
    return encode(p)
  }
  return {
    render,
    dispose() {
      for (const rig of [walking, legend, close]) clear(rig)
      renderer.setSize(2 * Math.max(...panels), 2 * rowHeight)
    },
  }
}
