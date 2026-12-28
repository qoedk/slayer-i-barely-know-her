import { finishes } from '../data/wardrobe'
import type { Gown } from '../sim/court'
import { plasma } from './queen/plasma'
import { gardener, meadow, meadowLegend, polly } from './queen/meadow'
import { dee } from './queen/motherboard'
import { bonnet, franceRobe, franceSilk, franceColours, franceLegend } from './queen/france'
import { cheekFins, fins, atlantisRobe, atlantisSilk, atlantisColours, atlantisLegend } from './queen/atlantis'
import { curls, greeceRobe, greeceSilk, greeceColours, greeceLegend } from './queen/greece'
import { veil, persiaRobe, persiaSilk, persiaColours, persiaLegend } from './queen/persia'
import { autumn, woodlandRobe, woodlandSilk, woodlandColours, woodlandLegend } from './queen/woodland'
import { hoodTrim, arcticRobe, arcticSilk, arcticColours, arcticLegend } from './queen/arctic'
import { kokoshnik, rusRobe, rusSilk, rusColours, rusLegend } from './queen/rus'
import { diademBraid, moroccoRobe, moroccoSilk, moroccoColours, moroccoLegend } from './queen/morocco'
import { eaglePlume, amazonsRobe, amazonsSilk, racer, amazonsLegend } from './queen/amazons'
import { plumeBand, andesRobe, andesSilk, andesColours, andesLegend } from './queen/andes'
import { turbanFold, maliRobe, maliSilk, maliColours, maliLegend } from './queen/mali'
import { companions } from './queen/companions'
import { blankQueen, type QueenDesign } from '../data/queen'
import { dragon } from './queen/dragon'
import { phoenix, chinaRobe, chinaSilk, chinaColours } from './queen/china'
import { peacock,jasmine, indiaRobe, indiaSilk, indiaColours } from './queen/india'
import { coils,cotton,mantle,monarch,wrap } from './queen/mexicana'
import { brocade, pins, robe, silk } from './queen/japan'
import { crown, bobCut, coronation, deltaSilk } from './queen/horizon'
import { Group } from 'three'
import { identities } from '../data/queenIdentity'
import { performances } from './queen/performance'
import { tailor } from './queen/tailoring'
import { visage } from './queen/face'
import { bodice, braid, skirt } from './queen/gown'
import { coronet, fur, fleet } from './queen/regalia'
import { Sculpt, cream, glint, gold, jewel, teal, type Era, type P } from './queen/sculpt'

function hand(g: Sculpt, s: number, age: Era, hip: boolean, [x, y, z]: P, skin: number, tilt=0, paired=false, gloved=false) {
  const pointing = age === 1
  // Local hand frame. The same fingers can rest on the waist or turn palm up.
  function at(i: number, j: number, k: number): P {
    if (hip) return [x - s * i, y + j - 0.32 * i, z + k + 0.64 * i]
    if (tilt) {
      const t=i
      i=t*Math.cos(tilt)-k*Math.sin(tilt)
      k=t*Math.sin(tilt)+k*Math.cos(tilt)
    }
    if (pointing) return [x + s * j, y + i, z + k + 0.17 * i]
    return [x + s * i * 0.83 + j * 0.56, y + k + i * 0.33 + 0.47 * j, z - j + i * 0.56]
  }
  g.ball(
    at(2.12, 0, 0),
    hip ? [3.29, 2.34, 1.53] : pointing ? [2.36, 3.06, 1.75] : [3.56, 1.54, 2.67],
    skin,
    15,
    s * 0.3,
  )
  for (let i = 0; i < 4; i++) {
    const j = i - 1.5
    const l = pointing && i === 3 ? 9.47 : 7.96 - 0.38 * Math.abs(j) - 0.27 * i
    const curl = pointing && i !== 3 && !(paired && i === 2)
    const tip = at(curl ? 4.3 : l, j * 1.41, curl ? 2.54 : hip ? 0.91 : 1.55)
    g.line(
      [
        at(2.42, j * 1.19, 0),
        at(4.76, j * 1.26, 0.39),
        at(curl ? 5.4 : l - 0.85, j * 1.32, curl ? 1.54 : 1.15),
        tip,
      ],
      [0.75, 0.65, 0.56, 0.45],
      skin,
      8,
      7,
    )
    g.ball(tip, [0.46, 0.46, 0.47], skin, 7)
    if (!curl && !gloved)
      g.ball(
        at(l - 0.18, j * 1.41, hip ? 1.27 : 1.88),
        hip ? [0.47, 0.31, 0.16] : [0.44, 0.14, 0.27],
        0xb52739,
        7,
      )
    if (i === 2 && age > 0) {
      g.ball(at(4.16, j * 1.21, 0.34), [0.84, 0.77, 0.82], gold, 9)
      g.ball(at(4.2, j * 1.21, 1.06), [0.48, 0.41, 0.45], glint, 7)
    }
  }
  g.line([at(0.92, 1.59, 0), at(2.42, 2.68, 0.74), at(4.25, 3.49, 1.37)], [1.09, 0.84, 0.59], skin, 9)
  g.ball(at(4.25, 3.49, 1.37), [0.59, 0.59, 0.59], skin, 8)
}

