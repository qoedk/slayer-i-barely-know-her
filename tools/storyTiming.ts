import { peace } from '../tests/storyTiming'

// Both contenders, both approaches from chapter seven, both command
// sequences, and up to four and a half seconds between the orders.
console.log(
  'seed,orders,commander,approachDelay,horseDelay,siegeDelay,readyTick,cavalryCut,catapultsCut,reloaded,reinforced,army,tick,mode',
)
let failed = 0
for (const orders of ['AAAAAAABB', 'AABAAAABB', 'AAAAAABBB', 'AABAAABBB'])
  for (const setup of [0, 20, 40, 60])
    for (const first of [0, 15, 30])
      for (const gap of [0, 10, 30, 60, 90])
        for (const reversed of [false, true]) {
          if (!gap && reversed) continue
          const [horses, siege] = reversed ? ([first + gap, first] as const) : ([first, first + gap] as const)
          const { r, player, b, s, ready, cut, reloaded, reinforced } = peace(
            orders,
            setup,
            horses,
            siege,
            true,
            true,
          )
          console.log(
            [
              r.seed,
              orders,
              player,
              setup,
              horses,
              siege,
              ready,
              ...cut,
              reloaded,
              reinforced,
              s.war.army.length,
              s.tick,
              b.mode,
            ].join(','),
          )
          if (b.mode !== 'order' || cut.some((n) => n <= 0 || n > 600)) failed++
        }
if (failed) throw Error(failed + ' losses')
