import { expect, test } from 'vitest'
import { actionKey, assignable, bindings, display, hint, instructions } from '../src/bindings'
import { defaultKeys } from '../src/data/keys'

test('one live key map for dispatch, tutorial, labels and non-US layouts', () => {
  try {
    bindings.value = { ...defaultKeys, house: 'ø', build: 'z', room: '', map: 'h' }
    expect(actionKey('ø')).toBe('h')
    expect(actionKey('h')).toBe('m')
    expect(actionKey('z')).toBe('b')
    expect(actionKey('b')).toBe('')
    expect(actionKey('u')).toBe('')
    expect(display('house')).toBe('Ø')
    expect(hint('map', 'Atlas (M)')).toBe('Atlas (H)')
    expect(instructions('Press B and M. Use Home.')).toBe('Press Z and H. Use Home.')
    for (const key of ['w', 'a', 's', 'd', '1', 'Escape', 'F5', ' ']) {
      expect(assignable(key)).toBe(false)
      expect(actionKey(key)).toBe(key)
    }
  } finally {
    bindings.value = { ...defaultKeys }
  }
})
