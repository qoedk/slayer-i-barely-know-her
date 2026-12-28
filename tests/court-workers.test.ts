import { Box3, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, Vector3 } from 'three'
import { expect, test, vi } from 'vitest'
import type { Role } from '../src/data/life'
import { factionSlug } from '../src/data/dynasty'
import { resources } from '../src/data/settlement'
import { courtFor } from '../src/i18n/registry'
import * as craft from '../src/render/craft'
import { realms } from '../src/render/realms'
import { makeVillager } from '../src/render/villagers'
import { start } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'

const names = { fae: 'lacewing', pelagia: 'pelagia-bell', axiom: 'work-machine' } as const
const courts = Object.keys(names) as (keyof typeof names)[]
const roles: Role[] = ['porter', 'baker', 'carpenter', 'weaver', 'fisher', 'child']

function worker(court: keyof typeof names, role: Role, staff = true, rival = false) {
  const { villagers, architecture } = courtFor(factionSlug(court)!).art
  return makeVillager(role, 23, staff, villagers, false, architecture, rival)
}

for (const [i, court] of courts.entries()) {
  test(court + ' mirror matches mark both teams on the same body without moving cargo', () => {
    for (const role of roles) {
      function sample(rival: boolean) {
        const a = worker(court, role, true, rival)
        a.animate(1.2, 'carry', 0, 'timber')
        const colours: number[] = []
        const vertices: number[] = []
        a.root.traverseVisible((p) => {
          if (!(p instanceof Mesh)) return
          const c = p.geometry.getAttribute('color')
          vertices.push(p.geometry.getAttribute('position').count)
          if (c) for (let j = 0; j < c.count; j++) colours.push(c.getX(j), c.getY(j), c.getZ(j))
        })
        return { colours, vertices, hand: a.leftHand.getWorldPosition(new Vector3()).toArray() }
      }
      const home = sample(false),
        rival = sample(true)
      expect(home.vertices, role).toEqual(rival.vertices)
      expect(home.hand, role).toEqual(rival.hand)
      expect(home.colours.length).toEqual(rival.colours.length)
      expect(
        home.colours.some((x, j) => x !== rival.colours[j]),
        role,
      ).toBe(true)
    }
  })
  test(court + ' villagers use the owner’s body on the quay and in every job', () => {
    const name = names[court]
    for (const role of roles) {
      const actor = worker(court, role, role !== 'child')
      expect(actor.root.getObjectByName(name), role).toBeDefined()
      expect(worker(court, role, false).root.getObjectByName(name), role).toBeDefined()
      // The unstyled unit path often shares the same fabric. A soldier must
      // not inherit a resident’s animated wings, bell or work chassis.
      const unit = makeVillager(role, 23, false, courtFor(factionSlug(court)!).art.villagers)
      expect(unit.root.getObjectByName(name)).toBeUndefined()
      actor.animate(1, 'idle')
      const box = new Box3()
      actor.root.updateMatrixWorld(true)
      actor.root.traverseVisible((p) => {
        if (p instanceof Mesh) box.union(new Box3().setFromObject(p, true))
      })
      expect(box.min.y).toBeGreaterThan(-0.02)
      expect(box.max.y).toBeLessThan(role === 'child' ? 1.26 : 1.75)
      expect(box.max.y).toBeGreaterThan(role === 'child' ? 0.68 : 1.0)
      for (const load of resources) {
        actor.animate(1, 'carry', 0, load)
        const hands = [actor.leftHand, actor.rightHand].map((h) => h.getWorldPosition(new Vector3()))
        expect(hands[0]!.x).toBeGreaterThan(0)
        expect(hands[1]!.x).toBeLessThan(0)
        for (const hand of hands) {
          expect(hand.z).toBeGreaterThan(0.13)
          expect(hand.y).toBeGreaterThan(0.27)
          expect(hand.y).toBeLessThan(0.8)
        }
      }
    }
  })
  test(
    court + ' villagers animate at work and in transit without moving the base or doubling impacts',
    () => {
      const actor = worker(court, 'carpenter')
      const pivot = actor.root.getObjectByName(court === 'axiom' ? 'drive-roller' : names[court])!
      actor.animate(0, 'walk')
      pivot.updateMatrix()
      const before = pivot.matrix.clone()
      actor.animate(0.23, 'walk')
      pivot.updateMatrix()
      expect(before.equals(pivot.matrix)).toBe(false)
      // Each job has a different rhythm. Compare the same seed and job on
      // both rigs to ensure the tool still strikes on the original frame.
      for (const material of [undefined, ...resources]) {
        const other = makeVillager('carpenter', 23, true)
        let strikes = 0
        for (let frame = 0; frame < 100; frame++) {
          const t = frame / 30
          const hits = actor.animate(t, 'work', 0, undefined, true, false, material)
          const expected = other.animate(t, 'work', 0, undefined, true, false, material)
          // The first transition can begin with the previous job at contact.
          if (frame > 0) expect(hits).toBe(expected)
          if (hits) strikes++
        }
        expect(strikes).toBeGreaterThan(1)
        expect(actor.root.position.lengthSq()).toBe(0)
      }
      const hands = actor.leftHand
      actor.animate(0, 'fish', 0.1)
      const cast = hands.getWorldPosition(new Vector3())
      actor.animate(0.2, 'fish', 0.92)
      expect(hands.getWorldPosition(new Vector3()).distanceTo(cast)).toBeGreaterThan(0.02)
    },
  )
  test(court + ' outpost changes the whole workforce on capture and changes it back without ghosts', () => {
    const rival = courts[(i + 1) % courts.length]!
    const faction = factionSlug(court)!,
      opponent = factionSlug(rival)!
    const s = start({ ...standard, faction, rival: opponent, mode: 2 })
    const t = s.realm.towns[0]!
    s.realm.towns = [t]
    t.outpost = true
    t.buildings = 2
    t.hands[0]!.load = 1
    t.hands[1]!.path = [{ x: t.x, z: t.z + 2 }]
    t.hands[2]!.down = 1
    const glow = vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
    const shadow = vi
      .spyOn(craft, 'shadow')
      .mockImplementation(() => new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))
    try {
      const root = new Group()
      const draw = realms(root, courtFor(faction).art, courtFor(opponent).art)
      for (const [index, ally] of [false, true, false].entries()) {
        t.ally = ally
        draw(s, index + 1)
        const visible: string[] = []
        root.traverseVisible((q) => {
          if (Object.values<string>(names).includes(q.name)) visible.push(q.name)
        })
        const owner = ally ? court : rival
        const count = t.hands.filter((h) => !h.down).length * (owner === 'fae' ? 2 : 1)
        expect(visible).toEqual(Array(count).fill(names[owner]))
      }

      // With the same nation on both sides, a national silhouette alone cannot
      // distinguish the new crew. Compare the marked parts on the visible rig.
      const mirror = new Group()
      const art = courtFor(faction).art
      const drawMirror = realms(mirror, art, art)
      t.hands = [t.hands[0]!]
      t.hands[0]!.kind = 'timber'
      t.hands[0]!.load = 0
      t.building = { worker: 0, index: 0, left: 30 }
      const teams = [false, true, false].map((ally, i) => {
        t.ally = ally
        drawMirror(s, 1 + i)
        const colours: number[] = []
        mirror.traverseVisible((p) => {
          if (p.name !== names[court]) return
          p.traverseVisible((m) => {
            if (!(m instanceof Mesh)) return
            const c = m.geometry.getAttribute('color')
            if (c) for (let k = 0; k < c.count; k++) colours.push(c.getX(k), c.getY(k), c.getZ(k))
          })
        })
        expect(colours.length).toBeGreaterThan(0)
        return colours
      })
      expect(teams[0]!.length).toEqual(teams[1]!.length)
      expect(teams[0]!.some((x, j) => x !== teams[1]![j])).toBe(true)
      expect(teams[0]!.every((x, j) => x === teams[2]![j])).toBe(true)
    } finally {
      glow.mockRestore()
      shadow.mockRestore()
    }
  })
}

