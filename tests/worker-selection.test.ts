import { expect, test } from 'vitest'
import { workersInBox } from '../src/selection'

const box = { x: 100, y: 120, width: 120, height: 100 }
const resident = { id: 8, x: 109, y: 132 }
const neighbour = { id: 2, x: 93, y: 135 }
const isolated = { id: 4, x: 229, y: 192 }

test('a corner of empty space does not count as a villager', () => {
  const corner = { id: 3, x: 91, y: 104 }
  expect(workersInBox(box, [corner, isolated], 25)).toEqual([isolated.id])
})

test('prioritise centres only in the same cluster and preserve the original order', () => {
  const workers = [isolated, neighbour, resident]
  expect(workersInBox(box, workers, 25)).toEqual([4, 8])
  expect(workersInBox(box, [isolated, neighbour], 25)).toEqual([4, 2])
  expect(workersInBox({ ...box, x: 92, width: 128 }, workers, 25)).toEqual([4, 2, 8])
})

test('the last visible pixel at a corner still counts in a small strategic view', () => {
  const corner = { id: 5, x: 226, y: 226 }
  expect(workersInBox(box, [corner], 576 / 34)).toEqual([5])
})

test('the same shoulder fits the box at playing, near and strategic zoom', () => {
  for (const scale of [576 / 34, 720 / 28, 900 / 14]) {
    const near = { ...isolated, x: 220 + 0.3 * scale }
    const far = { ...isolated, id: 1, x: 220 + 0.5 * scale }
    expect(workersInBox(box, [near, far], scale)).toEqual([4])
  }
})