function gesturingArm(regalia: QueenDesign['regalia'], age: Era, side: number) {
  const lead = identities[regalia]?.lead?.[age] ?? (age === 2 ? -1 : 1)
  return lead === 0 || lead === side
}

function sleeve(upper: Group, s: number, age: Era, skin: number, regalia: QueenDesign['regalia'], dye?: number): { arm: Group; palm?: Group; wrist: P } {
  if (regalia === 'amazons') return racer(upper, s, age, skin, dye)
  const g = new Sculpt()
  const horizon = regalia === 'horizon'
  const hip = !gesturingArm(regalia, age, s)
  const shape=identities[regalia]
  const [flare,reach,lift,tilt,volume]=shape?.gesture ?? [0,0,0,0,1]
  const shoulder: P = [s * 13 * (shape?.figure[0]??1), 74, 0]
  const elbow: P = hip ? [s * (24+flare), 64, 1.2] : [s * (23+flare), 66+.36*lift, 8]
  const wrist: P = hip ? [s * 18.6 * (shape?.figure[1]??1), 61, 13*(shape?.figure[5]??1)] :
    age === 3 ? [s * (33+reach), 81+lift, 12] : [s * (26+reach), 71+lift, 17]
  const cloth = dye ?? (regalia === 'fae' ? meadow[age] : regalia === 'mali' ? maliColours[age] :
    regalia === 'andes' ? andesColours[age] :
    regalia === 'morocco' ? moroccoColours[age] :
    regalia === 'rus' ? rusColours[age] :
    regalia === 'arctic' ? arcticColours[age] :
    regalia === 'woodland' ? woodlandColours[age] :
    regalia === 'persia' ? persiaColours[age] :
    regalia === 'greece' ? greeceColours[age] :
    regalia === 'atlantis' ? atlantisColours[age] :
    regalia === 'france' ? franceColours[age] :
    regalia === 'india' ? indiaColours[age] :
    regalia === 'china' ? chinaColours[age] :
    regalia === 'mexicana'
      ? cotton[age]
      : regalia === 'japan'
        ? brocade[age]
        : horizon
          ? gold
          : age === 0
            ? cream
            : teal)
  g.line([shoulder, [s * (20+flare), 70, 2], elbow], [5.28*volume, 5.51*volume, 4.26*volume], cloth, 17, 9, 0.036)
  g.ball(elbow, [4.31*volume, 4.2*volume, 4.23*volume], cloth, 13)
  const fore = (f: number): P => elbow.map((a, i) => a + (wrist[i]! - a) * f) as P
  const glove = regalia === 'rus' ? cream : skin
  g.line([elbow, fore(0.49), wrist], [3.58, 3.34, 2.12], glove, 14, 9)
  g.ball(wrist, [2.16, 2.14, 2.3], glove, 10)
  g.line([elbow, fore(0.27), fore(0.51)], [4.42, 4.89, 5.21], cloth, 16, 8, 0.044)
  g.line([fore(0.42), fore(0.52), fore(0.56), fore(0.54)], [5.23, 5.41, 4.41, 2.5], age ? gold : cream, 17, 7)
  if (horizon) {
    for (let n = 0; n < 4; n++) {
      const f = 0.63 + 0.07 * n
      g.line([fore(f), fore(f + 0.07)], 3.28 - n * 0.13, n % 2 ? gold : 0x156989, 16, 2)
    }
  } else if (age > 0) {
    for (let i = 0; i < 3; i++) {
      const t = 0.74 + 0.064 * i
      g.line([fore(t), fore(t + 0.061)], [3.24, 3.19], i % 2 ? glint : gold, 14, 1)
    }
    const p = fore(0.85)
    jewel(g, [p[0], p[1] + 1.02, p[2] + 2.78], 1.09)
    // The loose outer sleeve falls in a point beneath the elbow.
    const drape = (u: number, v: number): P => {
      const w = fore(0.55 * u)
      return [
        w[0] + s * (4.2 - 4.1 * v + 0.89 * Math.cos(u * 6) - 2.9 * u * u),
        w[1] - v * (19.65 - 4.5 * u) + Math.sin(u * 6) * 1.24 * v,
        w[2] - 5 + u * 7.7 - 5 * v * v,
      ]
    }
    g.surface(16, 6, drape, cloth, false, s > 0)
    g.line(
      Array.from({ length: 13 }, (_, j) => drape(j / 12, 1)),
      0.53,
      gold,
      6,
      14,
    )
    g.line([drape(1, 0), drape(1, 0.5), drape(1, 1)], 0.5, cream, 6)
    g.surface(
      9,
      8,
      (u, v) => {
        const p = drape(1, v)
        return [p[0] - s * u * 4.8, p[1] + u * v * 4, p[2] - 0.2 - u * u * 3]
      },
      cream,
      false,
      s < 0,
    )
  }
  const fingers = !hip && performances[regalia]?.wrist ? new Sculpt() : g
  hand(fingers, s, age, hip, wrist, glove, tilt, regalia === 'china', regalia === 'rus')
  const arm = g.addTo(upper, shoulder)
  if (fingers === g) return { arm, wrist }
  // Wrist coordinates in the sculpt are absolute. Keep the palm seated in its cuff.
  const palm = fingers.addTo(arm, wrist)
  palm.name = 'royal-wrist'
  palm.position.sub(arm.position)
  return { arm, palm, wrist }
}

