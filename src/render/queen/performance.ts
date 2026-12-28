import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'

// Layer individual mannerisms onto the common gait. The input pose is rebuilt on
// every frame so a wardrobe preview can jump to any point in the performance.
interface Performance {
  pose(upper: Group, head: Group, time: number, step: number, flourish: number): void
  gesture(arm: Group, side: number, time: number, step: number, flourish: number): void
  wrist?(hand: Group, side: number, time: number, step: number, flourish: number): void
}

export const performances: Partial<Record<QueenDesign['regalia'], Performance>> = {
  horizon: {
    pose(upper, head, _time, _step, flourish) {
      // Hold the chin still as the shoulders turn to acknowledge the wings.
      head.rotation.y -= 0.7 * upper.rotation.y + 0.31 * flourish
      head.rotation.z *= 0.32
      upper.rotation.y += 0.41 * flourish
    },
    gesture(arm, s, time, _step, flourish) {
      arm.rotation.y = -s * (0.18 * Math.sin(time * 1.53) + 0.42 * flourish)
      arm.rotation.z += s * (0.09 + 0.08 * Math.sin(time * 1.53 - 0.7))
    },
  },
  japan: {
    // Yumi beckons a guest forward, then checks the other arrivals over one shoulder.
    pose(upper, head, time, step, flourish) {
      const glance = Math.max(0, Math.cos(1.46 * time)) ** 4
      head.rotation.y -= 0.27 * glance
      head.rotation.x += 0.12 * glance + 0.29 * flourish
      upper.rotation.z -= 0.026 * step
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.y = -s * (0.13 + 0.14 * Math.sin(time * 1.91) + 0.19 * flourish)
      arm.rotation.z += s * (0.068 * Math.cos(time * 1.91) + 0.048 * step)
    },
    wrist(hand, s, time, step, flourish) {
      const turn = Math.max(0, Math.cos(time * 1.91 - 0.58))
      hand.rotation.set(
        -0.31 * turn + 0.07 * step,
        s * (0.17 * Math.sin(time * 1.91) + 0.33 * flourish),
        s * (0.38 * turn ** 3 - 0.17 + 0.36 * flourish),
      )
    },
  },
}
