import { posts } from '../data/realm'
import { crowd } from './folk/batching'
import * as T from 'three'
import { Batch, glow } from './craft'
import { longship } from './ships'
import { skiff } from './industry'
import { building } from './buildings'
import type { State } from '../sim/harbour'
import { workLine, type Structure } from '../sim/realm'
import type { Point } from '../data/harbour'
import { makeVillager } from './villagers'

function segment(k: Structure) {
  const g = new Batch()
  if (k === 'road' || k === 'bridge') {
    for (let j = 0; j < 6; j++)
      g.box(
        [0, 0.045, j * 0.34 - 0.85],
        [2.12, 0.1, 0.325],
        k === 'road' ? 0x9f8052 : j % 2 ? 0xa05f36 : 0x86422d,
      )
  } else if (k === 'temple') {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        g.rod([a, 0, b], [a, 2.7, b], 0.16, 0x596062)
        g.rock([a, 2.82, b], [0.25, 0.49, 0.25], 0x57f7e6)
      }
    g.rod([0, 0, 0], [0, 0.43, 0], 1.3, 0x655b54)
    g.rod([0, 0.46, 0], [0, 1.3, 0], 0.53, 0xffbc53, 0.24)
  } else {
    for (let j = -3; j <= 3; j++) {
      if (k === 'gate' && Math.abs(j) < 3) continue
      g.rod([j * 0.31, 0, 0], [j * 0.31, 1.45, 0], 0.18, 0x613721)
      g.rod([j * 0.31, 1.45, 0], [j * 0.31, 1.8, 0], 0.18, 0xad8153, 0.02)
    }
    g.box([0, k === 'gate' ? 1.9 : 1, 0.17], [2.2, 0.22, 0.21], 0xc99551)
  }
  return g.mesh()
}
export function realms(root: T.Group) {
  const pool = new Map<string, T.Object3D>(),
    pieces = new Map<Structure, T.Mesh>()
  const mark = new Batch()
  for (let n = 0; n < 9; n++) {
    const a = (n * Math.PI * 2) / 9,
      x = Math.cos(a) * 0.56,
      z = Math.sin(a) * 0.56
    mark.rod([x, 0, z], [x, 0.44, z], 0.21, 0xffbc32, 0.02)
  }
  const crown = mark.mesh()
  crown.add(glow(0, 0.1, 0, 3, 0xffad29))
  root.add(crown)
  const batches: (() => void)[] = []
  const workers: ReturnType<typeof makeVillager>[] = []
  const connected = new Set<string>()
  function show(key: string, make: () => T.Object3D, x: number, z: number, y = 0.76) {
    let model = pool.get(key)
    if (!model) {
      model = make()
      pool.set(key, model)
      root.add(model)
    }
    model.visible = true
    model.position.set(x, y, z)
    return model
  }
  // Translucent sections preview a wall or road before the second click.
  const ghosts: T.Mesh[] = []
  const valid = new T.MeshBasicMaterial({
    color: 0x8dffd8,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })
  const invalid = new T.MeshBasicMaterial({
    color: 0xff5a4a,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  })
  // A pale ring on the water marks each selected ship.
  const ringShape = new T.RingGeometry(1.35, 1.6, 40)
  ringShape.rotateX(-Math.PI / 2)
  const ringPaint = new T.MeshBasicMaterial({
    color: 0x8dffd8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  const heading = new Map<number, number>()
  return (
    s: State,
    time: number,
    chosen: number[] = [],
    preview?: { kind: Structure; from: Point; to: Point },
  ) => {
    pool.forEach((v) => (v.visible = false))
    const spots = preview ? workLine(s, preview.kind, preview.from, preview.to) : []
    const vertical =
      preview && Math.abs(preview.to.z - preview.from.z) > Math.abs(preview.to.x - preview.from.x)
    for (const [i, p] of spots.entries()) {
      if (!pieces.has(preview!.kind)) pieces.set(preview!.kind, segment(preview!.kind))
      let ghost = ghosts[i]
      if (!ghost || ghost.userData.kind !== preview!.kind) {
        if (ghost) root.remove(ghost)
        ghost = new T.Mesh(pieces.get(preview!.kind)!.geometry, valid)
        ghost.userData.kind = preview!.kind
        ghost.renderOrder = 5
        ghosts[i] = ghost
        root.add(ghost)
      }
      ghost.material = p.ok ? valid : invalid
      ghost.visible = true
      ghost.position.set(p.x, 0.78, p.z)
      ghost.rotation.y = vertical ? Math.PI / 2 : 0
    }
    for (let i = spots.length; i < ghosts.length; i++) ghosts[i]!.visible = false
    const c = s.war.crown
    crown.visible = !!c
    if (c) {
      crown.position.set(c.x, 3 + 0.23 * Math.sin(time * 2), c.z)
      crown.rotation.y = time
    }
    for (const v of s.realm.ships) {
      // Transport: a broad skiff. Warship: a longship. Fishing boat: a small skiff that bobs on its grounds.
      const working = v.kind === 2 && !v.path.length && (v.timer ?? 0) > 0
      const ship = show(
        'ship' + v.kind + '-' + v.id,
        v.kind === 1 ? longship : skiff,
        v.x,
        v.z,
        0.18 + (working ? 0.1 : 0.07) * Math.sin(time * (working ? 3.4 : 2) + v.id),
      )
      ship.scale.setScalar(v.kind === 1 ? 0.54 : v.kind === 2 ? 0.82 : 1.28)
      // Keep the last heading when the ship stops, rather than snapping round.
      if (v.path[0] && (v.path[0].x !== v.x || v.path[0].z !== v.z))
        heading.set(v.id, Math.atan2(v.path[0].z - v.z, v.x - v.path[0].x))
      ship.rotation.y = heading.get(v.id) ?? 0
      if (chosen.includes(v.id)) {
        const ring = show('ring' + v.id, () => new T.Mesh(ringShape, ringPaint), v.x, v.z, 0.24)
        ring.renderOrder = 4
        ring.scale.setScalar(v.kind === 1 ? 1.25 : v.kind === 2 ? 0.8 : 1)
      }
    }
    for (const i of s.realm.path.shrines)
      if (s.forts[i]?.banner) {
        const p = posts[i]!
        const halo = show('altar' + i, () => glow(0, 0, 0, 4, 0x68ffef), p.x, p.z, 5.6)
        halo.scale.setScalar(3 + 0.55 * Math.sin(time * 3))
      }
    connected.clear()
    for (const q of s.realm.works) connected.add(q.x + ',' + q.z)
    for (const v of s.realm.works) {
      if (!pieces.has(v.kind)) pieces.set(v.kind, segment(v.kind))
      const m = show(v.kind + v.x + ',' + v.z, () => pieces.get(v.kind)!.clone(), v.x, v.z)
      if (v.kind === 'wall' || v.kind === 'gate') m.scale.y = 1 + 0.22 * s.realm.path.fort
      m.rotation.y =
        connected.has(v.x + ',' + (v.z + 2)) || connected.has(v.x + ',' + (v.z - 2)) ? Math.PI / 2 : 0
    }
    workers.forEach((a) => (a.root.visible = false))
    for (const [i, t] of s.realm.towns.entries()) {
      if (!t.hp) continue
      show('hall' + i, () => building('hall', i + 11), t.x, t.z)
      for (let j = 0; j < t.buildings; j++)
        show(
          'hut' + i + j,
          () => building(j === 3 ? 'tower' : 'house', j + 24),
          t.x + (j % 2 ? 5 : -5),
          t.z + (j < 2 ? 4 : -4),
        ).scale.setScalar(0.78)
      for (const [j, h] of t.hands.entries()) {
        const id = i * 3 + j
        if (!workers[id]) {
          workers[id] = makeVillager('porter', 20 + id)
          root.add(workers[id]!.root)
          batches.push(crowd(root, [workers[id]!.root]))
        }
        const a = workers[id]!
        a.root.visible = true
        a.root.position.set(h.position.x, 0.78, h.position.z)
        a.animate(time, h.path.length ? 'walk' : 'work')
      }
    }
    for (const update of batches) update()
    for (const u of s.war.army)
      if (u.myth && u.kind === 'berserker') {
        const wings = show(
          'wings' + u.id,
          () => {
            const g = new Batch()
            for (const d of [-1, 1])
              for (let n = 0; n < 7; n++)
                g.rod(
                  [d * 0.2, 1.15, 0],
                  [d * (1.55 - n * 0.12), 2.3 - n * 0.23, 0],
                  0.115,
                  n % 2 ? 0x75edda : 0xf9d77a,
                  0.016,
                )
            return g.mesh()
          },
          u.position.x,
          u.position.z,
        )
        wings.scale.x = 1 + 0.22 * Math.sin(time * 5)
      }
    for (const u of s.war.army)
      if (u.role) {
        show(
          'crest' + u.id,
          () => glow(0, 0, 0, 1.2, u.role === 1 ? 0x45ff97 : u.role === 2 ? 0xff8731 : 0x42caff),
          u.position.x,
          u.position.z,
          2.5,
        )
      }
  }
}
