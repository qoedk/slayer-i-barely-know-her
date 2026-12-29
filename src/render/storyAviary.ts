import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import type { Scenic } from '../data/storyScenery'
import { district, locationOf as at } from '../data/storyMaps'
import type { State } from '../sim/harbour'
import type { Battle } from '../sim/storyBattle'
import type { Run } from '../sim/stories'
import { crossingHeight } from '../sim/terrain'
import { glow } from './craft'
import { enamel } from './storyProps'
import { makeVillager } from './villagers'

type Artist = (kind: Scenic, p: Point, height?: number, scale?: number, angle?: number) => T.Object3D
const y = cfg.height

// Show the chosen way in, the keeper and the returning postmistress.
// Locations come from the saved party. Opening a cage cannot create a
// second bird, even when the carrier falls or the player resumes mid-walk.
export function aviary(group: T.Group, s: State, r: Run, b: Battle, make: Artist) {
  const door = r.orders[3] === 'A' ? at('front') : at('stair')
  if (r.orders[3] === 'A') {
    for (const sign of [-1, 1]) {
      const pass = make(
        'letter',
        { x: door.x + sign * 2.19, z: door.z + 0.367 },
        y + 1.457,
        1.761,
        sign * -0.212,
      )
      pass.rotation.x = -0.385
    }
  } else {
    make('lid', { x: door.x + 1.77, z: door.z - 0.183 }, y + 0.1, 1.425)
    make('lid', { x: door.x + 2.691, z: door.z + 0.752 }, y + 0.1, 1.132)
  }
  const roost = at('bird')
  const nest = { x: roost.x + 1.243, z: roost.z - 1.955 }
  const doorShut = make('replyCage', nest, y, 1.339, -0.472)
  const doorOpen = make('emptyCage', nest, y, 1.339, -0.472)
  for (const p of district.lofts) make('spareCage', { x: p.x, z: p.z - 1.384 }, y, 1.072, -0.472)
  const fire = make('fire', { x: roost.x - 3.013, z: roost.z + 0.993 })
  fire.add(glow(0, 1.169, 0, 3.8, 0xff7907))
  const post = at('postmistress')
  const clerk = makeVillager('weaver', 15, false, 'wool', true)
  clerk.root.position.set(post.x + 1.364, y, post.z - 2.37)
  clerk.root.rotation.y = -0.741
  clerk.root.scale.setScalar(1.607)
  make('stoneDesk', { x: post.x - 1.256, z: post.z - 1.58 }, y, 1.137)
  const letter = make('letter', post, y, 1.208, -0.362)
  const keeper = makeVillager('porter', 23, false, 'wool', true)
  keeper.root.scale.setScalar(1.551)
  group.add(clerk.root, keeper.root)
  const guardhouse = at('keeper')
  const keys = make('keys', guardhouse, y, 1.053, -0.432)
  const pigeon = make('pigeon', roost, y, 1.567, 0.301)
  const light = glow(0, 0.366, 0, 2.88, enamel.gold)
  pigeon.add(light)
  const signal = glow(0, 0, 0, 3.454, enamel.light)
  keys.add(signal)
  return (t: number) => {
    const [escort, bird] = b.cargo
    fire.visible = b.deadline !== undefined
    if (b.deadline !== undefined)
      fire.scale.setScalar(Math.min(1.71, 0.594 + 0.14 * Math.sin(t * 8.15) + s.tick / b.deadline))
    doorShut.visible = b.phase < 3
    doorOpen.visible = !doorShut.visible
    clerk.animate(t, b.phase === 3 ? 'wave' : 'idle')
    clerk.rightHand.getWorldPosition(letter.position)
    letter.position.z += 0.183
    letter.rotation.x = -0.347
    const site = escort?.at ?? (b.phase >= 4 ? post : guardhouse)
    const guard = escort && s.war.army.find((u) => u.id === escort.id)
    const next = guard?.path[0]
    const x = site.x + (guard ? 1.077 : -1.472)
    const z = site.z + (guard ? 0.803 : -1.578)
    keeper.root.position.set(x, y + crossingHeight(site.x, site.z), z)
    keeper.root.rotation.y = next ? Math.atan2(next.x - site.x, next.z - site.z) : -0.211
    keeper.animate(t, guard?.moving ? 'walk' : guard ? 'idle' : 'wave')
    keeper.cargo.visible = clerk.cargo.visible = false
    keeper.rightHand.getWorldPosition(keys.position)
    keys.position.z += 0.169
    keys.rotation.z = 0.186 * Math.sin(t * 3)
    signal.visible = !guard
    pigeon.visible = !!bird
    if (!bird) return
    const p = bird.at
    pigeon.position.set(
      p.x,
      y + crossingHeight(p.x, p.z) + (bird.id === undefined ? 0.032 : 2.516 + 0.063 * Math.sin(t * 4.277)),
      p.z,
    )
    pigeon.rotation.y = 0.582 + 0.353 * Math.sin(t * 2.17)
    light.visible = bird.id === undefined
  }
}
