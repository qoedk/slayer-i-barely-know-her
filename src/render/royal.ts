import { flight } from '../data/flight'
import type { Fighter } from '../sim/battle'
import { stairLift } from '../sim/paths'
import { fjordQueen, type QueenDesign } from '../data/queen'
import type { Profile } from '../sim/court'
import * as T from 'three'
import { makeQueen } from './queen'
import { canvasTexture, dice, shadow } from './craft'
import { settings as cfg, type Age, type Point } from '../data/harbour'

function medallion() {
  const map = canvasTexture(512, (ctx) => {
    ctx.translate(256, 256)
    ctx.strokeStyle = '#ffdc78'
    ctx.shadowColor = '#ffc94c'
    ctx.shadowBlur = 15
    const circle = (r: number, w: number) => {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.lineWidth = w
      ctx.stroke()
    }
    circle(217, 5)
    circle(202, 2)
    for (let i = 0; i < 16; i++) {
      ctx.save()
      ctx.translate(0, -217)
      ctx.scale(i % 4 === 0 ? 1 : 0.56, i % 4 === 0 ? 1 : 0.56)
      ctx.fillStyle = '#ffebae'
      ctx.beginPath()
      ctx.moveTo(-12, 0)
      ctx.lineTo(0, -25)
      ctx.lineTo(12, 0)
      ctx.lineTo(0, 25)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      ctx.rotate(Math.PI / 8)
    }
  })
  const m = new T.Mesh(
    new T.PlaneGeometry(2.42, 2.42),
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false }),
  )
  m.position.y = 0.024
  m.rotation.x = -Math.PI * 0.5
  return m
}

export function royal(design: QueenDesign = fjordQueen) {
  const fjord = design.regalia === 'fjord'
  const group = new T.Group(),
    turn = new T.Group()
  const ring = medallion(),
    marker = medallion()
  const shade = shadow(2.18, 2.18, 1)
  shade.position.y = 0.015
  marker.visible = false
  let fabric = ''
  const models = new Map<Age, ReturnType<typeof makeQueen>>()
  const r = dice(89)
  const motes = new Float32Array(84 * 3)
  const star = canvasTexture(64, (ctx) => {
    ctx.translate(32, 32)
    ctx.fillStyle = '#fff5cf'
    ctx.shadowBlur = 9
    ctx.shadowColor = '#ffbf39'
    ctx.beginPath()
    ctx.moveTo(-30, 0)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0, 0, 0, -30)
      ctx.rotate(Math.PI * 0.5)
    }
    ctx.fill()
  })
  const sparks = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({
      color: design.regalia==='japan' ? 0xff91b7 : 0xffe6a3,
      map: star,
      transparent: true,
      size: 11,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  sparks.geometry.setAttribute('position', new T.BufferAttribute(motes, 3))
  sparks.frustumCulled = false
  const orbit = Array.from(
    { length: motes.length / 3 },
    () => [r(0, 6.28), r(0.65, 1.26), r(-0.6, 0.6)] as const,
  )
  let active: ReturnType<typeof makeQueen>,
    age = cfg.initialAge
  group.add(turn, ring, shade, sparks)
  function outfit(a: Age, profile: Profile) {
    const key = profile.gown + profile.wig + profile.beard
    if (key !== fabric) {
      for (const q of models.values())
        q.root.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.geometry.dispose()
            o.material.dispose()
          }
        })
      models.clear()
      fabric = key
    }
    if (active) turn.remove(active.root)
    age = a
    active = models.get(a) ?? makeQueen(a, { ...design, beard: profile.beard, wig: profile.wig })
    if (!models.has(a))
      active.root.traverse((o) => {
        if (!(o instanceof T.Mesh) || o.name === 'court-beard') return
        const colour = o.geometry.getAttribute('color')
        for (let i = 0; i < colour.count; i++) {
          const r = colour.getX(i),
            g = colour.getY(i),
            b = colour.getZ(i)
          if (b > r * 1.27 && g > r * 1.12) {
            if (profile.gown === 'wine') colour.setXYZ(i, b * 2.7, r * 0.68, g * 1.3)
            if (profile.gown === 'aurora') colour.setXYZ(i, g * 2.15, b * 1.14, b * 4.4)
          } else if (fjord && r > g * 4 && g > b * 2.9 && r < 0.6) {
            if (profile.wig === 'silver') colour.setXYZ(i, 0.28 + r, 0.32 + r, 0.39 + r)
            if (profile.wig === 'raven') colour.setXYZ(i, r * 0.05, r * 0.045, r * 0.12)
          }
        }
      })
    models.set(a, active)
    turn.add(active.root)
    shade.scale.setScalar(age === 3 ? 1.38 : 1)
    ring.scale.setScalar(age === 3 ? 1.29 : 1)
    return active.root
  }
  function draw(
    pos: Point,
    t: number,
    walk: number,
    pulse: number,
    yaw: number,
    showcase: number,
    selected: boolean,
    target?: Point,
    passenger?: Fighter,
  ) {
    if (target) {
      marker.position.set(target.x, cfg.height + stairLift(target) + 0.035, target.z)
      marker.scale.setScalar(0.28 + 0.035 * Math.sin(t * 7))
    }
    marker.visible = selected && !!target && !showcase
    ring.visible = selected && !showcase
    shade.visible=!passenger
    group.scale.setScalar(passenger ? 0.771 : 1)
    if (passenger) {
      // The pilots sit on the leading seam. Stand Shah behind them on
      // the high fold of the rug, following its bank and vertical motion.
      const p=passenger.position, q=passenger.path[0]
      const face=q?Math.atan2(q.x-p.x,q.z-p.z):0.55+Math.sin(t*0.72+passenger.id)*0.21
      group.position.set(p.x-0.534*Math.sin(face),cfg.height+stairLift(p)+flight.height+0.497+0.14*Math.sin(t*2.7+passenger.id),p.z-0.534*Math.cos(face))
      yaw=face+cfg.camera.angle
    }
    else if (showcase) group.position.set(0, 0, 0)
    else group.position.set(pos.x, cfg.height + stairLift(pos), pos.z)
    turn.rotation.y = showcase ? yaw : yaw - cfg.camera.angle
    ring.material.opacity = 0.84 + 0.11 * Math.cos(t * 2.7)
    active.animate(t, walk, Math.sin(pulse * Math.PI), pulse)
    sparks.visible = pulse < 1 || age === 3
    if (!sparks.visible) return
    sparks.material.opacity = pulse >= 1 ? 0.76 : Math.sin(pulse * Math.PI)
    orbit.forEach(([theta, d, v], i) => {
      const a = theta + t * 1.6
      const radius = d * (age === 3 ? 1.49 : 1)
      motes[i * 3] = radius * Math.sin(a)
      motes[i * 3 + 1] = pulse >= 1 ? (3 + v * 5 + t * 0.44) % 3.4 : pulse * 3.1 + v
      motes[i * 3 + 2] = radius * Math.cos(a)
    })
    sparks.geometry.setDrawRange(0, pulse >= 1 ? 22 : orbit.length)
    sparks.geometry.getAttribute('position').needsUpdate = true
  }
  return { group, marker, draw, outfit }
}
