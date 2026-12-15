import { banter } from './data/banter'
import { scripts, exchanges } from './i18n/banter'
import type { Civilisation } from './i18n/civilisation'
import { name } from './i18n/court'
import type { State } from './sim/harbour'
import type { WarEvent } from './sim/battle'
import { exchange, subtitle } from './sound'

export function rivalry(state: State, home: Civilisation, rival: Civilisation) {
  const enemy = scripts[rival.id],
    player = scripts[home.id]
  const last = new Map<string, number>()
  let next = -Infinity,
    raids = 0
  return (event: WarEvent | 'age' | 'siege') => {
    const w = state.war
    if (!enemy || !player || !w.town.hall || !w.hilda.hp || !w.homeHP) return false
    const now = performance.now()
    const opening = event === 'contact'
    if (subtitle.value || (!opening && now < next)) return false
    const profile = state.court.profile
    const personal = home.dialogue[profile.style]
    let id: string, answer: string | undefined
    switch (event) {
      case 'contact':
        id = rival.rival.contact
        answer = player.answers[rival.id]
        break
      case 'queenBack':
        id = rival.rival.return
        break
      case 'raid':
        id = enemy.raid[raids % enemy.raid.length]!
        // Alternate between a warning and a full exchange.
        if (raids % 2 === 0) answer = personal.raid[(raids / 2) % personal.raid.length]
        break
      case 'building':
      case 'retreat':
        id = enemy[event]
        answer = player.answers[event]
        break
      case 'queenFalls':
        id = enemy.queenFalls
        answer = personal.crown[0]
        break
      case 'age':
        id = enemy.age
        answer = personal.age[(state.court.era - 1) % personal.age.length]
        break
      case 'routed':
      case 'siege':
        id = enemy[event]
        break
      default:
        return false
    }
    if (now - (last.get(id) ?? -Infinity) < banter.repeat) return false
    if (event === 'raid') raids++
    last.set(id, now)
    next = now + banter.cooldown
    const lines = [
      {
        rival: true,
        name: rival.rival.name,
        text: exchanges[id] ?? rival.manuscript[id]!,
        folder: 'banter',
        id,
      },
    ]
    if (answer && (w.yrsa.hp || event === 'queenFalls')) {
      lines.push({
        rival: false,
        name: name(profile.name),
        text: exchanges[answer] ?? home.manuscript[answer]!,
        folder: exchanges[answer] ? 'banter' : home.audio.recordings,
        id: answer,
      })
    }
    exchange(lines)
    return true
  }
}
