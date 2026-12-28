// bun tools/storyRoutes.ts > routes.csv
// Full movement, combat and storage. No test-only way to advance an objective.
import { fromRoute, play } from '../tests/storyPlay'
import { resolve, type Run } from '../src/sim/stories'
import { type Choice } from '../src/data/stories'
import { strict as assert } from 'node:assert'
let count = 0,
  checkpoints = 0,
  failures = 0
const delay = Number(process.argv[2] ?? 0)
const filter = new RegExp(process.argv[3] ?? '.')
console.log('scenario,prefix,order,owner,hero,friend,rival,eliminated,result,tick,checkpoints,troops,starts')
function run(route: string, chapter: number, tactic: Choice, owner: Run['owner'] = 'Both', friend = 1) {
  const r = { ...fromRoute(route, chapter), owner, friend }
  const x = resolve(r)
  if (!filter.test(x.id)) return
  const { s, b, split, bookmarks } = play(r, tactic, true, delay)
  console.log(
    [
      b.scenario,
      r.orders,
      tactic,
      owner,
      r.hero,
      r.friend,
      r.rival,
      x.hostess ?? '',
      b.lost ?? b.mode,
      s.tick,
      bookmarks,
      s.war.army.length,
      split.join(' '),
    ].join(','),
  )
  count++
  checkpoints += bookmarks
  if (b.mode !== 'won') {
    failures++
    return
  }
  assert.equal(b.pending, tactic)
  if (x.ending && r.story === 'takeover') {
    assert.equal(b.heldSites[0], r.orders[8] === 'A' ? 'heralds' : 'carts')
    assert.equal(b.heldSites[1], r.orders[9] === 'A' ? 'fan' : 'escort')
    assert.equal(b.heldSites[2], r.orders[10] === 'A' ? 'balcony' : 'reverse')
    for (const m of ['wharf', 'mine', 'outpost', 'crossing'] as const) assert.ok(b.control?.[m] !== undefined)
  }
  if (x.ending && r.story === 'byoc') {
    if (r.orders[6] === 'A') assert.ok(b.assists.includes('marine'))
    else assert.equal(b.recalled, x.ending === 'Courts' ? 'first' : x.ending === 'Crown' ? 'tower' : 'yard')
  }
}
for (const t of ['A', 'B'] as const) {
  for (const r of ['ABAAABA', 'ABAAABB', 'AAABAAA', 'AAABAAB', 'AABAAAA', 'AABAAAB'])
    for (const f of [1, 17]) run(r, 7, t, 'Both', f)
  for (const r of ['AAAAAAA', 'BBBBBBB', 'BAABAAB', 'ABABABA', 'BABABAB', 'BBAAAAB', 'AAAABAB', 'AAAABBA'])
    for (const n of [0, 1, 2, 3, 4, 5, 6]) run(r, n, t)
  for (const owner of ['Both', 'Yrsa', 'Autumn'] as const) {
    for (const r of ['AAAAAAABBBB', 'AABAAAAABBB', 'BBBBBBBBBBB', 'AAABBAABABA'])
      for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) run(r, n, t, owner)
    for (const start of ['AAA', 'AAB'])
      for (const end of ['AAAABBBB', 'AAAAABBB', 'BAAAABBB']) run(start + end, 11, t, owner)
  }
  for (const line of [
    'AAAABAAA AABBAAAA BABBBAAA',
    'AAAABAAB AABBAAAB BABBBAAB',
    'AAAABABA AABBAABA BABBBABA',
    'AAAABABB AABBAABB BABBBABB',
    'AAAABBAA AABBABAA BABBBBAA',
    'AAAABBAB AABBABAB BABBBBAB',
    'BAAAABBA AABBABBA BABBBBBA',
    'AAAABBBB AABBABBB BABBBBBB',
  ])
    for (const r of line.split(' ')) run('AAA' + r, 11, t)
}
console.error({ count, checkpoints, failures, delay })
assert.equal(failures, 0)
