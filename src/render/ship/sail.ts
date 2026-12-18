
import * as T from 'three'
import { Shipyard, type Point, fabric, tar, hemp, red, ivory, pine, gold, tau } from './yard'
import { railHeight, railWidth } from './hull'

function weave(style: string) {
  const panel = document.createElement('canvas')
  panel.width = 1152
  panel.height = 768
  const ctx = panel.getContext('2d')!
  const cream = '#ffe6bc',
    brick = '#af4135',
    amber = '#e5a545',
    ink = '#233f48'
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle =
      style==='lilypad'?'#477926':style==='skyLens'?'#5530a5':style==='steelTug'?'#38353c':style==='cog'?'#214da5':style==='nautilus'?'#008e91':style==='trireme'?'#772da0':style==='sambuk'?'#007e88':style==='dugout'?'#9a3823':style==='umiak'?'#086388':style==='riverBarge'?'#ae173e':style==='felucca'?'#08756a':style==='triremeRace'?'#983421':style==='reedRaft'?'#c6372e':style==='riverPirogue'?'#342789':style==='dhow'?i%2?'#9c1c55':'#bc2761':style === 'junk' ? '#ac2520' : style === 'canoe'
        ? i % 2
          ? '#096964'
          : '#158879'
        : style === 'coaster'
          ? cream
          : style === 'sun barge'
            ? i === 0 || i === 8
              ? '#155379'
              : cream
            : i % 2
              ? cream
              : brick
    ctx.fillRect(i * 128, 0, 128, 768)
    const pleat = ctx.createLinearGradient(i * 128, 0, i * 128 + 128, 0)
    pleat.addColorStop(0, 'rgba(63,20,7,.35)')
    pleat.addColorStop(0.21, 'rgba(255,244,197,.1)')
    pleat.addColorStop(0.82, 'rgba(255,244,197,0)')
    pleat.addColorStop(1, 'rgba(63,20,7,.08)')
    ctx.fillStyle = pleat
    ctx.fillRect(i * 128, 0, 128, 768)
    ctx.fillStyle = 'rgba(70,38,12,.35)'
    for (let y = 0; y < 768; y += 14) ctx.fillRect(i * 128 + 6, y, 2, 8)
  }
  ctx.strokeStyle = amber
  ctx.lineWidth = 7
  ctx.strokeRect(17, 17, 1118, 734)
  ctx.strokeStyle = '#73361d'
  ctx.lineWidth = 3
  ctx.strokeRect(26, 26, 1100, 716)
  ctx.translate(576, 397)
  if(style==='cog'){
 for(let j=0;j<3;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/3)}
 }else if(style==='nautilus'){
 for(let j=0;j<8;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/8)}
 }else if(style==='trireme'){
 for(let j=0;j<12;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/12)}
 }else if(style==='sambuk'){
 for(let j=0;j<9;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/9)}
 }else if(style==='dugout'){
 for(let j=0;j<10;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/10)}
 }else if(style==='umiak'){
 for(let j=0;j<11;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/11)}
 }else if(style==='riverBarge'){
 for(let j=0;j<12;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/12)}
 }else if(style==='felucca'){
 for(let j=0;j<13;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/13)}
 }else if(style==='triremeRace'){
 for(let j=0;j<14;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/14)}
 }else if(style==='reedRaft'){
 for(let j=0;j<15;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/15)}
 }else if(style==='steelTug'){
 ctx.fillStyle=amber
 for(let j=-1;j<=1;j++)ctx.fillRect(j*97-32,-155+48*Math.abs(j),64,290-48*Math.abs(j))
 }else if(style==='lilypad'||style==='skyLens'){
 ctx.fillStyle=style==='lilypad'?cream:'#8bfbff'
 const n=style==='lilypad'?18:5
 for(let j=0;j<n;j++){ctx.beginPath();ctx.ellipse(0,116,style==='lilypad'?13:45,92,0,0,tau);ctx.fill();ctx.rotate(tau/n)}
 }else if(style==='riverPirogue'){
 for(let j=0;j<16;j++){ctx.fillStyle=amber;ctx.beginPath();ctx.ellipse(0,104,38,132,0,0,tau);ctx.fill();ctx.rotate(tau/16)}
 }else if(style==='dhow'){
 for(let j=0;j<12;j++){ctx.fillStyle=j%2?amber:cream;ctx.beginPath();ctx.ellipse(0,122,42,128,0,0,tau);ctx.fill();ctx.rotate(tau/12)}
 ctx.fillStyle='#146e76';ctx.beginPath();ctx.arc(0,0,64,0,tau);ctx.fill()
 }else if(style==='junk'){
 ctx.fillStyle=amber
 ctx.beginPath();ctx.arc(0,0,215,0,tau);ctx.fill()
 ctx.fillStyle=brick
 ctx.beginPath();ctx.arc(50,-34,163,0,tau);ctx.fill()
 for(let j=1;j<7;j++)ctx.fillRect(-576,j*110-397,1152,14)
 }else if (style === 'canoe') {
    ctx.fillStyle = amber
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(-57, -240, 114, 111)
      ctx.rotate(tau / 8)
    }
    ctx.fillStyle = cream
    ctx.fillRect(-66, -66, 132, 132)
  } else if (style === 'coaster') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.ellipse(0, -143, 74, 108, 0, 0, tau)
      ctx.fill()
      ctx.rotate(tau / 5)
    }
    ctx.fillStyle = brick
    ctx.beginPath()
    ctx.arc(0, 0, 51, 0, tau)
    ctx.fill()
  } else if (style === 'sun barge') {
    ctx.fillStyle = '#c15017'
    ctx.beginPath()
    ctx.arc(0, 0, 124, 0, tau)
    ctx.fill()
    ctx.strokeStyle = amber
    ctx.lineWidth = 15
    ctx.stroke()
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? '#155379' : amber
      ctx.fillRect(-10, 156, 20, i % 2 ? 62 : 95)
      ctx.rotate(tau / 24)
    }
  } else {
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = ink
    ctx.fillRect(-142, -142, 284, 284)
    ctx.lineWidth = 10
    ctx.strokeStyle = cream
    ctx.strokeRect(-152, -152, 304, 304)
    ctx.strokeStyle = amber
    ctx.strokeRect(-133, -133, 266, 266)
    ctx.rotate(-Math.PI / 4)
    ctx.beginPath()
    ctx.moveTo(-94, -47)
    ctx.lineTo(-45, 0)
    ctx.lineTo(0, -95)
    ctx.lineTo(45, 0)
    ctx.lineTo(94, -47)
    ctx.lineTo(62, 43)
    ctx.lineTo(-62, 43)
    ctx.closePath()
    ctx.fillStyle = cream
    ctx.fill()
    ctx.fillStyle = amber
    ctx.fillRect(-58, 56, 116, 12)
    ctx.rotate(Math.PI / 4)
    ctx.fillRect(-14, -14, 28, 28)
  }
  ctx.resetTransform()
  ctx.fillStyle = 'rgba(65,30,7,.075)'
  for (let i = 0; i < 1152; i += 4) ctx.fillRect(i, 0, 1.3, 768)
  for (let i = 0; i < 768; i += 4) ctx.fillRect(0, i, 1152, 1.3)

  const tex = new T.CanvasTexture(panel)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function rig(yard: Shipyard, style = 'longship') {
  const angle = 0.52
  const toShip = (x: number, y: number, z: number): Point => [
    x * Math.cos(angle) - z * Math.sin(angle),
    y,
    z * Math.cos(angle) + x * Math.sin(angle),
  ]
  const yardarm = (u: number) => toShip(4.65 * (u - 0.5), 4.97 - 0.31 * (u - 0.5), 0.17)
  const sail = (u: number, v: number, gust = 0): Point => {
    const billow = Math.sin(v * Math.PI)
    const centre = Math.sin(u * Math.PI)
    const edge = 4.65 + 0.54 * (1 - v) + 0.14 * billow
    const fold = 0.037 * Math.cos(u * 9 * tau) * (1 - 0.65 * v)
    // Pin all four edges to the lines while the centre of the sail catches wind.
    const lift = gust * billow * centre
    return toShip(
      edge * (u - 0.5),
      1.53 + 3.35 * v - 0.31 * (u - 0.5) + 0.37 * centre * (1 - v) ** 3 + 0.06 * lift,
      0.17 +
        0.52 * billow +
        0.42 * centre * (1 - v) +
        0.18 * (1 - v) -
        fold +
        lift * (0.22 + 0.05 * Math.sin(u * tau * 2 + v * tau)),
    )
  }
  yard.spar([0, 0.27, 0], [0, 5.51, 0], 0.124, pine, 0.064, false, 12)
  yard.spar([0, 0.35, 0], [0, 0.64, 0], 0.21, tar, 0.18)
  yard.spar([0, 5.46, 0], [0, 5.58, 0], 0.092, gold, 0.079, true)
  yard.place(new T.IcosahedronGeometry(0.096, 1), gold, [0, 5.57, 0], true)
  yard.spar(yardarm(-0.067), yardarm(1.067), 0.072, tar, 0.072)
  for (const u of [-0.067, 1.067]) yard.place(new T.IcosahedronGeometry(0.092, 1), gold, yardarm(u), true)
  for (let i = 0; i <= 9; i++) {
    const u = i / 9
    const [x, y, z] = yardarm(u)
    yard.curl(
      [
        [x, y - 0.128, z + 0.027],
        [x, y + 0.01, z + 0.092],
        [x, y + 0.082, z],
        [x, y + 0.005, z - 0.092],
        [x, y - 0.128, z - 0.027],
      ],
      0.022,
      hemp,
    )
  }
  const calm = fabric(54, 16, sail)
  const filled = fabric(54, 16, (u, v) => sail(u, v, 1))
  calm.morphAttributes.position = [filled.getAttribute('position')]
  calm.morphAttributes.normal = [filled.getAttribute('normal')]
  const cloth = new T.Mesh(
    calm,
    new T.MeshStandardMaterial({
      map: weave(style),
      side: T.DoubleSide,
      roughness: 0.93,
    }),
  )
  cloth.name = 'royal-ensign'
  cloth.castShadow = cloth.receiveShadow = true
  yard.group.add(cloth)
  for (const edge of [0, 1]) {
    const sign = edge * 2 - 1
    yard.curl(
      Array.from({ length: 9 }, (_, i) => sail(edge, i / 8)),
      0.02,
      hemp,
    )
    yard.spar([0, 5.27, 0], yardarm(edge === 0 ? 0.12 : 0.88), 0.016, hemp)
    yard.curl(
      [yardarm(edge === 0 ? -0.05 : 1.05), [sign * 2.98, 3.14, sign * 0.64], [sign * 3.28, 1.33, 0]],
      0.021,
      tar,
    )
    const x = sign * 2.79
    yard.spar(sail(edge, 0), [x, railHeight(x), sign * railWidth(x)], 0.017, tar)
  }
  for (const k of [-0.28, 0.32]) {
    yard.spar([0, 4.35, 0], [k, railHeight(k), -railWidth(k)], 0.019, tar)
  }
  yard.curl(
    Array.from({ length: 19 }, (_, i) => sail(i / 18, 0)),
    0.019,
    hemp,
    false,
    24,
  )
  const pennant = (u: number, v: number): Point => [
    u * 1.5,
    5.38 + 0.09 * Math.sin(u * tau) + (v - 0.5) * 0.24 * (1 - u),
    0.115 * Math.sin(u * tau),
  ]
  yard.place(fabric(16, 1, pennant), red)
  yard.curl(
    Array.from({ length: 12 }, (_, i) => pennant(i / 11, 0.96)),
    0.012,
    ivory,
  )
}