for (const [court, role, faceName] of [
  ['fae', 'carpenter', 'sprite-face'],
  ['axiom', 'carpenter', 'inspection-lens'],
  ['axiom', 'weaver', 'walker-display'],
] as const) {
  test(court + ' ' + role + ' keeps the tools outside the face throughout the swing', () => {
    const rig = worker(court, role)
    const face = rig.root.getObjectByName(faceName)!
    const point = new Vector3(),
      local = new Matrix4()
    for (const task of [undefined, ...resources]) {
      let closest = Infinity
      for (let frame = 0; frame < 580; frame++) {
        rig.animate(frame / 60, 'work', 0, undefined, true, false, task)
        rig.root.updateMatrixWorld(true)
        rig.leftHand.traverseVisible((p) => {
          if (!(p instanceof Mesh)) return
          const vertices = p.geometry.getAttribute('position')
          local.copy(face.matrixWorld).invert().multiply(p.matrixWorld)
          for (let j = 0; j < vertices.count; j++) {
            point.fromBufferAttribute(vertices, j).applyMatrix4(local)
            const { x, y, z } = point
            // In face-local centimetres. The sprite has a rounded head. Use the
            // protective housing of each machine, with its own offset and depth.
            const d =
              court === 'fae'
                ? Math.hypot(x / 23, y / 20, z / 20)
                : role === 'carpenter'
                  ? Math.max(Math.abs(x) / 26.5, Math.abs(y) / 17.5, Math.abs(z - 2) / 20)
                  : Math.max(Math.abs(x) / 21.5, Math.abs(y) / 16, Math.abs(z) / 18)
            closest = Math.min(closest, d)
          }
        })
      }
      expect(closest, task ?? 'hammer').toBeLessThan(Infinity)
      expect(closest, task ?? 'hammer').toBeGreaterThan(1)
    }
  })
}
