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
  mexicana: {
    // A heel pulse on the downbeat, then two crisp accents with the raised hand.
    pose(upper, head, time, step, flourish) {
      const sway = Math.sin(time * 3.93)
      upper.position.x = 1.18 * sway + 1.65 * step
      upper.position.y += 0.67 * sway ** 2
      upper.rotation.z += 0.054 * sway + 0.087 * flourish
      upper.rotation.y += 0.09 * Math.cos(time * 3.93) + 0.42 * flourish
      head.rotation.z -= 0.036 * sway
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.y = -s * (0.25 + 0.13 * step + 0.31 * flourish)
      arm.rotation.z += s * 0.12 * Math.sin(time * 3.93)
    },
    wrist(hand, s, time, _step, flourish) {
      const beat = Math.sin(time * 7.86)
      hand.rotation.set(0.13 * beat, s * (-0.13 + 0.33 * flourish), s * (0.21 * beat + 0.43 * flourish))
    },
  },
  china: {
    // Give each petitioner one look, one nod, and the turn of a dismissive wrist.
    pose(upper, head, time, step, flourish) {
      const nod = Math.max(0, Math.sin(time * 1.53)) ** 6
      upper.rotation.y += 0.17 * Math.sin(time * 0.96) + 0.16 * flourish
      head.rotation.x += 0.14 * nod
      head.rotation.y -= 0.11 * Math.sin(time * 0.96 - 0.4) + 0.02 * step
    },
    gesture(arm, s, time, _step, flourish) {
      arm.rotation.y = -s * (0.13 * Math.sin(time * 1.53) + 0.19 * flourish)
      arm.rotation.z += s * (0.12 + 0.14 * flourish)
    },
    wrist(hand, s, time, _step, flourish) {
      const flick = Math.max(0, Math.sin(time * 1.53 - 0.62)) ** 4
      hand.rotation.set(0.08 - 0.24 * flick, -s * 0.26 * flick, s * (0.22 * flick - 0.43 * flourish))
    },
  },
  india: {
    // She singles out one guest, tips her head to the garden and offers the whole room a seat.
    pose(upper, head, time, step, flourish) {
      const sway = Math.sin(time * 2.45) + 0.3 * step
      upper.position.x = 1.26 * sway
      upper.rotation.z -= 0.041 * sway
      upper.rotation.y -= 0.16 * Math.cos(time * 2.45) + 0.14 * flourish
      head.rotation.z += 0.13 * Math.sin(time * 2.45 - 0.7)
      head.rotation.y += 0.28 * Math.sin(time * 1.23)
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.y = -s * (0.18 + 0.26 * Math.cos(time * 2.45) + 0.32 * flourish)
      arm.rotation.x -= 0.11 * Math.sin(time * 2.45) + 0.062 * step
      arm.rotation.z += s * (0.21 + 0.12 * Math.sin(time * 2.45 - 0.65))
    },
    wrist(hand, s, time, _step, flourish) {
      const offer = Math.sin(time * 2.45 - 1.15)
      hand.rotation.set(0.23 * offer, -s * (0.33 + 0.31 * flourish), s * (0.51 * offer - 0.21))
    },
  },
  france: {
    // Joan takes the curtain call. Her bow starts at the waist, the glance comes last.
    pose(upper, head, time, step, flourish) {
      const bow = Math.max(0, Math.cos(1.37 * time - 2.45)) ** 6
      upper.rotation.x += 0.21 * bow + 0.21 * flourish
      upper.rotation.y += 0.29 * Math.sin(time * 1.37) - 0.16 * step
      head.rotation.x += 0.26 * Math.max(0, Math.cos(1.37 * time - 2.72)) ** 6 - 0.06
      head.rotation.z -= 0.13 * bow + 0.13 * flourish
      head.rotation.y += 0.23 * Math.cos(time * 1.37 - 0.65)
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.z += s * (0.32 - 0.2 * Math.cos(time * 1.37 - 2.45) + 0.07 * step)
      arm.rotation.y = -s * (0.26 + 0.35 * Math.sin(1.37 * time) + 0.17 * flourish)
    },
    wrist(hand, s, time, _step, flourish) {
      const turn = 1.37 * time - 2.45
      hand.rotation.set(0.27 * Math.sin(turn), s * (0.36 * Math.cos(turn) - 0.24), -s * (0.28 + 0.36 * flourish))
    },
  },
  atlantis: {
    // The upper body follows a slowing swell. A hand turns into the current.
    pose(upper, head, time, step, flourish) {
      const current = time * 1.63
      upper.rotation.y += 0.21 * Math.sin(current) + 0.19 * flourish
      upper.rotation.z += 0.044 * Math.sin(current - 0.79)
      head.rotation.z -= 0.11 * Math.sin(current - 0.31)
      head.rotation.x -= 0.08 * Math.cos(current) - 0.03 * step
    },
    gesture(arm, s, time, step, flourish) {
      const reach = 1.63 * time + 0.34 * step
      arm.rotation.y = -s * (0.25 + 0.39 * Math.sin(reach))
      arm.rotation.z += s * (0.29 * Math.sin(reach - 0.97) + 0.29 * flourish)
      arm.rotation.x -= 0.19 * Math.cos(reach)
    },
    wrist(hand, s, time, _step, flourish) {
      const flow = time * 1.63 - 1.19
      hand.rotation.set(0.39 * Math.sin(flow), -s * (0.2 + 0.56 * flourish), s * (0.55 * Math.cos(flow) - 0.16))
    },
  },
  greece: {
    // Sweep outwards to welcome her admirers. Pause at full extension for applause.
    pose(upper, head, time, step, flourish) {
      const beat = time * 1.24
      const lift = 1 - (0.5 + 0.5 * Math.cos(beat)) ** 2
      upper.rotation.x -= 0.083 * lift
      upper.rotation.y += 0.23 * Math.sin(beat) + 0.13 * step
      head.rotation.x += 0.063 - 0.19 * lift - 0.13 * flourish
      head.rotation.y += 0.34 * Math.sin(beat - 0.43)
      head.rotation.z += 0.07 * Math.cos(beat + 0.61)
    },
    gesture(arm, s, time, step, flourish) {
      const gather = (0.5 + 0.5 * Math.cos(time * 1.24 - s * 0.38)) ** 2
      arm.rotation.z += s * (0.57 - 0.44 * gather + 0.04 * step + 0.16 * flourish)
      arm.rotation.y = s * (0.32 - 0.54 * gather)
    },
    wrist(hand, s, time, _step, flourish) {
      const beat = 1.24 * time - s * 0.38
      hand.rotation.set(0.21 * Math.sin(beat), -s * (0.34 + 0.48 * flourish), s * (0.09 - 0.4 * Math.cos(beat)))
    },
  },
  persia: {
    // The hand sweeps over the terrace. Her glance precedes the change of direction.
    pose(upper, head, time, step, flourish) {
      const t = 0.92 * time
      upper.rotation.y += 0.39 * Math.sin(t) + 0.12 * step
      upper.rotation.z += 0.087 * Math.cos(t)
      head.rotation.y += 0.28 * Math.sin(t + 1.28) - 0.34 + 0.31 * flourish
      head.rotation.x += 0.096 * Math.cos(t + 0.71)
      head.rotation.z += 0.12 - 0.094 * Math.sin(t)
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.z += s * (0.25 + 0.27 * Math.cos(time * 0.92) + 0.04 * step)
      arm.rotation.y = s * (0.1 + 0.46 * Math.sin(0.92 * time - 0.37) - 0.14 * flourish)
    },
    wrist(hand, s, time, _step, flourish) {
      const t = time * 0.92 - 0.77
      hand.rotation.set(-0.25 - 0.29 * Math.sin(t), s * (0.48 * Math.cos(t) - 0.27), s * (0.32 - 0.43 * flourish))
    },
  },
  woodland: {
    // Autumn hears the approach first. Two short checks, then a welcoming wave.
    pose(upper, head, time, step, flourish) {
      const t = time * 1.17
      const check = (v: number) => Math.tanh(3.1 * Math.sin(v))
      upper.rotation.x += 0.06 * Math.sin(t * 2) + 0.08 * flourish
      upper.rotation.y += 0.14 * check(t - 0.56) + 0.08 * step
      head.rotation.y += 0.32 * check(t) + 0.09 * Math.cos(t * 3)
      head.rotation.x += 0.12 * Math.cos(2 * t + 0.53) - 0.06 * flourish
      head.rotation.z += 0.065 * check(t - 0.31)
    },
    gesture(arm, s, time, step, flourish) {
      const greet = Math.max(0, Math.sin(time * 1.17)) ** 2
      arm.rotation.z += s * (0.18 + 0.37 * greet + 0.21 * flourish)
      arm.rotation.y = -s * (0.26 * Math.sin(time * 2.34) + 0.095 * step)
    },
    wrist(hand, s, time, _step, flourish) {
      const greet = Math.max(0, Math.sin(time * 1.17)) ** 2
      hand.rotation.set(0.47 * Math.cos(time * 8) * greet, s * (-0.17 + 0.27 * flourish), s * (0.2 + 0.61 * greet))
    },
  },
  arctic: {
    // Shift her weight before looking out past the lamp. The hands counterbalance.
    pose(upper, head, time, step, flourish) {
      const t = 0.87 * time
      upper.rotation.z += 0.07 * step + 0.053 * Math.sin(t)
      upper.rotation.y -= 0.16 * Math.cos(t + 0.63)
      head.rotation.z -= 0.93 * upper.rotation.z
      head.rotation.y += 0.37 * Math.sin(t - 0.42) - 0.09 * step
      head.rotation.x -= 0.12 * Math.cos(t * 2) + 0.28 * flourish
    },
    gesture(arm, s, time, step, flourish) {
      arm.rotation.z += s * (0.12 + 0.12 * Math.sin(1.74 * time - 0.21 * s)) - 0.18 * step
      arm.rotation.y = -s * (0.28 + 0.18 * Math.sin(0.87 * time) - 0.31 * flourish)
    },
    wrist(hand, s, time, step) {
      hand.rotation.set(0.25 + 0.21 * Math.cos(1.74 * time), -s * 0.15, s * (0.25 + 0.17 * step))
    },
  },
  rus: {
    // Three beats for the bear. Her hand signals the next turn before her upper body follows.
    pose(upper, head, time, step, flourish) {
      const t = time * 2.15
      const dip = Math.max(0, Math.sin(t - 0.9)) ** 3
      upper.rotation.x += 0.11 * dip + 0.27 * flourish
      upper.rotation.z += 0.08 * Math.cos(t - 0.55)
      upper.rotation.y += 0.26 * Math.sin(t - 0.55) - 0.08 * step
      head.rotation.x += 0.17 * dip - 0.05 + 0.14 * flourish
      head.rotation.y += 0.2 * Math.sin(t + 0.36)
      head.rotation.z -= 0.15 * Math.cos(t)
    },
    gesture(arm, s, time, step, flourish) {
      const t = time * 2.15 * s
      arm.rotation.x -= 0.19 * Math.cos(t) + 0.05 * step
      arm.rotation.y = -s * (0.32 + 0.29 * Math.sin(t - 0.61))
      arm.rotation.z += s * (0.24 + 0.32 * Math.sin(t) + 0.26 * flourish)
    },
    wrist(hand, s, time, _step, flourish) {
      const t = time * 2.15 * s
      hand.rotation.set(0.47 * Math.cos(t) + 0.22 * Math.sin(3 * t), s * (0.28 + 0.45 * Math.sin(t)), -s * (0.44 + 0.34 * Math.cos(t * 3) - 0.54 * flourish))
    },
  },
  morocco: {
    // A quick look over her glasses, then a slow invitation to sit beside her.
    pose(upper, head, time, step, flourish) {
      const t = 1.07 * time
      const peek = Math.max(0, Math.cos(t)) ** 4
      upper.rotation.y += 0.21 * Math.cos(t - 0.61) - 0.05 * step
      upper.rotation.z += 0.055 * Math.sin(t)
      head.rotation.z += 0.17 * Math.cos(t + 0.25)
      head.rotation.x += 0.26 * peek - 0.07 * flourish
      head.rotation.y += 0.17 * Math.cos(t * 2)
    },
    gesture(arm, s, time, step, flourish) {
      const offer = (Math.sin(time * 1.07 - 1.55) + 1) * 0.5
      arm.rotation.x += 0.28 * offer + 0.06 * step
      arm.rotation.y = -s * (0.32 + 0.72 * offer - 0.18 * flourish)
      arm.rotation.z += s * (0.39 * offer - 0.07)
    },
    wrist(hand, s, time, step, flourish) {
      const t = time * 1.07
      hand.rotation.set(0.52 * Math.cos(t) + 0.27 * flourish, s * (0.21 * Math.sin(2 * t) + 0.06 * step), s * (0.43 * Math.cos(t - 0.73) - 0.06))
    },
  },
  amazons: {
    // A sprinter's counter-rotation. The chin stays level as each fist comes forward.
    pose(upper, head, time, step, flourish) {
      const wind = Math.sin(time * 2.45)
      upper.rotation.x += 0.13 * step ** 2 + 0.05 * wind - 0.07 * flourish
      upper.rotation.y += 0.22 * step + 0.09 * wind
      head.rotation.y -= 0.2 * step + 0.13 * wind
      head.rotation.x += 0.05 * Math.sin(time * 3) - 0.07 * step ** 2
      head.rotation.z += 0.044 * Math.sin(time * 2.45)
    },
    gesture(arm, s, time, step, flourish) {
      const beat = 0.18 * Math.sin(time * 2.45 + 0.64)
      arm.rotation.x += s * (0.66 * step + beat) - (s > 0 ? 0.45 : 0.17) * flourish
      arm.rotation.y = -s * (0.11 + 0.21 * flourish)
      arm.rotation.z += s * (0.05 * Math.cos(time * 2.45) + 0.28 * flourish)
    },
    wrist(hand, s, time, step, flourish) {
      hand.rotation.set(0.13 * Math.sin(time * 2.45) - 0.12 * step * s, s * (-0.24 + 0.27 * flourish), s * (0.14 - 0.16 * step))
    },
  },
  andes: {
    // Check where the next stair falls, then lift both hands for balance.
    pose(upper, head, time, step, flourish) {
      const t = 1.46 * time
      const rise = 0.5 * (1 + Math.cos(t))
      upper.position.y += rise + 0.69 * step ** 2
      upper.rotation.z += 0.061 * Math.sin(t) - 0.06 * step
      head.rotation.x += 0.14 - 0.27 * rise - 0.05 * flourish
      head.rotation.z += 0.1 * Math.sin(t + 0.3) + 0.08 * step
      head.rotation.y += 0.22 * Math.sin(t - 1.37)
    },
    gesture(arm, s, time, step, flourish) {
      const t = 1.46 * time
      arm.rotation.x += s * (0.27 * step + 0.21 * Math.sin(t)) - 0.09 * flourish
      arm.rotation.y = -s * (0.19 + 0.26 * Math.cos(t + s) + 0.39 * flourish)
      arm.rotation.z += s * (0.17 * Math.cos(t) + 0.12) - 0.24 * step
    },
    wrist(hand, s, time, step, flourish) {
      const reach = 0.5 * (1 + Math.sin(1.46 * time + s))
      hand.rotation.set(0.39 * reach + 0.27 * step, -s * (0.53 * reach + 0.35 * flourish), s * (0.62 - reach))
    },
  },
  mali: {
    // A quiet appraisal, one open palm, and a sweeping presentation of the treasury.
    pose(upper, head, time, step, flourish) {
      const t = 0.97 * time
      upper.rotation.y += 0.27 * Math.sin(t) + 0.04 * step
      upper.rotation.x += 0.04 * Math.cos(t) + 0.07 * flourish
      head.rotation.y += 0.21 * Math.sin(t + 0.69) - 0.15 * step
      head.rotation.z += 0.14 * Math.cos(t - 0.42)
      head.rotation.x += 0.18 * Math.sin(2 * t) + 0.06
    },
    gesture(arm, s, time, step, flourish) {
      const offer = 0.5 + 0.5 * s * Math.cos(time * 0.97)
      arm.rotation.x += 0.36 - 0.51 * offer + 0.13 * s * step
      arm.rotation.y = -s * (0.66 + 0.47 * Math.sin(time * 0.97) + 0.16 * flourish)
      arm.rotation.z += s * (0.45 * offer + 0.14 * flourish - 0.15)
    },
    wrist(hand, s, time, step, flourish) {
      const t = time * 0.97
      hand.rotation.set(0.51 * Math.cos(t) - 0.12 * step, -s * (0.91 + 0.6 * Math.sin(t - s)), s * (0.29 * Math.sin(2 * t) + 0.23 * flourish))
    },
  },
  fae: {
    // A gardener inspecting a bloom. The pollen catches her mid-sniff.
    pose(upper, head, time, step, flourish) {
      const t = 2.26 * time
      const peek = Math.max(0, Math.sin(t * 0.5)) ** 4
      upper.rotation.x += 0.092 * peek + 0.034 * Math.sin(t)
      upper.rotation.z += 0.039 * Math.sin(t + 0.15)
      head.rotation.x += 0.24 * peek - 0.058 * Math.cos(t) - 0.14 * flourish
      head.rotation.z += 0.087 * Math.sin(t + 0.74) + 0.09 * step
      head.rotation.y += 0.19 * Math.cos(t - 0.38)
    },
    gesture(arm, s, time, step, flourish) {
      const t = 2.26 * time + s
      arm.rotation.z += s * (0.18 + 0.22 * Math.sin(t) + 0.11 * step)
      arm.rotation.x -= 0.12 + 0.22 * Math.sin(t + 1.53) + 0.14 * flourish
      arm.rotation.y = -s * (0.06 + 0.31 * Math.cos(t))
    },
    wrist(hand, s, time, step, flourish) {
      const t = 4.52 * time + s
      hand.rotation.set(0.52 * Math.cos(t) - 0.09 * step, s * (0.31 + 0.36 * Math.sin(t)), s * (0.43 * Math.cos(t) + 0.28 * flourish))
    },
  },
}
