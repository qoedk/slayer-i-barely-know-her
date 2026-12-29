import { expect, test } from 'vitest'
import { beforeOrder, afterOrder } from '../src/sim/storyPlan'
import { resolve, type Run } from '../src/sim/stories'
import { script, curtain, introduction, revelation, inscriptions } from '../src/i18n/storyScript'
import { storyName } from '../src/i18n/storyCast'
import { storyVoices, performanceFor, type Manuscript } from '../src/i18n/storyVoices'
import { direction } from '../src/render/storyDirection'
import { factions } from '../src/data/dynasty'
import { reply, stills } from '../src/data/storyFilm'
import { readFileSync } from 'node:fs'

const prefix = (orders: string, takeover = false, owner: Run['owner'] = 'Both'): Run => ({
  story: takeover ? 'takeover' : 'byoc',
  orders,
  owner,
  hero: 0,
  friend: 1,
  rival: 2,
  seed: 55,
})
test('campaign dialogue has a distinct approved gameplay file for each manuscript line', () => {
  const clips = new Set<string>()
  const bible = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8')
  for (const cue of Object.keys(storyVoices) as Manuscript[]) {
    const voice = performanceFor(cue)
    const row = bible.split('\n').find((l) => l.includes(cue) && l.includes(voice.text))
    expect(row, cue + ' / ' + voice.text).toBeTruthy()
    if (cue !== 'IN-10') expect(row).toContain('| ' + voice.speaker + ' |')
    expect(voice.folder).toBe(cue === 'IN-10' ? 'sari' : 'takeover')
    const file = readFileSync('public/' + voice.folder + '/' + cue + '.mp3')
    expect(file.length).toBeGreaterThan(0)
    clips.add(file.toString('base64'))
  }
  expect(clips.size).toBe(Object.keys(storyVoices).length)
})
test('every line has a camera, and every scripted business cue is reachable', () => {
  const shots = new Set<string>()
  const cues = new Set<string>()
  const seen = new Set<string>()
  for (const takeover of [false, true]) {
    const n = takeover ? 11 : 7
    for (let i = 0; i < 2 ** (n + 1) - 1; i++) {
      const orders = (i + 1).toString(2).slice(1).replaceAll('0', 'A').replaceAll('1', 'B')
      for (const owner of takeover ? (['Both', 'Yrsa', 'Autumn'] as const) : (['Both'] as const)) {
        const run = prefix(orders, takeover, owner)
        const { id, hostess } = resolve(run)
        seen.add(id)
        const mid = revelation(run)
        if (!!mid.length !== beforeOrder.includes(id)) throw Error(id)
        const brief = script(run, 'brief')
        if (!brief.length || brief.at(-1)?.shot !== 'ordersMap') throw Error(id)
        for (const choice of ['A', 'B'] as const) {
          const result = curtain(run, choice)
          const final = resolve({ ...run, orders: orders + choice })
          const promise = afterOrder.includes(id) ? script(run, 'pledge', choice) : []
          if (!!promise.length !== afterOrder.includes(id)) throw Error(id)
          const all = [...brief, ...mid, ...promise, ...result]
          if (
            !result.length ||
            all.some((b) => !b.text || /undefined|[{}]|—/.test(b.text) || !Object.hasOwn(direction, b.shot))
          )
            throw Error(id + orders)
          const lines = all.flatMap((b) => (b.cue ? [b.cue] : []))
          if (lines.includes('GP-40') !== (id === 'takeover3' && final.hostess === 'Sari')) throw Error(id)
          if (lines.includes('GP-44') !== (id === 'takeover9' && owner === 'Yrsa')) throw Error(id)
          if (lines.includes('IN-10') !== (id === 'takeover11')) throw Error(id)
          if (id === 'Judges' && result[2]?.shot !== (hostess === 'Sari' ? 'fanFace' : 'twitch'))
            throw Error(id)
          if (id === 'Crowd' && result[4]?.shot !== (hostess === 'Sari' ? 'approve' : 'tuck')) throw Error(id)
          for (const b of all) shots.add(b.shot)
          for (const c of lines) cues.add(c)
        }
      }
    }
  }
  expect(seen.size).toBe(24)
  expect([...cues].sort()).toEqual(Object.keys(storyVoices).sort())
  expect(
    Object.keys(direction)
      .filter((k) => !shots.has(k))
      .sort(),
  ).toEqual(['cast', 'gardenPoster', 'supperPoster'])
})
test('the sleeve and first humiliation never borrow an actor from another run', () => {
  expect(inscriptions.throne.join(' ')).toBe(
    'To the rightful ruler of all kingdoms. Your throne awaits. Please bring your own crown.',
  )
  for (const friend of factions) {
    const [hero, rival] = factions.filter((n) => n !== friend)
    const r = { ...prefix('ABBB'), friend, hero: hero!, rival: rival! }
    expect(revelation(r).map((b) => b.shot)).toEqual([
      'question',
      'tableBird',
      'sixInches',
      'sleeve',
      'pretend',
      'runner',
      'napkin',
      'herFlag',
    ])
    const reveal = revelation(r)
    expect(
      reveal
        .slice(0, -1)
        .map((b) => b.text)
        .join(' '),
    ).not.toContain(storyName(friend))
    expect(
      reveal
        .slice(0, 5)
        .map((b) => b.text)
        .join(' '),
    ).not.toMatch(/palace has fallen/)
    expect(reveal[3]?.delay).toBeGreaterThan(reply.cuff)
    expect(reveal[3]?.delay).toBeLessThan(stills.sleeve!)
    expect(reveal.at(-1)?.text).toContain(storyName(friend))
    expect(curtain(r, 'A').map((b) => b.shot)).toEqual(['highTable'])
    expect(curtain(r, 'B').map((b) => b.shot)).toEqual(['ringTheft'])
    expect(introduction({ ...r, orders: '' })[2]!.text).toContain(storyName(friend))
  }
  for (const [choice, excluded] of [
    ['A', 'whoElse'],
    ['B', 'foldKiss'],
  ] as const) {
    const seq = curtain(prefix('AA', true), choice)
    expect(seq.map((b) => b.shot)).not.toContain(excluded)
    expect(seq.slice(1, 4).map((b) => b.shot)).toEqual(['reachSash', 'turnSash', 'ineligible'])
  }
})
test('the two cuts of wood precede the thirteen bundles and the bow follows the raised beam', () => {
  expect(revelation(prefix('AABAAA', true))[0]?.text).toContain('evidence against herself')
  expect(revelation(prefix('AAAAAB', true))[0]?.text).toContain('account of the chair')
  expect(revelation(prefix('AABAAA', true)).map((b) => b.cue ?? b.shot)).toEqual([
    'presentWitness',
    'GP-41',
    'GP-42',
    'GP-43',
    'twoOffcuts',
    'thirteen',
    'measured',
  ])
  for (const owner of ['Yrsa', 'Autumn', 'Both'] as const) {
    const start = prefix('AAABAAAABBB', true, owner)
    const seq = curtain(start, 'B').map((b) => b.shot)
    expect(seq[1]).toBe(owner === 'Both' ? 'joint' : owner === 'Yrsa' ? 'prow' : 'onStand')
    expect(seq.slice(-3)).toEqual(['encore', 'raisedBeam', 'voluntary'])
  }
})

test('the invitations, second trip and two toasts retain their own business and original cues', () => {
  const opening = prefix('', true)
  expect(introduction(opening).map((b) => b.shot)).toEqual([
    'spoon',
    'sightline',
    'arrivals',
    'elephants',
    'dispute',
  ])
  for (const key of ['A', 'B'] as const) {
    expect(curtain(opening, key).map((b) => b.cue ?? b.shot)).toEqual([
      key === 'A' ? 'welcomeShah' : 'welcomeSari',
      'smallCushion',
      'GP-07',
      'vanish',
    ])
    const bridge = prefix(key, true)
    expect(introduction(bridge).map((b) => b.cue ?? b.shot)).toEqual([
      'rewind',
      'GP-04',
      'secondVisit',
      key === 'A' ? 'diamonds' : 'bandArch',
    ])
    expect(curtain(bridge, 'A').map((b) => b.shot)).toEqual([
      'cups',
      'aToast',
      'theProposal',
      'cutGrape',
      'foldCloth',
      'kitchenLeaves',
    ])
    expect(curtain(bridge, 'B').map((b) => b.shot)).toEqual([
      'wine',
      'cutGrape',
      'foldCloth',
      'kitchenLeaves',
    ])
  }
})
