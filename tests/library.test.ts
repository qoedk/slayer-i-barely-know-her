import { expect, test } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { snapshot, decode } from '../src/match'
import { decree, studyKey } from '../src/sim/court'

test('a late Library cancellation cannot refund another study after completion, reload or demolition', () => {
  const s = start()
  s.court.era = 2
  s.stock = { grain: 800, timber: 800, ore: 800 }
  const initial = {...s.stock}
  for (const id of [1,2]) s.sites.push({kind:'library',id,x:15+id*4,z:-10,progress:999})
  for (const study of ['worker','boat','queen','guard'] as const) decree(s,{action:'research',library:1,study})
  expect(s.court.projects).toHaveLength(3)
  decree(s,{action:'research',library:2,study:'guard'})
  const copy = decode(snapshot(s,'library')).state
  const paid = {...copy.stock}
  copy.court.projects[0]!.left = 1
  step(copy,[{type:'court',decree:{action:'cancelStudy',library:1,key:'study-worker'}}])
  expect(copy.stock).toEqual(paid)
  expect(copy.court.projects.map(studyKey)).toEqual(['study-boat','study-queen','study-guard'])
  decree(copy,{action:'cancelStudy',library:1,key:'study-guard'})
  expect(copy.stock).toEqual(paid)
  decree(copy,{action:'cancelStudy',library:2,key:'study-guard'})
  decree(copy,{action:'cancelStudy',library:2,key:'study-guard'})
  expect(copy.court.projects.map(studyKey)).toEqual(['study-boat','study-queen'])
  copy.sites.splice(0,1)
  step(copy)
  expect(copy.court.projects).toHaveLength(0)
  expect(copy.stock.grain).toBe(initial.grain - s.court.projects[0]!.paid.grain)
})
