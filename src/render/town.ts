import { furnish } from './fittings'
import { presswork } from './newCourts'
import { upfall } from './newCourts'
import { dandelion } from './newCourts'
import { pagoda } from './china'
import { gothic } from './france'
import { reef } from './atlantis'
import { marble } from './greece'
import { turquoise } from './persia'
import { bark } from './woodland'
import { snowhouse } from './arctic'
import { kremlin } from './rus'
import { kasbah } from './morocco'
import { arenaFort } from './amazons'
import { terraceHouse } from './andes'
import { banco } from './mali'
import { haveli } from './india'
import { terrace } from './mexicana'
import { architecture, missingArchitecture } from '../data/architecture'
import { fjordSite } from './ravenfjord'
import * as T from 'three'
import type { Civilisation } from '../i18n/civilisation'
import { building } from './buildings'
import { courtyard } from './horizon'
import { keep } from './japan'

// Each sculpt owns its vertex colours. Dye only the slate shingles and teal
// silks, and frost Hilda's copper braids without changing the woven texture.
export function dye(model: T.Group, hair = false) {
  model.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const a = o.geometry.getAttribute('color')
    if (!a) return
    for (let i = 0; i < a.count; i++) {
      const r = a.getX(i),
        g = a.getY(i),
        blue = a.getZ(i)
      if (blue > r * 1.27 && g > r * 1.12) a.setXYZ(i, blue * 0.98, r * 0.55, g * 0.62)
      else if (hair && r > g * 4 && g > blue * 2.9 && r < 0.6) a.setXYZ(i, 0.44 + r, 0.45 + r, 0.53 + r)
    }
  })
}

// Capitals and satellite towns share the same hall, houses and lookout.
export function townBuilding(...args: Parameters<typeof townShell>) {
  const [art, kind, , rival] = args
  return furnish(townShell(...args),architecture(art.architecture),kind,rival)
}
function townShell(
  art: Civilisation['art'],
  kind: Parameters<typeof building>[0] | 'barracks',
  seed: number,
  rival: boolean,
) {
  const style = architecture(art.architecture)
  if (style === 'pagoda') return pagoda(kind, seed, rival)
      if (style === 'gothic') return gothic(kind, seed, rival)
      if (style === 'reef') return reef(kind, seed, rival)
      if (style === 'marble') return marble(kind, seed, rival)
      if (style === 'turquoise') return turquoise(kind, seed, rival)
      if (style === 'bark') return bark(kind, seed, rival)
      if (style === 'snowhouse') return snowhouse(kind, seed, rival)
      if (style === 'kremlin') return kremlin(kind, seed, rival)
      if (style === 'kasbah') return kasbah(kind, seed, rival)
      if (style === 'arenaFort') return arenaFort(kind, seed, rival)
      if (style === 'terraceHouse') return terraceHouse(kind, seed, rival)
      if (style === 'dandelion') return dandelion(kind, seed, rival)
      if (style === 'upfall') return upfall(kind, seed, rival)
      if (style === 'presswork') return presswork(kind, seed, rival)
      if (style === 'banco') return banco(kind, seed, rival)
      if (style === 'haveli') return haveli(kind, seed, rival)
      if (style === 'terrace') return terrace(kind, seed, rival)
  if (style === 'keep') return keep(kind, seed)
  if (style === 'courtyard') return courtyard(kind, seed)
  if (style !== 'timber') return missingArchitecture(style)
  if (kind === 'barracks') return fjordSite(kind,rival)
  if (kind === 'boathouse') return fjordSite(kind)
  const model = building(kind, seed)
  if (rival && kind !== 'house') dye(model)
  return model
}
