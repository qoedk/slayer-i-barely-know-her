import { Vector3 } from 'three'
import { inscriptions as ink } from '../i18n/storyScript'
import { funeral as cue } from '../data/storyFilm'
import { detail, head, pier, reachFor, sides, splash, turn } from './storyBusiness'
import { funeralBarge } from './storyLocks'
import { enamel as p } from './storyProps'
import { type Company, ease, tween } from './storyStage'

// Follow the same two faces all the way off the boat, through the hat
// exchange and back to the stern. Keep the mourning clothes unchanged.
export function mourners(d: Company) {
  d.set('river', 10.553, 0, 1.742, 0, 0.243)
  const barge = d.single('funeral.' + d.run.rival, () => funeralBarge(d.run.rival))
  d.place(barge, 0, -1.471, 1.058, turn, 0.127)
  pier(d, -2.286, 2.795)
  pier(d, 2.286, 2.795)
  const folk = sides.map((side) => {
    const actor = d.folk(
      side < 0 ? 'weaver' : 'porter',
      0,
      0,
      0,
      (t) => (t > 1.16 && t < 2.863 ? 'wave' : 'walk'),
      1.224,
    )
    const slip = detail(
      d,
      'mourning.board',
      (g) => {
        for (let j = 0; j < 8; j++)
          g.box(
            [0, 0.339 - j * 0.095, -1.127 + j * 0.321],
            [0.863, 0.145, 0.354],
            j % 2 ? p.teak : p.bronze,
            [0.28, 0, 0],
          )
      },
      side * 1.911,
      0.481,
      1,
      0,
      0.616,
    )
    const tissue = detail(
      d,
      'mourning.cloth',
      (g) => {
        g.box([0, -0.114, 0], [0.213, 0.328, 0.044], p.chalk)
        g.box([0, -0.212, 0], [0.222, 0.026, 0.055], p.blue)
      },
      0,
    )
    const hand = d.performer(actor).rightHand
    const bob = (t: number) => 0.043 * Math.sin(1.97 * t)
    d.during((t) => {
      const down = ease(t, 0.047, 1.21) - ease(t, 2.827, 4.319)
      barge.position.y = 0.127 + bob(t)
      slip.position.y = 0.616 + bob(t) / 2
      actor.position.set(
        side * (1.911 - 0.763 * ease(down, 0.676, 1)),
        tween(1.077 + bob(t), 0.266, down),
        tween(-0.571, 1.748, down),
      )
      actor.rotation.y =
        -side *
        (0.446 * ease(down, 0.516, 1) + Math.PI * ease(t, 2.791, 3.271) - Math.PI * ease(t, 4.035, 4.502))
      actor.rotation.x = 0.167 * down * Math.abs(Math.sin(t * 5.85))
      actor.rotation.z = side * 0.096 * down * Math.sin(t * 4.238)
    })
    d.fit(() => hand.getWorldPosition(tissue.position))
    return actor
  })
  for (const [i, side] of sides.entries()) {
    const hat = detail(
      d,
      'mourning.hat.' + i,
      (g) => {
        const c = i ? p.ruby : p.plum
        g.rod([0, 0, 0], [0, 0.057, 0], i ? 0.522 : 0.391, c, i ? 0.519 : 0.387, 20)
        g.rod([0, 0.044, 0], [0, i ? 0.249 : 0.507, 0], 0.314, c, i ? 0.138 : 0.337, 18)
        g.rod([0, 0.075, 0], [0, 0.158, 0], 0.32, i ? p.light : p.rose, i ? 0.246 : 0.334, 16)
        if (i)
          for (const j of sides)
            g.ball([0.14 * j, 0.346, 0], [0.133, 0.256, 0.061], p.light, [0, 0, -j * 0.691])
      },
      0,
    )
    const start = new Vector3(),
      end = new Vector3()
    d.fit((t) => {
      const arc = ease(t, cue.lift, cue.lift + cue.exchange)
      const wave = 4 * arc * (1 - arc)
      const pin = (j: number, pos: Vector3) => folk[j]!.localToWorld(pos.set(0, j ? 1.283 : 1.177, 0))
      hat.position.lerpVectors(pin(i, start), pin(1 - i, end), arc)
      hat.position.y += wave * (1.179 + 0.614 * side)
      hat.position.z += wave * side * 0.464
      hat.rotation.set(0, Math.PI * arc, side * (0.084 + wave * 0.521))
    })
  }
}