// A stage prop follows a real hand, tool or streamer. Floating queens
// have no boots or skirt to bend when a scene calls for a seated pose.
export type QueenRig = {
  root: Group
  animate: (time: number, walk: number, flourish: number, reveal?: number) => void
  pose: {
    model: Group
    upper: Group
    head: Group
    hem?: Group
    sides: { s: number; arm: Group; wrist: P; boot?: Group }[]
    expression: (blink: number, left: number, right: number) => void
  }
}

export function makeQueen(age: Era, design: QueenDesign & { gown?: Gown } = blankQueen, staged = false): QueenRig {
  const { complexion, beard, wig, regalia } = design
  const dye = design.gown && design.gown !== 'fjord' ? finishes[regalia][design.gown] : undefined
  if (regalia === 'pelagia') return plasma(age, design, staged, dye)
  if (regalia === 'axiom') return dee(age, design, dye)
  const shape=identities[regalia]
  const perform = performances[regalia]
  const fit=shape&&tailor(shape)
  const [stance,stride,spring,turn,lean,attention]=shape?.walk ?? [1,1,1,1,0,1]
  const horizon = regalia === 'horizon'
  const fjord = regalia === 'fjord'
  const root = new Group()
  const model = new Group()
  model.scale.set(...design.body).multiplyScalar(0.0245)
  root.add(model)
  root.name = regalia
  const upper = new Group()
  model.add(upper)
  const { head, emote, expression } = visage(upper, age, beard, design)
  if(design.head==='phoenix') phoenix(head,age,wig)
  const veilMotion = design.head === 'jasmine' ? jasmine(upper, head, age, wig) : undefined
  if(design.head==='bonnet') bonnet(head,age,wig)
  if (design.head === 'fins') fins(head, age, wig)
  const garden = regalia === 'fae' ? gardener(upper, head, age) : undefined
  const tide = regalia === 'atlantis' ? cheekFins(head) : undefined
  if(design.head==='curls') curls(head,age,wig)
  if(design.head==='veil') veil(head,age,wig)
  if(design.head==='autumn') autumn(head,age,wig)
  if(design.head==='hoodTrim') hoodTrim(head,age,wig)
  if(design.head==='kokoshnik') kokoshnik(head,age,wig)
  if(design.head==='diademBraid') diademBraid(head,age,wig)
  if(design.head==='eaglePlume') eaglePlume(head,age,wig)
  if(design.head==='plumeBand') plumeBand(head,age,wig)
  if (design.head === 'fae') polly.wig(head, age, wig)
  else if(design.head==='turbanFold') turbanFold(head,age,wig)
  if (design.head === 'coils') coils(head, age, wig)
  if (design.head === 'bun') pins(head, age, wig)
  if (design.head === 'bob') bobCut(head, wig)
  const orbit = age !== 3 ? undefined : regalia === 'fae' ? meadowLegend(upper) : regalia==='atlantis' ? atlantisLegend(upper) : regalia==='greece' ? greeceLegend(upper) : regalia==='persia' ? persiaLegend(upper) : regalia==='woodland' ? woodlandLegend(upper) : regalia==='arctic' ? arcticLegend(upper) : regalia==='rus' ? rusLegend(upper) : regalia==='morocco' ? moroccoLegend(upper) : regalia==='amazons' ? amazonsLegend(upper) : regalia==='andes' ? andesLegend(upper) : regalia==='mali' ? maliLegend(upper) : regalia==='france' ? franceLegend(upper) : regalia !== 'plain' && regalia !== 'china' ? companions(upper, regalia) : undefined
  const flight = regalia === 'china' && age === 3 ? dragon(upper) : regalia === 'india' && age === 3 ? peacock(upper) :
    regalia === 'mexicana' && age === 3
      ? monarch(upper)
      : horizon && age === 3
        ? coronation(upper)
        : undefined
  if (horizon) crown(head, upper, age, dye)
  if (fjord && age) coronet(age).addTo(head, [0, 0, 0], 0.32)
  const body = new Sculpt()
  if (regalia === 'plain') {
    body.ball([0, 79, 1], [7, 10, 7], complexion)
    body.ball([0, 70, 0], [17, 12, 13], cream)
  } else if(regalia==='china') chinaRobe(body,age,complexion,dye)
  else if(regalia==='india') indiaRobe(body,age,complexion,dye)
  else if(regalia==='france') franceRobe(body,age,complexion,dye)
  else if(regalia==='atlantis') atlantisRobe(body,age,complexion,dye)
  else if(regalia==='greece') greeceRobe(body,age,complexion,dye)
  else if(regalia==='persia') persiaRobe(body,age,complexion,dye)
  else if(regalia==='woodland') woodlandRobe(body,age,complexion,dye)
  else if(regalia==='arctic') arcticRobe(body,age,complexion,dye)
  else if(regalia==='rus') rusRobe(body,age,complexion,dye)
  else if(regalia==='morocco') moroccoRobe(body,age,complexion,dye)
  else if(regalia==='amazons') amazonsRobe(body,age,complexion,dye)
  else if(regalia==='andes') andesRobe(body,age,complexion,dye)
  else if (regalia === 'fae') polly.robe(body, age, complexion, dye)
  else if(regalia==='mali') maliRobe(body,age,complexion,dye)
  else if (regalia === 'mexicana') mantle(body, age, complexion, dye)
  else if (regalia === 'japan') robe(body, age, complexion, dye)
  else bodice(body, age, complexion, dye)
  if (age && fjord) fur(body, age)
  if(fjord){
    for(const s of [-1,1]){
      if(age===0)jewel(body,[s*10,74,13.3],2.08)
      if(age===1){
        jewel(body,[s*14,71,14],3.1)
        if(s<0)body.surface(20,22,(u,v)=>[-16-14*v+12*Math.cos(u*3.14),71-v*(43+9*u),-10+20*Math.sin(u*3.14)-9*v],(u,v)=>u<.06||v>.91?gold:0x804034)
      }
      if(age>=2){
        for(let i=0;i<4;i++){
          body.ball([s*(17+i*2.7),74+i*1.8,-1],[5,5.7,8],i%2?gold:glint,10)
          jewel(body,[s*(17+i*2.7),70+i*1.8,8],1.66)
        }
      }
    }
  }
  if(fit) body.fit(fit)
  body.addTo(upper).name = 'royal-bodice'
  const gown = regalia === 'fae' ? polly.skirt(age, dye) : regalia === 'mali' ? maliSilk(age, dye) :
    regalia === 'andes' ? andesSilk(age, dye) :
    regalia === 'amazons' ? amazonsSilk(age, dye) :
    regalia === 'morocco' ? moroccoSilk(age, dye) :
    regalia === 'rus' ? rusSilk(age, dye) :
    regalia === 'arctic' ? arcticSilk(age, dye) :
    regalia === 'woodland' ? woodlandSilk(age, dye) :
    regalia === 'persia' ? persiaSilk(age, dye) :
    regalia === 'greece' ? greeceSilk(age, dye) :
    regalia === 'atlantis' ? atlantisSilk(age, dye) :
    regalia === 'france' ? franceSilk(age, dye) :
    regalia === 'india' ? indiaSilk(age, dye) :
    regalia === 'china' ? chinaSilk(age, dye) :
    regalia === 'mexicana'
      ? wrap(age, dye)
      : regalia === 'plain'
        ? new Sculpt()
        : regalia === 'japan'
          ? silk(age, dye)
          : horizon && age
            ? deltaSilk(age, dye)
            : skirt(age, horizon, dye)
  if (regalia === 'plain')
    gown.surface(
      48,
      6,
      (u, v) => [
        Math.sin(u * Math.PI * 2) * (22 - 6 * v),
        2 + 60 * v,
        Math.cos(u * Math.PI * 2) * (17 - 5 * v),
      ],
      cream,
      true,
    )
  if(fit) gown.fit(fit)
  const hem = gown.addTo(model, [0, 62, 0], 0.78, true)
  const train = age === 3 && fjord ? fleet(upper) : null
  const sides = [-1, 1].map((s) => {
    const foot = new Sculpt()
    foot.ball([s * 11, 3, 4], [5, 3.07, 8.35], 0x482519)
    foot.ball([s * 11, 1.24, 5], [5.21, 1.29, 8.45], 0x321f18)
    foot.ball([s * 11, 7, 1], [4.32, 7.19, 4.85], 0x663617)
    if(shape)foot.fit((x,y,z)=>[x+s*11*(stance-1),y,z*stride])
    return {
      s,
      ...sleeve(upper, s, regalia === 'plain' ? 0 : age, complexion, regalia, dye),
      lock: design.head !== 'braids' ? undefined : braid(s, age).addTo(upper, [s * 9, 82, 6]),
      boot: foot.addTo(model, [s * 11 * stance, 5, 0]),
    }
  })
  function animate(time: number, walk: number, flourish: number, reveal = 1) {
    const beat = time * 9 * design.stride,
      step = Math.sin(beat) * walk,
      breath = Math.sin(time * 2.35)
    const lift = walk * (1 - Math.cos(beat * 2)) * 0.67 * spring
    if(age===3 && (regalia==='persia'||regalia==='greece'))model.position.y=.23+.08*Math.sin(time*1.7)
    upper.position.y = lift + 0.38 * breath + flourish
    upper.rotation.x = lean * (.42+walk*.33+.28*flourish)
    upper.rotation.y = (0.064 * Math.sin(0.82 * time * attention) + step * 0.094) * turn
    upper.rotation.z = -0.016 * step * spring
    head.rotation.set(
      design.stance + 0.033 * breath - 0.17 * flourish,
      0.136 * Math.sin(1.11 * time * attention) * turn - step * 0.046,
      design.sway * Math.cos(time * 0.99) + 0.12 * flourish,
    )
    perform?.pose(upper, head, time, step, flourish)
    veilMotion?.(time, step)
    if (garden) {
      model.position.y = 0.121 + 0.047 * Math.sin(2.26 * time) + 0.061 * walk
      garden(time, walk, flourish)
    }
    if (tide) {
      model.position.y = 0.098 + 0.059 * Math.sin(time * 1.63) + 0.019 * walk
      tide(time, walk, flourish)
    }
    orbit?.(time,walk,flourish,reveal)
    flight?.(time,walk,flourish,reveal)
    emote(time, flourish, step)
    hem.rotation.y = -0.062 * step + 0.021 * Math.sin(time)
    hem.rotation.x = (age === 3 ? 0.023 : 0.039) * walk
    hem.position.y = 62 + lift + 0.35 * flourish
    train?.(time,walk,flourish,reveal)
    for (const { s, arm, palm, lock, boot } of sides) {
      const gesturing = gesturingArm(regalia, age, s)
      arm.rotation.x = 0.047 * Math.sin(time * 2 * attention + s) + s * step * 0.15 * turn - (gesturing ? 0.32 : 0.11) * flourish * turn
      arm.rotation.z = s * (0.039 * breath + (gesturing ? 0.32 : 0.15) * flourish * attention)
      if (perform && gesturing) {
        perform.gesture(arm, s, time, step, flourish)
        if (palm) perform.wrist?.(palm, s, time, step, flourish)
      }
      if (lock) lock.rotation.z = s * (0.034 * Math.cos(time * 2 + s) + flourish * 0.19) + 0.066 * step
      if (lock) lock.rotation.x = 0.037 * breath + 0.079 * step
      boot.visible = regalia !== 'fae' && regalia !== 'atlantis' && !(age === 3 && regalia === 'persia')
      boot.position.z = s * step * 8 * stride
      boot.position.y = 5 + walk * Math.max(0, s * Math.cos(beat)) * 3 * spring
    }
  }
  animate(0, 0, 0)
  // Direction is applied after the ordinary court performance in a shot.
  // The field and wardrobe use the same unaltered two-method interface.
  return { root, animate, pose: { model, upper, hem, head, sides, expression } }
}
