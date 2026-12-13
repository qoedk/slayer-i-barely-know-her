import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Batch, canvasTexture } from '../craft'

const cream = '#f7deaf',
  red = '#af422f',
  blue = '#43727a',
  gold = '#dba65a'
const curve = (x: number) => 1.273 + 0.145 * x * x

function laundry() {
  // A shared linen atlas lets the pegged clothes move independently in a single draw.
  return canvasTexture(768, (c) => {
    function heart(x: number, y: number) {
      c.fillStyle = red
      c.beginPath()
      c.moveTo(x, y + 12)
      c.bezierCurveTo(x - 29, y - 6, x - 9, y - 20, x, y - 9)
      c.bezierCurveTo(x + 9, y - 20, x + 29, y - 6, x, y + 12)
      c.fill()
    }
    function border(y: number, width: number, colour: string) {
      c.fillStyle = colour
      c.fillRect(0, y, 256, width)
    }
    function pattern(path: string, colour: string) {
      c.save()
      c.clip(new Path2D(path))
      border(0, 256, colour)
    }
    // Towels trimmed with a tablet-woven border.
    for (const [x, y, colour] of [
      [0, 0, red],
      [256, 256, blue],
    ] as const) {
      c.save()
      c.translate(x, y)
      border(0, 256, colour)
      for (const a of [9, 20, 206, 244]) border(a, 4, cream)
      for (let i = 0; i < 6; i++) {
        c.save()
        c.translate(i * 42 + 21, 226)
        c.rotate(Math.PI / 4)
        c.fillStyle = gold
        c.fillRect(-12, -12, 24, 24)
        c.fillStyle = colour
        c.fillRect(-6, -6, 12, 12)
        c.restore()
      }
      c.restore()
    }

    c.translate(256, 0)
    pattern(
      'M32 0 H224 Q263 91 230 182 L232 232 Q190 260 140 238 L128 146 L116 238 Q66 260 24 232 L26 182 Q-7 91 32 0Z',
      cream,
    )
    for (const y of [6, 17, 211, 221]) border(y, 6, red)
    for (const y of [53, 101, 149, 190]) for (let x = y === 101 ? 60 : 41; x < 230; x += 48) heart(x, y)
    c.restore()

    c.translate(256, 0)
    pattern('M50 0H93Q128 49 163 0H206L254 88L211 107L197 67L213 249H43L59 67L45 107L2 88Z', blue)
    border(220, 16, gold)
    border(241, 5, cream)
    c.strokeStyle = cream
    c.lineWidth = 9
    c.beginPath()
    c.arc(128, -14, 49, 0, Math.PI)
    c.stroke()
    c.restore()

    c.setTransform(1, 0, 0, 1, 0, 256)
    pattern('M73 0H195L187 149Q249 184 249 216Q248 255 173 245L44 212Q24 197 61 134Z', cream)
    border(8, 19, red)
    border(37, 8, red)
    border(214, 49, red)
    c.restore()
    c.resetTransform()
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = '#65320e18'
    for (let i = 0; i < 768; i += 4) {
      c.fillRect(0, i, 768, 1)
      c.fillRect(i, 0, 1, 768)
    }
  })
}

export function washingLine() {
  const root = new T.Group(),
    b = new Batch(),
    hemp = 0xb58955
  for (const s of [-1, 1]) {
    const x = s * 1.153
    b.rod([x, -0.018, 0], [x, 1.52, 0], 0.061, 0x714124, 0.043)
    b.rod([x, 1.517, 0], [x, 1.587, 0], 0.052, 0xb6874c, 0.011)
    for (const y of [1.435, 1.462, 1.489]) b.rod([x, y, 0], [x, y + 0.024, 0], 0.064, hemp)
    b.rod([x, 0.07, 0], [x, 0.156, 0], 0.072, 0x473433)
  }
  b.rope(
    Array.from({ length: 11 }, (_, n) => {
      const x = (n - 5) * 0.23
      return [x, curve(x), 0]
    }),
    0.014,
    hemp,
    24,
  )
  const pieces = [
    // x, atlas cell, width, length and distance of each peg from the centre
    [-0.939, 0, 0.313, 0.607, 0.116],
    [-0.512, 2, 0.491, 0.555, 0.108],
    [-0.003, 1, 0.448, 0.359, 0.129],
    [0.327, 3, 0.161, 0.283, 0.029],
    [0.543, 3, 0.161, 0.301, 0.029],
    [0.877, 4, 0.373, 0.715, 0.142],
  ] as const
  const patches = pieces.map(([x, cell, width, height, pin]) => {
    for (const s of [-1, 1]) {
      const u = x + s * pin
      b.box([u, curve(u), 0.015], [0.03, 0.095, 0.033], 0xca8b4e, [0.05, 0, 0.12 * s])
    }
    const patch = new T.PlaneGeometry(1, 1, 10, 9)
    const pos = patch.getAttribute('position'),
      uv = patch.getAttribute('uv')
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i),
        v = 1 - uv.getY(i)
      const px = x + (u - 0.5) * width
      pos.setXYZ(i, px, curve(px) - v * height, 0.022 * (1 + v) * Math.sin(12 * u + cell))
      uv.setXY(
        i,
        ((cell % 3) + (u * 0.958 + 0.021)) / 3,
        1 - (Math.floor(cell / 3) + (v * 0.958 + 0.021)) / 3,
      )
    }
    return patch
  })
  const cloth = mergeGeometries(patches)
  const rest = cloth.getAttribute('position').clone()
  const p = cloth.getAttribute('position')
  const material = new T.MeshStandardMaterial({
    map: laundry(),
    side: T.DoubleSide,
    alphaTest: 0.49,
    roughness: 0.93,
  })
  const mesh = new T.Mesh(cloth, material)
  mesh.castShadow = mesh.receiveShadow = true
  root.add(b.mesh(), mesh)

  function animate(timeSeconds: number) {
    const wind = timeSeconds * 2.7
    for (let i = 0; i < p.count; i++) {
      const x = rest.getX(i),
        y = rest.getY(i),
        drop = curve(x) - y
      const gust = Math.sin(wind - 2.8 * x - drop * 2) * 0.238 + 0.05 * Math.sin(wind * 2 - 8 * x + drop * 4)
      // Swing around the line, so the top stays pinned and the hem cannot stretch.
      p.setXYZ(
        i,
        x + 0.033 * drop * Math.cos(4 * x - wind),
        y + drop * (1 - Math.cos(gust)),
        rest.getZ(i) + drop * Math.sin(gust),
      )
    }
    p.needsUpdate = true
    cloth.computeVertexNormals()
  }
  animate(0)
  return { root, animate }
}
