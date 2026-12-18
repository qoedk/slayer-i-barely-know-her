
import { Group } from 'three'
import { Batch, dice, tint } from './craft'
import { building } from './buildings'
import { rowboat } from './ships'
import { spruce } from './land'
import { timberPile } from './market'
import { roundel } from './barracks'
const wood = 0x9e572f,
  bark = 0x502e24,
  brass = 0xe6a348,
  teal = 0x196164,
  red = 0xb54729,
  linen = 0xffe6ac,
  slate = 0x344656
const { cos, sin, PI } = Math
function post(g: Batch, x: number, z: number, h: number) {
  g.rod([x, -0.94, z], [x, h, z], 0.106, bark, 0.086)
  g.rod([x, h, z], [x, h + 0.01, z], 0.068, 0xf5c686)
  for (const y of [h - 0.19, h - 0.14, h - 0.09])
    g.rod([x, y, z], [x, y + 0.04, z], 0.101, y === h - 0.14 ? wood : brass)
}
export function standard() {
  const g = new Batch()
  post(g, 0, 0, 3.8)
  g.rock([0, 3.95, 0], [0.12, 0.24, 0.12], brass)
  for (let i = 0; i < 10; i++) {
    const h = 1.03 - i * 0.046
    g.box([0.1 + i * 0.102, 3.56 - h / 2, 0.055 * sin(i * 0.86)], [0.108, h, 0.065], i === 8 ? brass : teal)
  }
  g.box([0.48, 3.18, 0.108], [0.285, 0.285, 0.04], linen, [0, 0, 0.785])
  g.box([0.48, 3.18, 0.136], [0.145, 0.145, 0.05], brass, [0, 0, 0.785])
  return g.mesh()
}
function shed(root: Group, x: number, z: number, scale: number, boat = false) {
  const hut = building(boat ? 'boathouse' : 'house', boat ? 43 : 6)
  hut.scale.setScalar(scale)
  hut.position.set(x, 0.065, z)
  root.add(hut)
}
export function quarry() {
  const root = new Group(),
    g = new Batch(),
    r = dice(132)
  for (let i = 0; i < 56; i++) {
    const x = r(-1.46, 1.46),
      z = r(-1.34, 0.4)
    const h = 2.27 - Math.abs(x) * 0.76 + r(-0.32, 0.32)
    g.rock([x, 0.32, z], [r(0.38, 0.6), h, r(0.37, 0.72)], tint(i % 2 ? 0x88796b : 0x54636c, r(0.61, 1.18)), [
      r(-0.19, 0.1),
      i,
      r(-0.25, 0.25),
    ])
    if (i % 3 === 0)
      g.rock([x, h + 0.18, z], [0.14, 0.42, 0.18], i % 2 ? 0x8ac7c7 : 0xd9b268, [0.36, i, 0.47])
  }
  g.box([0, 0.66, 0.965], [1.24, 1.4, 0.51], 0x221e20)
  for (const s of [-1, 1]) {
    post(g, s * 0.665, 1.22, 1.78)
    g.rod([s * 0.65, 0.82, 1.31], [s * 0.17, 1.5, 1.31], 0.081, wood)
    g.rod([s * 0.32, 0.06, 1.2], [s * 0.43, 0.06, 1.88], 0.055, slate)
    g.box([s * 0.94, 1.13, 1.34], [0.23, 0.33, 0.2], 0xffbc47)
    for (const h of [0.94, 1.32]) g.box([s * 0.94, h, 1.34], [0.29, 0.07, 0.29], bark)
  }
  g.box([0, 1.59, 1.24], [2.25, 0.21, 0.27], wood, [0, 0, 0], 0.035)
  roundel(g, 0, 1.67, 1.4, 0.244, teal)
  for (let i = 0; i < 5; i++) g.box([0, 0.02, 1.3 + i * 0.14], [1.06, 0.07, 0.089], wood)
  for (let i = 0; i < 14; i++)
    g.rock(
      [1.29 + r(-0.3, 0.3), r(0.09, 0.43), 1.25 + r(-0.36, 0.41)],
      [0.145, 0.27, 0.15],
      i % 2 ? 0x9fded7 : slate,
      [0.51, i, 0.53],
    )
  root.add(g.mesh())
  return root
}
export function yard() {
  const root = new Group(),
    g = new Batch()
  shed(root, -0.37, -0.49, 0.62)
  for (const x of [1.01, 1.47]) {
    const tree = spruce(x === 1.01 ? 21 : 8)
    tree.position.set(x, 0, x === 1.01 ? -1.07 : -0.42)
    tree.scale.setScalar(x === 1.01 ? 3.53 : 2.2)
    root.add(tree)
  }
  for (const x of [-1.23, 0.98]) {
    const logs = timberPile()
    logs.position.set(x, 0.06, 1.22)
    logs.scale.setScalar(0.9)
    root.add(logs)
  }
  for (const x of [-1.55, 1.48]) post(g, x, 0.63, 1.62)
  for (let j = 0; j < 20; j++)
    g.box([-1.55 + j * 0.16, 1.54, 1.1], [0.163, 0.09, 1.06], j % 4 < 2 ? red : linen, [0.21, 0, 0])
  g.box([0, 1.38, 1.6], [3.32, 0.11, 0.11], wood)
  for (let i = 0; i < 5; i++) {
    g.rod([-0.34 + i * 0.18, 0.069, 1], [-0.34 + i * 0.18, 0.072, 1.77], 0.092, bark)
    g.rod([-0.34 + i * 0.18, 0.069, 1.77], [-0.34 + i * 0.18, 0.072, 1.79], 0.072, linen)
  }
  root.add(g.mesh())
  return root
}
export function port() {
  const root = new Group(),
    g = new Batch(),
    r = dice(572)
  for (let i = 0; i < 30; i++) {
    const z = i * 0.193 - 1.82
    const wide = i < 18 ? 3.81 : 1.75
    g.box([0, 0.04, z], [wide + r(-0.07, 0.08), 0.17, 0.179], tint(0xb67840, r(0.74, 1.28)), [
      0,
      r(-0.01, 0.01),
      0,
    ])
    for (const s of [-1, 1])
      g.rod([s * (wide * 0.5 - 0.16), 0.123, z], [s * (wide * 0.5 - 0.16), 0.137, z], 0.025, bark)
  }
  for (const s of [-1, 1]) {
    for (const z of [-1.48, 0.06, 1.44, 2.38, 3.68]) post(g, z > 1.5 ? s * 0.88 : s * 1.83, z, 0.66)
    g.rope(
      [
        [s * 1.83, 0.5, -1.48],
        [s * 1.83, 0.32, -0.69],
        [s * 1.83, 0.5, 0.06],
        [s * 1.83, 0.25, 0.78],
        [s * 1.83, 0.5, 1.44],
      ],
      0.038,
      linen,
    )
  }
  shed(root, -0.49, -0.13, 0.584, true)
  post(g, 1.33, -0.77, 3.21)
  g.rod([0.67, 2.95, -0.77], [1.96, 2.95, -0.77], 0.06, wood)
  for (let i = 0; i < 9; i++) {
    const x = 0.81 + i * 0.128
    g.box([x, 2.17, -0.76 + 0.06 * sin(i)], [0.133, 1.54, 0.06], i % 4 < 2 ? teal : linen)
  }
  roundel(g, 1.31, 2.14, -0.58, 0.29, red)
  for (let i = 0; i < 4; i++) {
    const x = 1.09 + (i % 2) * 0.34,
      z = 0.17 + Math.floor(i / 2) * 0.36
    g.rod([x, 0.13, z], [x, 0.71, z], 0.18, wood, 0.166)
    for (const y of [0.23, 0.58]) g.rod([x, y, z], [x, y + 0.064, z], 0.187, slate)
  }
  root.add(g.mesh())
  return root
}
export function skiff(style = '') {
 const hull=style.replace(/Fish$/,'')
 if(['lilypad','skyLens','steelTug'].includes(hull)){
 const g=new Batch(), root=new Group(),fish=style!==hull
 if(hull==='lilypad'){
 g.ball([0,.15,0],[.96,.21,1.35],0x459043)
 for(let j=0;j<7;j++)g.ball([.68*Math.cos(j*.9),.33,.95*Math.sin(j*.9)],[.31,.19,.4],j%2?0xa2d04d:0x84b943)
 }else if(hull==='skyLens'){
 for(const s of [-1,1]){
 g.ball([s*.47,.22,0],[.29,.34,1.51],0x4abde0)
 g.ball([s*.47,.85,0],[.16,.22,.71],0xb58af9)
 }
 g.box([0,.46,0],[1,.1,1.66],0x613996)
 }else{
 g.box([0,.18,0],[1.55,.47,2.4],0x443f49)
 for(const s of [-1,1])for(let j=-1;j<=1;j++)g.rod([s*.71,.28,j*.68],[s*.89,.28,j*.68],.32,brass)
 }
 if(fish){
 g.rod([0,.4,0],[.75,1.37,.4],.045,brass)
 g.rod([.75,1.37,.4],[.75,.65,.4],.02,0xffedcc,.28)
 }else g.box([0,.5,-1.16],[.88,.12,1.1],0xe9bc74,[.21,0,0])
 root.add(g.mesh());return root
 }
  if(style==='cog'||style==='cogFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.84,0],.15,0x214da5,.036)
 if(style==='cog')g.box([s*.35,.49,0],[.11,.63,.94],0x214da5)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='cog')g.rod([0,.78,0],[0,1.14,0],.72,0x214da5,.11,4)
 root.add(g.mesh());return root
 }
 if(style==='nautilus'||style==='nautilusFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,1.22,0],.15,0x008e91,.036)
 if(style==='nautilus')g.box([s*.35,.49,0],[.11,.63,.94],0x008e91)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='nautilus')g.rod([0,.78,0],[0,1.14,0],.72,0x008e91,.11,12)
 root.add(g.mesh());return root
 }
 if(style==='trireme'||style==='triremeFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.65,0],.15,0x772da0,.036)
 if(style==='trireme')g.box([s*.35,.49,0],[.11,.63,.94],0x772da0)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='trireme')g.rod([0,.78,0],[0,1.14,0],.72,0x772da0,.11,3)
 root.add(g.mesh());return root
 }
 if(style==='sambuk'||style==='sambukFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,1.4100000000000001,0],.15,0x007e88,.036)
 if(style==='sambuk')g.box([s*.35,.49,0],[.11,.63,.94],0x007e88)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='sambuk')g.rod([0,.78,0],[0,1.14,0],.72,0x007e88,.11,5)
 root.add(g.mesh());return root
 }
 if(style==='dugout'||style==='dugoutFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.77,0],.15,0x9a3823,.036)
 if(style==='dugout')g.box([s*.35,.49,0],[.11,.63,.94],0x9a3823)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='dugout')g.rod([0,.78,0],[0,1.14,0],.72,0x9a3823,.11,6)
 root.add(g.mesh());return root
 }
 if(style==='umiak'||style==='umiakFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.93,0],.15,0x086388,.036)
 if(style==='umiak')g.box([s*.35,.49,0],[.11,.63,.94],0x086388)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='umiak')g.rod([0,.78,0],[0,1.14,0],.72,0x086388,.11,7)
 root.add(g.mesh());return root
 }
 if(style==='riverBarge'||style==='riverBargeFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,1.09,0],.15,0xae173e,.036)
 if(style==='riverBarge')g.box([s*.35,.49,0],[.11,.63,.94],0xae173e)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='riverBarge')g.rod([0,.78,0],[0,1.14,0],.72,0xae173e,.11,8)
 root.add(g.mesh());return root
 }
 if(style==='felucca'||style==='feluccaFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,1.25,0],.15,0x08756a,.036)
 if(style==='felucca')g.box([s*.35,.49,0],[.11,.63,.94],0x08756a)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='felucca')g.rod([0,.78,0],[0,1.14,0],.72,0x08756a,.11,9)
 root.add(g.mesh());return root
 }
 if(style==='triremeRace'||style==='triremeRaceFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,1.4100000000000001,0],.15,0x983421,.036)
 if(style==='triremeRace')g.box([s*.35,.49,0],[.11,.63,.94],0x983421)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='triremeRace')g.rod([0,.78,0],[0,1.14,0],.72,0x983421,.11,10)
 root.add(g.mesh());return root
 }
 if(style==='reedRaft'||style==='reedRaftFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.77,0],.15,0xc6372e,.036)
 if(style==='reedRaft')g.box([s*.35,.49,0],[.11,.63,.94],0xc6372e)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='reedRaft')g.rod([0,.78,0],[0,1.14,0],.72,0xc6372e,.11,11)
 root.add(g.mesh());return root
 }
 if(style==='riverPirogue'||style==='riverPirogueFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.61,.21,0],[s*1.14,0.93,0],.15,0x342789,.036)
 if(style==='riverPirogue')g.box([s*.35,.49,0],[.11,.63,.94],0x342789)
 else g.rod([s*.41,.24,0],[s*.41,.64,0],.27,brass)
 }
 if(style==='riverPirogue')g.rod([0,.78,0],[0,1.14,0],.72,0x342789,.11,4)
 root.add(g.mesh());return root
 }
 if(style==='dhow'||style==='dhowFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.72,.19,0],[s*1.12,.87,0],.07,brass)
 if(style==='dhow')for(const z of [-.32,.32])g.rod([s*.55,.2,z],[s*.55,.81,z],.05,brass)
 else g.box([s*.3,.39,0],[.37,.32,.55],teal)
 }
 if(style==='dhow')g.ball([0,.88,0],[.78,.34,.52],0xc51661)
 root.add(g.mesh());return root
 }
 if(style==='junk'||style==='junkFish'){
 const root=rowboat(),g=new Batch()
 for(const s of [-1,1]){
 g.rod([s*.7,.19,0],[s*.7,.94,0],.05,red)
 g.ball([s*.7,.86,0],[.12,.16,.12],brass)
 }
 if(style==='junk')for(let j=0;j<4;j++)g.box([0,.94+j*.07,0],[1.3-j*.17,.08,.91-j*.13],j?teal:red)
 else for(const s of [-1,1])g.ball([s*.32,.4,0],[.24,.23,.22],wood)
 root.add(g.mesh());return root
 }
 if (style === 'canoe' || style === 'trap') {
    const g = new Batch(),
      ferry = style === 'canoe'
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.28,
        w = 0.46 - 0.009 * i * i,
        h = 0.08 + 0.012 * i * i
      g.box([x, h, 0], [0.31, 0.16, w * 2], 0x9c4929)
      for (const s of [-1, 1]) g.box([x, h + 0.13, s * w], [0.31, 0.23, 0.09], i % 2 ? 0xffb646 : 0xbe562e)
    }
    for (const s of [-1, 1]) {
      if (ferry) {
        for (const x of [-0.74, 0.74]) g.rod([x, 0.14, s * 0.37], [x, 1.08, s * 0.37], 0.046, 0x763528)
        g.box([s * 0.58, 0.31, 0], [0.29, 0.1, 0.79], 0xffca79)
      } else {
        for (let j = 0; j < 5; j++)
          g.rod(
            [s * 0.58, 0.19 + j * 0.09, 0],
            [s * 0.58, 0.27 + j * 0.09, 0],
            0.34 - j * 0.038,
            j % 2 ? 0xc88231 : 0xffc475,
          )
        g.rod([-0.5, 0.48, s * 0.42], [0.34, 0.04, s * 0.88], 0.038, 0x713925, 0.085)
      }
    }
    if (ferry)
      for (let j = -4; j <= 4; j++)
        g.box([j * 0.2, 1.22 - 0.01 * j * j, 0], [0.22, 0.11, 1.25], j % 2 ? 0x12837c : 0xffb645)
    return new Group().add(g.mesh())
  }
  if (style === 'sun barge' || style === 'net' || style === 'reed') {
    const ferry = style === 'sun barge',
      root = new Group(),
      g = new Batch()
    for (let i = -4; i <= 4; i++) {
      const z = i * (ferry ? 0.098 : 0.073),
        x = 1.19 - 0.018 * i * i
      g.rope(
        [
          [-x, 0.41, z * 0.51],
          [-x * 0.58, 0.078, z],
          [0, 0.041, z],
          [x * 0.58, 0.078, z],
          [x, 0.41, z * 0.51],
        ],
        0.072,
        i % 2 ? 0xcc9147 : 0xf6cb77,
      )
    }
    for (const s of [-1, 1]) {
      g.rope(
        [
          [-1.28, 0.52, 0],
          [-0.66, 0.25, s * 0.37],
          [0.66, 0.25, s * 0.37],
          [1.28, 0.52, 0],
        ],
        0.056,
        ferry ? 0x125575 : 0x805038,
      )
      if (ferry) {
        for (const x of [-0.61, 0.61]) {
          g.rod([x, 0.11, s * 0.32], [x, 1.08, s * 0.32], 0.04, 0xc17a36)
          g.box([x * 0.83, 0.74, s * 0.32], [0.27, 0.64, 0.04], 0x17878d, [0, 0, x * 0.42])
        }
        g.box([0, 0.31, s * 0.41], [1.41, 0.2, 0.08], 0x16657a)
        g.rod([s * 1.17, 0.41, 0], [s * 1.4, 0.84, 0], 0.066, 0xe9a332, 0.038)
        g.ball([s * 1.4, 0.84, 0], [0.087, 0.114, 0.087], 0xffca4e)
      } else {
        g.rod([-0.02, 0.34, s * 0.22], [0.72, 0.05, s * 0.88], 0.025, wood, 0.063)
      }
    }
    if (ferry) {
      for (let j = -4; j <= 4; j++)
        g.box([j * 0.18, 1.07, 0], [0.18, 0.068, 1.02], j % 2 ? 0xffe6ad : 0xc5532b)
      g.box([0, 1.14, 0], [1.67, 0.08, 0.08], 0xffbe44)
    } else {
      for (let i = 0; i < 3; i++)
        g.rod([0.52, 0.11 + i * 0.09, 0], [0.52, 0.2 + i * 0.09, 0], 0.217, i % 2 ? wood : 0xd9a34b)
      if (style === 'net') {
        for (const s of [-1, 1]) g.rod([-0.52, 0.11, s * 0.22], [-0.57, 0.96, s * 0.62], 0.033, wood)
        for (let j = -5; j <= 5; j++) {
          const z = j * 0.11,
            y = 0.61 + 0.011 * j * j
          g.rod([-0.58, 0.15, z * 0.42], [-0.58, y, z], 0.016, linen)
          g.ball([-0.58, y, z], [0.051, 0.051, 0.051], j % 2 ? 0xdb5f33 : 0xffdd85)
        }
        for (let i = 1; i <= 4; i++)
          g.rope(
            [
              [-0.59, 0.18 + i * 0.16, -0.25 - i * 0.077],
              [-0.59, 0.18 + i * 0.1, 0],
              [-0.59, 0.18 + i * 0.16, 0.25 + i * 0.077],
            ],
            0.015,
            linen,
          )
      }
    }
    root.add(g.mesh())
    return root
  }
  const root = rowboat(),
    g = new Batch()
  if (style === 'trawler') {
    for (const s of [-1, 1]) {
      g.rod([-0.64, 0.27, s * 0.26], [-0.64, 1.04, s * 0.48], 0.035, bark)
      g.rod([-0.64, 1.02, s * 0.48], [0.48, 0.29, s * 0.32], 0.024, linen)
      for (let i = 0; i < 7; i++) {
        const x = -0.6 + i * 0.16
        g.rod([x, 0.98 - i * 0.1, s * (0.48 - i * 0.024)], [x, 0.25, s * 0.31], 0.016, teal)
        g.ball([x, 0.29, s * 0.34], [0.072, 0.075, 0.069], i % 2 ? red : linen)
      }
    }
    for (let i = 0; i < 2; i++) {
      g.rod([0.16 + i * 0.35, 0.2, 0], [0.16 + i * 0.35, 0.49, 0], 0.15, wood, 0.18, 10)
      g.rock([0.16 + i * 0.35, 0.54, 0], [0.19, 0.079, 0.084], 0x95c6ca)
    }
    g.rod([-0.64, 1.02, -0.48], [-0.64, 1.02, 0.48], 0.044, wood)
    root.add(g.mesh())
    return root
  }
  if (style === 'longship') {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        g.box([0.24, 0.39 + j * 0.134, s * 0.27], [0.71, 0.13, 0.15], j % 2 ? wood : bark)
      g.rod([0.41, 0.63, s * 0.15], [0.41, 0.63, s * 0.37], 0.104, brass)
      g.rod([-0.89, 0.36, 0], [-0.18, 1.69, s * 0.59], 0.014, linen)
      for (let i = 0; i < 4; i++)
        g.rod([-0.71 + i * 0.32, 0.24, s * 0.27], [-0.42 + i * 0.32, 0.08, s * 0.71], 0.026, wood, 0.045)
    }
    const hull = new Group()
    root.add(g.mesh())
    root.scale.set(1.13, 1.12, 1.46)
    hull.add(root)
    const sail = new Batch()
    sail.rod([-0.18, 0.12, 0], [-0.18, 1.69, 0], 0.042, bark)
    for (let i = -5; i <= 5; i++)
      sail.box(
        [-0.05 - 0.006 * i * i, 1.15, i * 0.145],
        [0.062, 0.91, 0.15],
        Math.abs(i) === 5 ? brass : i % 2 ? teal : linen,
      )
    sail.rod([-0.18, 1.62, -0.91], [-0.18, 1.62, 0.91], 0.042, wood)
    hull.add(sail.mesh())
    return hull
  }
  if (style === 'coaster' || style === 'fishing' || style === 'bream') {
    if (style === 'coaster') {
      // Covered passenger cabin, railings and lanterns.
      for (const s of [-1, 1]) {
        for (let i = -2; i <= 2; i++) g.box([i * 0.24, 0.56, s * 0.26], [0.04, 0.63, 0.04], bark)
        g.box([0, 0.42, s * 0.26], [1, 0.19, 0.04], red)
        g.ball([-0.57, 0.66, s * 0.29], [0.085, 0.14, 0.085], red)
      }
      for (let j = -4; j <= 4; j++)
        g.box([0, 1 - j * j * 0.012, j * 0.097], [1.37, 0.066, 0.12], j % 2 ? 0x364572 : 0x516aa1, [
          0.19 * j,
          0,
          0,
        ])
    } else {
      // The angler keeps the bow open for the cast.
      for (let j = 0; j < 4; j++)
        g.rod([0.25, 0.25 + j * 0.065, 0], [0.25, 0.3 + j * 0.065, 0], 0.18, j % 2 ? 0xdb9952 : linen)
      for (const s of [-1, 1]) g.rod([-0.2, 0.28, s * 0.3], [0.99, 0.16, s * 0.68], 0.027, wood, 0.053)
      if (style === 'fishing') {
        g.rod([-0.29, 0.2, 0], [-0.29, 1.56, 0], 0.04, bark)
        for (let j = -4; j <= 4; j++)
          g.box(
            [-0.32, 1.07, j * 0.11],
            [0.044, 0.82 - Math.abs(j) * 0.103, 0.116],
            j % 2 ? 0x2d8079 : 0x72bcaa,
          )
        g.ball([-0.29, 1.57, 0], [0.1, 0.1, 0.1], red)
      }
    }
    root.add(g.mesh())
    return root
  }
  g.rod([-0.18, 0.12, 0], [-0.18, 1.74, 0], 0.038, bark)
  for (let i = 0; i < 8; i++)
    g.box(
      [-0.19 + 0.13 * sin(i * 0.45), 1.23, -0.52 + i * 0.148],
      [0.045, 0.81, 0.156],
      i % 4 < 2 ? red : linen,
    )
  g.rod([-0.19, 1.67, -0.64], [-0.19, 1.67, 0.64], 0.037, wood)
  root.add(g.mesh())
  return root
}
export function range() {
  const root = new Group(),
    g = new Batch()
  shed(root, -0.09, -0.8, 0.56, true)
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.21,
      z = 0.83 + 0.41 * (1 - Math.abs(i)),
      h = 1.31 - 0.23 * Math.abs(i)
    for (const s of [-1, 1]) g.rod([x + s * 0.4, 0, z], [x, h + 0.29, z], 0.069, bark)
    for (let j = 0; j < 5; j++) {
      const depth = z + j * 0.033
      g.rod(
        [x, h, depth - 0.08],
        [x, h, depth],
        0.53 - j * 0.099,
        j === 0 ? wood : j % 2 ? linen : red,
        0.53 - j * 0.099,
        24,
      )
    }
    g.rod([x, h, z - 0.14], [x, 0.05, z - 0.66], 0.062, wood)
  }
  for (const s of [-1, 1]) {
    post(g, s * 1.59, -0.34, 2.66)
    for (let j = 0; j < 8; j++)
      g.box(
        [s * (1.55 - j * 0.059), 2.16 + j * 0.05, -0.34],
        [0.064, 0.71 - 0.081 * j, 0.051],
        j < 2 ? brass : red,
      )
  }
  root.add(g.mesh())
  return root
}
export function runecart(japan = false) {
  const g = new Batch()
  g.box([0, 0.46, 0], [1, 0.36, 1.17], japan ? red : teal, [0, 0, 0], 0.09)
  for (const y of [0.37, 0.65]) g.box([0, y, 0], [1.05, 0.06, 1.23], brass)
  for (const s of [-1, 1]) {
    for (const z of [-0.42, 0.42]) {
      g.rod([s * 0.46, 0.34, z], [s * 0.651, 0.34, z], 0.324, bark, 0.324, 16)
      g.rod([s * 0.651, 0.34, z], [s * 0.67, 0.34, z], 0.26, brass, 0.26, 16)
      g.rod([s * 0.67, 0.34, z], [s * 0.685, 0.34, z], 0.177, slate)
      g.ball([s * 0.693, 0.34, z], [0.056, 0.087, 0.087], brass)
    }
    g.rope(
      [
        [s * 0.19, 0.68, 0],
        [s * 0.52, 1, 0],
        [s * 0.41, 1.54, 0],
      ],
      0.064,
      brass,
    )
    g.rock([s * 0.41, 1.56, 0], [0.09, 0.17, 0.09], linen)
  }
  g.rock([0, 1.15, 0], [0.33, 0.53, 0.33], japan ? 0xff94be : 0x64ded1, [0, 0.36, 0])
  if (japan) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5
      g.rod(
        [0.13 * cos(a), 0.51 + 0.13 * sin(a), 0.61],
        [0.13 * cos(a), 0.51 + 0.13 * sin(a), 0.66],
        0.085,
        linen,
      )
    }
  } else roundel(g, 0, 0.51, 0.63, 0.227, teal)
  return g.mesh()
}
export function workshop(japan = false) {
  const root = new Group(),
    g = new Batch()
  shed(root, -0.24, -0.56, 0.69, true)
  const cart = runecart(japan)
  cart.position.set(-0.42, 0.02, 1.1)
  root.add(cart)
  for (let i = 0; i < 8; i++)
    g.box(
      [1.17, 0.184 + i * 0.34, -0.53],
      [0.85 - i * 0.036, 0.34, 0.86 - i * 0.035],
      i % 2 ? slate : 0x6a6e71,
      [0, 0.05 * (i % 2), 0],
      0.046,
    )
  for (const h of [2.41, 2.73]) g.box([1.17, h, -0.53], [0.76, 0.11, 0.76], brass)
  for (let i = 0; i < 11; i++)
    g.rock(
      [1.24 + 0.32 * cos(i * 2.4), 0.18 + 0.21 * (i % 3), 1 + 0.33 * sin(i * 2.4)],
      [0.231, 0.233, 0.22],
      i % 3 ? slate : 0x7dccc0,
      [PI * 0.31, i, 0],
    )
  root.add(g.mesh())
  return root
}
