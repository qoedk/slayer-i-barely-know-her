import { Batch } from './craft'
import { both, brass, ink, linen } from './atelier'
import { Group } from 'three'
import type { NewCourt } from './newCourts'
export function creature(g: Batch, type: string) {
  const mechanical = ['reconFerret', 'axiom', 'kit', 'toot', 'kiwi', 'bat', 'tug'].includes(type)
  const jelly = ['cometHare', 'pelagia', 'mew', 'puff', 'lumi', 'ray', 'blip'].includes(type)
  const fly = type === 'dragonfly',
    bee = type === 'fae',
    dot = type === 'dot',
    grub = type === 'grub'
  const c = mechanical
    ? 0xeedccc
    : jelly
      ? 0x7464e4
      : dot
        ? 0xe03823
        : bee
          ? brass
          : fly
            ? 0x28a899
            : grub
              ? 0x91cf47
              : 0x623774
  if (mechanical) {
    g.box([0, 0.78, 0], [0.92, 0.53, 1.51], ink)
    g.box([0, 1.02, 0.58], [0.92, 0.71, 0.67], c)
    for (const s of both) {
      g.box([s * 0.47, 0.42, 0], [0.28, 0.47, 1.66], 0x423e4a)
      for (const z of [-0.54, 0, 0.54]) g.rod([s * 0.59, 0.42, z], [s * 0.64, 0.42, z], 0.17, brass)
    }
    if (type === 'axiom' || type === 'reconFerret') {
      // Plate the mount itself, keeping the rider and saddle clear of the moving wheels.
      for (const d of both) {
        g.box([d * 0.49, 0.693, -0.064], [0.371, 0.144, 1.932], type === 'axiom' ? 0xf79723 : 0x7994a5)
        for (let i = -1; i <= 1; i++) {
          const z = i * 0.542
          g.rod([d * 0.644, 0.374, z], [d * 0.722, 0.374, z], 0.261, ink, 0.269)
          g.rod([d * 0.721, 0.374, z], [d * 0.754, 0.374, z], 0.178, 0xbac7cd, 0.154)
          g.rod([d * 0.754, 0.374, z], [d * 0.793, 0.374, z], 0.104, brass, 0.077)
        }
        for (let j = -3; j <= 3; j++) g.box([d * 0.49, 0.149, j * 0.243], [0.379, 0.106, 0.166], ink)
        g.box([d * 0.473, 1.163, 0.474], [0.074, 0.304, 0.281], 0xf79723)
      }
      if (type === 'reconFerret') {
        g.rod([0, 0.851, 0.843], [0, 0.851, 1.171], 0.177, ink, 0.113)
        g.rod([0, 0.851, 1.17], [0, 0.851, 1.208], 0.093, 0x6befff)
      }
    }
    if (type === 'kit')
      for (const s of both) g.rod([s * 0.1, 0.85, -0.6], [s * 0.68, 1.1, -1.23], 0.06, 0xbec5ce, 0.17)
    if (type === 'reconFerret' || type === 'kit') {
      for (const s of both) g.rod([s * 0.28, 1.31, 0.53], [s * 0.42, 1.69, 0.55], 0.17, c, 0.01, 4)
      g.rod([0, 0.75, -0.72], [0, 1.62, -1.02], 0.085, brass)
      g.box([0, 1.62, -1], [0.5, 0.28, 0.32], ink)
    } else if (type === 'bat')
      for (const s of both) g.box([s * 0.88, 1, 0], [1, 0.1, 0.76], brass, [0, 0, s * 0.46])
    else if (type === 'toot') g.rod([0, 0.88, 0.79], [0, 0.86, 1.53], 0.12, brass, 0.37)
    else if (type === 'kiwi') g.rod([0, 0.91, 0.92], [0, 0.77, 1.55], 0.11, brass, 0.018)
    else if (type === 'axiom') g.rod([-0.23, 0.48, 0], [0.23, 0.48, 0], 0.57, brass)
    else g.rod([0, 1, -0.41], [0, 1.76, -0.41], 0.2, brass)
  } else if (jelly) {
    g.ball([0, 0.89, 0], [0.69, 0.49, 0.93], c)
    g.ball([0, 1.12, 0.52], [0.58, 0.44, 0.49], type === 'puff' ? 0xff8eca : 0x83efff)
    for (let j = -2; j <= 2; j++)
      g.rod([0.21 * j, 0.81, -0.32], [0.34 * j, 0.28, -1.03], 0.1, 0x68f6fc, 0.028)
    for (const s of both) {
      if (type === 'cometHare' || type === 'mew')
        g.rod([s * 0.25, 1.35, 0.49], [s * 0.45, type === 'mew' ? 1.76 : 2.31, 0.11], 0.19, c, 0.03)
      if (type === 'ray' || type === 'pelagia') g.ball([s * 0.82, 0.92, 0], [0.85, 0.13, 0.58], 0x54f7f9)
      if (type === 'puff')
        for (let j = 0; j < 4; j++)
          g.rod([s * 0.38, 0.95, 0.46 - j * 0.26], [s * 0.98, 1.27, 0.59 - j * 0.34], 0.12, 0xff85c4, 0.01)
      if (type === 'lumi') g.ball([s * 0.43, 1.4, 0.15], [0.19, 0.19, 0.19], brass)
    }
  } else {
    if (grub)
      for (let j = 0; j < 4; j++) g.ball([0, 0.54, -j * 0.41], [0.45, 0.49, 0.44], j % 2 ? c : 0xf5c553)
    else g.ball([0, 0.79, -0.12], [fly ? 0.22 : 0.63, fly ? 0.27 : 0.62, 0.89], c)
    g.ball([0, 0.89, 0.68], [0.48, 0.46, 0.4], grub ? c : ink)
    if (bee)
      for (const z of [-0.6, -0.14, 0.28])
        g.ball([0, 0.79, z], [z === -0.6 ? 0.56 : 0.647, z === -0.6 ? 0.55 : 0.634, 0.14], ink)
    if (fly) g.rod([0, 0.86, -0.39], [0, 0.75, -2.14], 0.165, c, 0.058)
    for (const s of both) {
      for (let j = 0; j < 3; j++)
        g.rod([s * 0.28, 0.69, 0.43 - j * 0.4], [s * 0.58, 0.22, 0.52 - j * 0.47], 0.067, ink, 0.042)
      if (fly) for (const z of [-0.34, 0.27]) g.ball([s * 0.91, 1.23, z], [0.91, 0.083, 0.24], 0xb8f7ff)
      if (bee) {
        g.ball([s * 0.58, 1.47, -0.28], [0.39, 0.12, 0.48], 0xe6fbff, [0.4, 0, s * 0.74])
        g.ball([s * 0.57, 0.53, -0.42], [0.17, 0.18, 0.2], 0xff9918)
      }
      if (dot) for (const z of [-0.43, 0.17]) g.ball([s * 0.36, 1.27, z], [0.14, 0.09, 0.13], ink)
      g.rod([s * 0.18, 1.17, 0.73], [s * 0.34, 1.53, 0.81], 0.043, ink)
    }
    if (type === 'horn') for (const s of both) g.rod([0, 1, 0.97], [s * 0.33, 1.82, 1.47], 0.16, brass, 0.02)
  }
  for (const s of both) {
    g.ball([s * 0.225, 1.04, 0.98], [0.136, 0.16, 0.11], jelly || mechanical ? brass : linen)
    g.ball([s * 0.225, 1.04, 1.06], [0.081, 0.11, 0.056], ink)
    g.ball([s * 0.201, 1.089, 1.102], [0.034, 0.035, 0.025], 0xffffff)
  }
}
export function harbourPet(k: NewCourt, index: number) {
  const root = new Group(),
    g = new Batch()
  creature(
    g,
    {
      fae: ['fae', 'dot', 'horn', 'dragonfly', 'grub'],
      pelagia: ['mew', 'puff', 'lumi', 'ray', 'blip'],
      axiom: ['kit', 'toot', 'kiwi', 'bat', 'tug'],
    }[k][index]!,
  )
  const m = g.mesh()
  root.add(m)
  function animate(t: number, active = false, carrying = false) {
    m.scale.setScalar(index === 4 ? 0.21 : 0.35)
    m.rotation.z = Math.sin(t * (active ? 13 : 3)) * (active ? 0.36 : 0.08)
    m.position.y = 0.04 + (active ? 0.27 : 0.058) * (1 + Math.sin(5 * t))
    m.rotation.x = carrying ? -0.22 : 0
  }
  animate(0)
  return { root, animate }
}