// The coffin is clear before the jump. Turn about the shoulders on
// entry, then keep the swimmer's face above the moving waterline.
export function dive(d: Company) {
  d.set('river', 10.745, 0, 1.426, 0, 0.233)
  d.ship('rival', -3.011, -3.484, 0, 0.641, false, true)
  pier(d, -4.455, 0)
  const box = d.prop('coffin', -0.573, 0.417, 1.12, 1.252, 0.036)
  const q = d.queen('rival', -2.606, 0.917, 1.19, 'surrender', 2, 0.861, 0.266)
  const { x, z } = cue.wet
  d.during((t) => {
    const drift = ease(t, 0, 3.605)
    box.position.set(tween(-0.786, 3.033, drift), 0.046 + 0.064 * Math.sin(3.017 * t), -0.093 - 0.553 * drift)
    box.rotation.set(0.048 * Math.sin(t * 3.166), 1.4 - drift * 0.706, 0.093 * Math.sin(2.589 * t))
    const leap = Math.min(1, Math.max(0, (t - cue.jump) / (cue.splash - cue.jump)))
    const bow = ease(t, 0.143, cue.jump) - ease(t, cue.jump, cue.jump + 0.271)
    const up = ease(t, cue.splash, cue.rise)
    const strokes = ease(t, cue.rise, 4.387)
    const tilt = 0.256 * bow + 1.831 * ease(leap, 0, 1) - 1.483 * up
    q.root.rotation.set(0, 0, -tilt)
    q.root.rotateY(1.24 - 0.701 * up + 0.429 * strokes)
    q.root.position.set(0, 0, 0)
    const face = head(q)
    const y = 0.266 + leap * (3.027 - 2.384 * leap) - 0.098 * bow
    const entry = ease(leap, 0.821, 1)
    const swimY = -0.198 + up * (0.846 + 0.096 * Math.sin(4.829 * t))
    q.root.position.set(
      tween(-2.635, x, leap) - face.x * leap + strokes * 0.411,
      tween(y, swimY - face.y, entry),
      z - 0.26 * strokes,
    )
    q.pose.expression(0.954 * up, 0.949 * up, -0.87 * up)
    const follow = ease(t, 0.872, 2.926)
    d.look(tween(10.745, 7.836, follow), 1.691 * follow, 1.598 - 0.889 * follow, 0.264, 0.281)
  })
  splash(d, x + 0.026, z + 0.319, cue.splash - 0.084, 25)
}

export function unpack(d: Company) {
  d.set('deck', 7.834, 0, 1.643, 0, 0.154)
  d.prop('coffin', 0, -0.73, 2.218, turn, 0.333)
  for (const [i, x] of [-1.992, 0, 1.992].entries())
    for (const side of sides) {
      const plate = d.print(side < 0 ? 'blank' : 'rivalPlate', 0, 0, 1.091)
      const start = 0.11 + 0.223 * Math.abs(x)
      d.during((t) => {
        const out = ease(t, start, start + 1.481)
        const part = ease(t, start + 1.01, start + 2.238)
        const rise = 4 * out * (1 - out)
        const middle = x * tween(0.451, 1, out)
        const show = ease(t, start + 2.036, start + 3.095)
        plate.position.set(
          middle + side * tween(0.159, 0.133, part),
          tween(0.654, 0.988, out) + side * part * 0.733 + 0.764 * rise,
          tween(-0.54 - i * 0.214, 0.756, out),
        )
        plate.rotation.y = -side * (turn * (1 - show) + 0.089 * show)
        plate.visible = out > 0.109
      })
    }
}

// Start at the porter's coat. As the glaze gives way, keep the plate in
// the rival's hand even if the sleeve and glove are an unusual shape.
export function peel(d: Company) {
  d.set('deck', 8.832, 0, 1.563, 0, 0.079)
  const rival = d.queen('rival', -1.383, -0.154, 0.693, 'inspect', 2, 0.914)
  const porter = d.folk('porter', 0.842, 0, Math.PI, 'idle', 1.928)
  const plate = d.print('rivalPlate', 0.71, 0.571, 0.749)
  const wrist = new Vector3()
  const extend = reachFor(rival, 1)
  d.during((t) => {
    const lean = ease(t, 0.122, 1.243) - ease(t, 1.67, 2.371)
    const free = ease(t, 1.478, 1.945)
    const up = ease(t, 1.516, 2.862)
    porter.position.x = 0.832 - 0.177 * lean + free * 0.449
    porter.rotation.x = -0.124 * (1 - free)
    rival.root.position.x = -1.477 + 0.652 * lean
    rival.pose.head.rotation.x += 0.162 * (1 - up)
    rival.pose.expression(0.81 * free, 1.12 * free, -0.793 * free)
    extend(wrist.set(tween(0.283, -0.328, up), tween(1.047, 1.756, up), 0.884), ease(t, 0.14, 1.062))
    const hand = d.hand(rival, 1, wrist)
    plate.position.set(
      tween(porter.position.x - 0.163, hand.x + 0.281, free),
      tween(0.548, hand.y - 0.372, free),
      tween(0.536, hand.z + 0.099, free),
    )
    plate.rotation.y = -0.17 + Math.sin(free * Math.PI) * 0.748
    plate.rotation.z = -0.082 + Math.sin(free * Math.PI) * 0.286
    d.look(8.992 - 0.593 * up, -0.111 - up * 0.197, 1.566 + 0.053 * up, 0, 0.075)
  })
}

