import { describe, expect, it } from 'vitest'
import { launchQuery } from '../src/launchQuery'

describe('short console addresses', () => {
  it.each([
    ['?x', 'x', '73', true, false],
    ['?W1', 'w1', '73', true, true],
    ['?x1', 'x1', '73', true, true],
    ['?X&S73', 'x', '73', true, false],
    ['?xS42', 'xs42', '42', true, false],
    ['?x1s999999', 'x1s999999', '999999', true, true],
    ['?w1S42', 'w1s42', '42', true, true],
    ['?x&w1&s7', 'w1s7', '7', true, true],
    ['?S73', 's73', '73', false, false],
    ['?x&seed=18', 'xs18', '18', true, false],
    ['?xbox&webgl1&seed=73', '', '73', true, true],
    ['?xbox', '', null, true, false],
    ['?webgl1', '', null, false, true],
    ['?game=abc&w1s42', 'w1s42', null, true, true],
    ['?x&menu', '', null, true, false],
  ])('expands %s', (search, code, seed, xbox, legacy) => {
    const { params, short } = launchQuery(search)
    expect(short).toBe(code)
    expect(params.get('seed')).toBe(seed)
    expect(params.has('xbox')).toBe(xbox)
    expect(params.has('webgl1')).toBe(legacy)
  })

  it('retains explicit setup choices and does not invent a seed from unrelated text', () => {
    const { params, short } = launchQuery('?xS9&faction=japan&seed=13&battle=crown')
    expect(short).toBe('')
    expect(Object.fromEntries(params)).toEqual({ faction: 'japan', seed: '13', battle: 'crown', xbox: '' })
    for (const text of ['?xs1234567', '?x=bad', '?s', '?s-1', '?menu', '?game=abc', '?extra=s73']) {
      expect(launchQuery(text).params.get('seed')).toBeNull()
    }
  })
})
