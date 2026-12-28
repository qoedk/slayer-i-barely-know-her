import {allegiance,contenders,crownView} from '../sim/crowns'
import {format} from '../i18n/modes'
import { homeX, homeZ } from '../data/realm'

import { saga } from '../i18n/saga'
import { battle } from '../data/battle'
import { warText } from '../i18n/battle'
import { crane } from '../data/crane'
import { landscape,japanMap,roads,deltaMap, atlas, cell, centre, cols, rows, hash } from '../sim/terrain'
import type { State } from '../sim/harbour'
import { visibleOpponent } from '../sim/scouting'
import type { Point } from '../data/harbour'
import { region as r, posts, caches } from '../data/realm'
import { coast } from '../i18n/coast'

const scale = 6,
  pad = 2
const width = (r.east - r.west + pad * 2) * scale,
  height = (r.south - r.north + pad * 2) * scale
const px = (x: number) => (x - r.west + pad) * scale
const py = (z: number) => (z - r.north + pad) * scale
const size = r.unit * scale
export function chartPoint(canvas: HTMLCanvasElement, x: number, y: number) {
  const bounds = canvas.getBoundingClientRect()
  return {
    x: r.west - pad + (width * (x - bounds.left)) / bounds.width / scale,
    z: r.north - pad + (height * (y - bounds.top)) / bounds.height / scale,
  }
}
function paper() {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const g = c.getContext('2d')!
  g.fillStyle = landscape?.chart[3] ?? '#336069'
  g.fillRect(0, 0, width, height)
  for (let i = 0; i < 3200; i++) {
    const u = hash(i, 12) * width,
      v = hash(i, 59) * height
    g.fillStyle = i % 2 ? '#a2cec425' : '#10292e22'
    g.fillRect(u, v, hash(i, 81) * 22 + 3, 1.3)
  }
  // Soften the coast separately from the topographic symbols.
  const mask = document.createElement('canvas')
  mask.width = width
  mask.height = height
  const land = mask.getContext('2d')!
  for (const [i, tile] of atlas.entries()) {
    const p = centre(i)
    if (tile === 'sea' || (tile === 'village' && p.z >= homeZ())) continue
    land.fillStyle = landscape ? landscape.chart[tile === 'forest' ? 1 : tile === 'ridge' ? 2 : 0] : japanMap ? (tile==='forest'?'#628477':tile==='ridge'?'#737589':'#c3c28e') : tile === 'forest' ? '#66825b' : tile === 'ridge' ? '#988258' : deltaMap ? '#e2bb79' : '#bfa669'
    land.beginPath()
    land.arc(px(p.x), py(p.z), 9.2, 0, Math.PI * 2)
    land.fill()
  }
  g.save()
  g.shadowColor = '#9ccabd'
  g.shadowBlur = 14
  g.drawImage(mask, 0, 0)
  g.filter = 'blur(5px)'
  g.drawImage(mask, 0, 0)
  g.restore()
  function shape(x: number, y: number, colour: string, points: number[]) {
    g.fillStyle = colour
    g.beginPath()
    for (let i = 0; i < points.length; i += 2) g.lineTo(x + points[i]!, y + points[i + 1]!)
    g.fill()
  }
  for (const [i, tile] of atlas.entries()) {
    const p = centre(i)
    const u = px(p.x) + hash(i, 87) * 7 - 3,
      v = py(p.z) + hash(i, 17) * 7 - 3
    if (tile === 'forest' || (tile === 'village' && p.z < homeZ() - 10 && p.x < homeX() + 12)) {
      if (landscape && (landscape.tree === 'olive' || landscape.tree === 'kapok')) {
        const olive = landscape.tree === 'olive'
        g.fillStyle = '#503c32'
        g.fillRect(u-1,v,2,7)
        g.fillStyle = olive ? '#586737' : '#173e38'
        g.beginPath()
        g.ellipse(u,v-2,7,5,0,0,2*Math.PI)
        g.fill()
        g.fillStyle = olive ? '#a7af62' : '#458967'
        g.beginPath()
        g.ellipse(u-1,v-4,5,3,0,0,2*Math.PI)
        g.fill()
        continue
      }
      if(landscape?.tree==='flame' || ((japanMap || landscape?.tree==='cedar') && hash(i,35)<.52)){
        g.fillStyle='#753e4d'
        g.fillRect(u-1,v,2,7)
        for(const [x,y] of [[-4,0],[4,0],[0,-4]] as const){
          g.fillStyle=landscape?.tree==='flame'?(y?'#ffae43':'#c94327'):y?'#ffced2':'#da8297'
          g.beginPath();g.arc(u+x,v+y,5,0,Math.PI*2);g.fill()
        }
        continue
      }
      const h = hash(i, 31) * 3
      shape(u, v, '#3c3225', [-1, 3, -1, 8, 1, 8, 1, 3])
      for (let j = 0; j < 3; j++) {
        const w = 6 - j * 1.35
        shape(u, v - j * 4, '#1b483f', [-w, 6, 0, -3 - h, w, 6])
        shape(u, v - j * 4, '#5d8459', [-w, 6, 0, -3 - h, 0, 4])
      }
    } else if (tile === 'ridge' && i % 2) {
      shape(u, v, '#6b5b42', [-13, 7, 0, -14, 15, 7])
      shape(u, v, '#d7bd85', [-13, 7, 0, -14, 2, 3])
      shape(u, v, landscape?.tree === 'pine' ? '#f5ffff' : '#f1e4ba', [-6, -4, 0, -14, 6, -5, 1, -7, -1, -4])
    }
  }
  for (const trail of roads) {
    g.beginPath()
    for (const [x, z] of trail) g.lineTo(px(x), py(z))
    g.lineJoin = 'round'
    g.strokeStyle = '#8c632f'
    g.lineWidth = 5
    g.stroke()
    g.strokeStyle = '#e1bb73'
    g.lineWidth = 2.8
    g.stroke()
  }
  if(japanMap)for(const bridge of crane.bridges){
    const x=px(bridge.x),y=py(bridge.z)
    g.fillStyle='#702739';g.fillRect(x-30,y-7,60,14)
    g.fillStyle='#fbbe78';g.fillRect(x-30,y-3,60,6)
    for(const side of [-26,26])g.fillRect(x+side-2,y-9,4,18)
  }
  for (let i = 0; i < 46000; i++) {
    g.fillStyle = i % 2 ? '#35271216' : '#ffffde13'
    g.fillRect(hash(i, 93) * width, hash(i, 18) * height, 1 + hash(i, 2) * 4, 1.7)
  }
  return c
}
export function cartographer() {
  const base = paper()
  const memory = document.createElement('canvas')
  memory.width = cols
  memory.height = rows
  const fog = memory.getContext('2d')!
  const mist = fog.createImageData(cols, rows)
  const mini = document.createElement('canvas')
  mini.width = width
  mini.height = height
  let last = -1,
    previous: HTMLCanvasElement | undefined,
    big = false
  return (canvas: HTMLCanvasElement, s: State, corners: Point[], expanded: boolean, group: number[], goals?: {p:Point;held:boolean;contested:boolean;name:string}[]) => {
    if (previous === canvas && big === expanded && s.tick - last < 2) return
    previous = canvas
    big = expanded
    last = s.tick
    const g = mini.getContext('2d')!
    g.drawImage(base, 0, 0)
    for (let i = 0; i < s.chart.length; i++) {
      const n = i * 4
      mist.data[n] = 14
      mist.data[n + 1] = 30
      mist.data[n + 2] = 36
      mist.data[n + 3] = s.chart[i] === 255 ? 0 : s.chart[i] ? 64 : 131
    }
    fog.putImageData(mist, 0, 0)
    g.drawImage(memory, size / 2, size / 2, cols * size, rows * size)
    const factor = expanded ? 1 : 2.6
    function dot(p: Point, radius: number, colour: string) {
      g.beginPath()
      g.arc(px(p.x), py(p.z), radius * factor, 0, Math.PI * 2)
      g.fillStyle = colour
      g.fill()
      g.lineWidth = factor * 1.6
      g.strokeStyle = '#0c2629'
      g.stroke()
    }
    function label(p: Point, text: string, colour: string, dy: number) {
      if (!expanded) return
      g.font = 'bold 22px Georgia'
      g.textAlign = 'center'
      g.fillStyle = colour
      g.strokeStyle = '#17272a'
      g.lineWidth = 5
      g.strokeText(text, px(p.x), py(p.z) + dy)
      g.fillText(text, px(p.x), py(p.z) + dy)
    }
    function flag(p: Point, colour: string) {
      g.save()
      g.translate(px(p.x), py(p.z) - (expanded ? 11 : 0))
      g.scale(factor, factor)
      g.beginPath()
      g.moveTo(-2, 4)
      g.lineTo(-2, -28)
      g.lineTo(23, -28)
      g.lineTo(16, -19)
      g.lineTo(23, -11)
      g.lineTo(1, -11)
      g.lineTo(1, 4)
      g.closePath()
      g.strokeStyle = '#132226'
      g.lineWidth = 5
      g.stroke()
      g.fillStyle = colour
      g.fill()
      g.lineWidth = 1.2
      g.strokeStyle = '#ffdea2'
      g.stroke()
      g.restore()
    }
    if (expanded) {
      g.save()
      g.translate(79, 75)
      const ink = '#e5c181'
      for (const radius of [34, 38]) {
        g.beginPath()
        g.arc(0, 0, radius, 0, Math.PI * 2)
        g.strokeStyle = ink
        g.lineWidth = 1.2
        g.stroke()
      }
      for (let i = 0; i < 8; i++) {
        g.rotate(Math.PI * 0.25)
        const height = i % 2 ? 46 : 27
        g.beginPath()
        g.moveTo(-7, -6)
        g.lineTo(0, -height)
        g.lineTo(7, -6)
        g.closePath()
        g.fillStyle = '#153336'
        g.fill()
        g.stroke()
        g.beginPath()
        g.moveTo(0, -6)
        g.lineTo(0, -height)
        g.lineTo(7, -6)
        g.fillStyle = ink
        g.fill()
      }
      g.beginPath()
      g.arc(0, 0, 5, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    if (expanded)
      for (const v of s.nodes)
        if (s.chart[cell(v)] && v.amount)
          dot(v, 4, { ore: '#d6e5fa', timber: '#50d38d', grain: '#ffda58' }[v.kind])
    for (const [i, p] of posts.entries()) {
      const fort = s.forts[i]!
      if (expanded) {
        g.save()
        g.translate(px(p.x), py(p.z))
        g.fillStyle = '#453826'
        g.strokeStyle = '#132226'
        g.lineWidth = 3
        g.beginPath()
        g.rect(-19, -8, 37, 15)
        g.stroke()
        g.fill()
        for (const x of [-15, 15]) {
          g.fillStyle = '#cbab6a'
          g.fillRect(x - 5, -10, 10, 16)
          g.fillStyle = '#3e2920'
          g.fillRect(x - 1, -7, 3, 7)
          g.beginPath()
          g.moveTo(x - 8, -10)
          g.lineTo(x, -19)
          g.lineTo(x + 8, -10)
          g.fillStyle = fort.banner ? '#4edebe' : '#a83931'
          g.fill()
        }
        g.restore()
      }
      flag(p, fort.banner ? '#4edebe' : '#dc473a')
      label(
        p,
        s.war.refuge === i ? saga.refuge : (fort.rival ? saga.rival + ' ' : '') + coast.names[i]!,
        fort.banner ? '#aaeadc' : '#ffe6c4',
        54,
      )
      if (!fort.banner && s.chart[cell(fort.guard)] === 255) dot(fort.guard, 5, '#ff553a')
    }
    for (const [i, p] of caches.entries()) if (!s.taken[i] && s.chart[cell(p)]) dot(p, 7, '#ffab35')
    if (s.war.crown) {
      dot(s.war.crown, 8, '#ffcb36')
      label(s.war.crown, saga.missingCrown, '#ffe79d', -20)
    }
    for (const t of s.realm.towns)
      // A new outpost only shows on the map once someone has seen it.
      if (t.hp && (!t.outpost || s.memory[cell(t)])) {
        for (const u of t.army)
          if (t.ally || s.chart[cell(u.position)] === 255) dot(u.position, 3, t.ally ? '#59cdab' : '#ff8480')
        flag(t, t.ally ? '#59cdab' : '#b22349')
        dot(t, 6, t.ally ? '#59cdab' : '#ff8480')
      }
    for (const v of s.realm.ships) dot(v, 4, '#a6efff')
    for (const v of s.war.town.ships) if (s.chart[cell(v)] === 255) dot(v,4,'#ed7556')
    const won = s.captured
    const seat = battle.camera
    g.save()
    g.translate(px(seat.x), py(seat.z))
    g.scale(factor, factor)
    g.lineWidth = 4
    g.strokeStyle = '#1b1d21'
    g.fillStyle = won ? '#46c9b6' : s.war.town.hall ? '#b4244c' : '#726b66'
    g.beginPath()
    g.moveTo(-14, 6)
    for (const [x, y] of [
      [-19, -18],
      [-8, -10],
      [0, -24],
      [8, -10],
      [19, -18],
      [14, 6],
    ] as const)
      g.lineTo(x, y)
    g.closePath()
    g.stroke()
    g.fill()
    g.strokeStyle = '#ffdc97'
    g.lineWidth = 1.6
    g.stroke()
    g.restore()
    label(seat, warText.town, won ? '#acf1d2' : s.war.town.hall ? '#ffb4a3' : '#c6bdb0', -38)
    const lead = s.war.army.find((a) => a.path.length)
    if (lead) {
      g.beginPath()
      for (const p of [lead.position, ...lead.path]) g.lineTo(px(p.x), py(p.z))
      g.setLineDash([6, 4])
      g.strokeStyle = '#6bfafa'
      g.lineWidth = 2.8 * factor
      g.stroke()
      g.setLineDash([])
    }
    if (expanded) for (const site of s.sites) dot(site, 3.8, '#e1c077')
    for (const u of s.war.guards) if (visibleOpponent(s, u) && (expanded || u.raid)) dot(u.position, u.raid ? 7 : 4, '#ff553a')
    for (const u of s.war.army) dot(u.position, 5, '#77f9f0')
    if(s.war.ruse.tower)dot(s.war.ruse.tower,6,'#ffd3e3')
    if(s.war.enemyRuse.tower && s.chart[cell(s.war.enemyRuse.tower)]===255)dot(s.war.enemyRuse.tower,6,'#ff553a')
    flag(r.home, '#36c1ae')
    label(r.home, coast.local, '#fff1c8', -52)
    for (const w of s.workers)
      dot(w.position, group.includes(w.id) ? 5 : 3.4, group.includes(w.id) ? '#ffffd9' : '#60ded1')
    const destination = s.path.at(-1)
    if (destination) {
      g.beginPath()
      for (const p of [s.position, ...s.path]) g.lineTo(px(p.x), py(p.z))
      g.setLineDash([6, 4])
      g.strokeStyle = '#ffdd70'
      g.lineWidth = 2.8 * factor
      g.stroke()
      g.setLineDash([])
    }
    if (s.war.yrsa.hp) dot(s.position, 7, '#ffdd72')
    g.beginPath()
    for (const p of corners) g.lineTo(px(p.x), py(p.z))
    g.closePath()
    g.lineWidth = 2.5 * factor
    g.strokeStyle = '#fff0c8'
    g.stroke()
    if(s.contest){
      const people=contenders(s)
      for (const c of s.contest.crowns) {
        const status=c.state.status
        if(status==='retired')continue
        const {live,at}=crownView(s,c,'player',people)
        const side=allegiance(s,c.owner)
        const colour=side==='player'?'#78ffde':side==='rival'?'#ff8b76':'#bfb5ff'
        g.save()
        g.translate(px(c.stand.x),py(c.stand.z))
        g.scale(factor,factor)
        g.lineWidth=3
        g.strokeStyle='#142d39'
        g.fillStyle=colour
        g.fillRect(-10,1,20,7)
        g.strokeRect(-10,1,20,7)
        g.restore()
        g.save()
        g.translate(px(at.x),py(at.z))
        g.scale(factor,factor)
        g.strokeStyle='#17282a'
        g.fillStyle=live||status==='home'?'#ffdf77':'#ccc'
        g.lineWidth=3
        g.beginPath()
        if(status==='dropped'){
          g.moveTo(0,-14);g.lineTo(13,0);g.lineTo(0,14);g.lineTo(-13,0)
        }else if(status==='carried'){
          g.moveTo(-14,-11);g.lineTo(14,-11);g.lineTo(0,13)
        }else{
          g.moveTo(-10,1);g.lineTo(-14,-15);g.lineTo(-6,-9);g.lineTo(0,-19)
          g.lineTo(6,-9);g.lineTo(14,-15);g.lineTo(10,1)
        }
        g.closePath()
        g.fill()
        g.stroke()
        g.restore()
        label(at,format.state[status]+(!live&&status!=='home'?' · '+format.last:''),colour,31)
      }
    }
    if (goals?.length) {
      for (const [i,goal] of goals.entries()) {
        const {p,held,contested,name}=goal
        const hue=held?'#84f7c9':contested?'#ffac80':'#ffe49e'
        g.save()
        g.translate(px(p.x),py(p.z))
        g.scale(factor,factor)
        g.beginPath()
        g.moveTo(0,-12)
        g.lineTo(11,0)
        g.lineTo(0,12)
        g.lineTo(-11,0)
        g.closePath()
        g.fillStyle=hue
        g.fill()
        g.strokeStyle='#25132f'
        g.lineWidth=2.2
        g.stroke()
        g.textAlign='center'
        g.font='bold 14px sans-serif'
        g.fillStyle='#25132f'
        g.fillText(String(i+1),0,5)
        g.restore()
        if(expanded)label(p,name,hue,i%2?34:-25)
      }
    }
    const ctx = canvas.getContext('2d')!
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.drawImage(mini, 0, 0)
  }
}