export function evidence(d: Company) {
  d.set('deck', 7.673, 0, 1.362, 0, 0.351)
  d.prop('coffin', 0, -0.413, 2.633, turn, 0.09)
  const panel = detail(
    d,
    'false.floor',
    (g) => {
      g.box([0, 0, 0], [4.63, 0.192, 1.889], p.teak)
      for (const i of sides) g.box([1.745 * i, 0.041, 0], [0.137, 0.166, 1.948], p.gold)
    },
    0,
    0,
    1,
    0,
    1.535,
  )
  d.during((t) => {
    const lift = ease(t, 0.056, 1.631)
    panel.position.set(0, 1.535 + 0.631 * lift, -0.414 - 1.027 * lift)
    panel.rotation.x = -1.488 * lift
  })
  const block = detail(
    d,
    'press.block',
    (g) => {
      g.box([0, 0, 0], [1.896, 1.15, 0.2], p.iron)
      g.box([0, 0, 0.043], [1.83, 1.063, 0.167], p.gold)
      g.box([0, 0, 0.076], [1.767, 1, 0.154], p.plum)
      for (let i = 0; i < 5; i++)
        g.box([0, -0.39 + i * 0.058, 0.176], [1.48 - i * 0.052, 0.028, 0.049], p.bronze)
    },
    -1.922,
    0.968,
    1,
    -0.023,
    1.066,
  )
  const crest = d.titling([ink.throne[0]!, ink.throne[2]!], [-1.922, 1.223, 1.152], 1.61, 0.357, 0, null)
  const coins = d.prop('bag', 0.126, 0.95, 1.487, 0, 0.545)
  const other = d.prop('bag', -0.253, 0.689, 1.251, 0, 0.638)
  const guards = d.titling([ink.guardPay], [0.111, 1.906, 1.062], 1.641, 0.336)
  const bill = d.titling([ink.bill], [2.127, 1.967, 1.163], 1.885, 0.42)
  const bird = d.prop('pigeon', 2.032, 1.219, 1.15, 0.927, 0.59)
  for (const [i, item] of [block, crest, coins, other, guards, bill, bird].entries()) {
    const origin = item.position.clone(),
      size = item.scale.clone()
    const at = i < 2 ? 0.522 : i < 5 ? 0.871 : 1.101
    d.during((t) => {
      const rise = ease(t, at, at + 1.029)
      item.visible = rise > 0.018
      item.position.set(0, 1.362, -0.413).lerp(origin, rise)
      item.scale.copy(size).multiplyScalar(rise)
    })
  }
}

export function dinner(d: Company) {
  d.set('supper', 11.802, 0, 1.413, 0, 0.472)
  detail(
    d,
    'twelve.table',
    (g) => {
      g.box([0, 0.952, 0.629], [10.297, 0.154, 1.399], p.chalk)
      for (const n of [-4.3, 0, 4.3])
        for (const side of sides)
          g.rod([n, 0, 0.629 + side * 0.572], [n, 0.906, 0.629 + side * 0.572], 0.112, p.teak)
      for (const side of sides) g.box([0, 0.875, 0.629 + side * 0.672], [10.29, 0.118, 0.105], p.gold)
    },
    0,
  )
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.827
    const plate = d.print(i % 2 ? 'blank' : 'rivalPlate', x, 0.984, 0.591, 0, 1.101)
    const lid = d.prop('lid', x, 0.62, 0.67, 0, 1.193)
    d.during((t) => {
      const rise = ease(t, 0.838, 1.868)
      const display = ease(t, 1.257, 2.415)
      lid.position.y = 1.192 + rise * 1.387
      lid.position.z = 0.62 - rise * 0.066
      plate.rotation.x = -turn + display * 1.358
      plate.position.z = 0.987 - 0.298 * display
    })
  }
  d.move(d.queen('rival', 1.263, -0.832, turn, 'march', 2, 0.905).root, [7.179, 0, -0.787], 0.416, 3.519)
}
