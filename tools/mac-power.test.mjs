import { expect, test } from 'vitest'
import { checkDischarge, checkMeter, powerBetween } from './mac-power.mjs'

// Synthetic tuples only. CI never needs to read a physical battery.
const sample = {
  BatteryPower: 0,
  SystemPowerIn: 10000,
  SystemLoad: 10000,
  SystemCurrentIn: 500,
  SystemVoltageIn: 20000,
  AccumulatedSystemLoad: 3000000,
  SystemLoadAccumulatorCount: 300,
  AccumulatedSystemPowerIn: 1200000,
  SystemPowerInAccumulatorCount: 120,
}
const start = checkMeter(sample, 0)
const end = checkMeter(
  {
    ...sample,
    AccumulatedSystemLoad: 3570000,
    SystemLoadAccumulatorCount: 357,
    AccumulatedSystemPowerIn: 1770000,
    SystemPowerInAccumulatorCount: 177,
  },
  60000,
)

test('whole-computer AC measures watts per sample, independently of polling frequency', () => {
  expect(powerBetween(start, end)).toEqual({
    seconds: 60,
    readings: 57,
    watts: 10,
    inputWatts: 10,
    whPerMinute: 0.167,
    maxScaleErrorPct: 0,
  })
})

test('incomplete or incompatible power data does not become an energy figure', () => {
  for (const change of [
    { SystemPowerIn: undefined },
    { SystemCurrentIn: 30 },
    { SystemLoad: 0 },
    { BatteryPower: 1 },
    { BatteryPower: -1 },
    { SystemPowerInAccumulatorCount: -1 },
  ])
    expect(() => checkMeter({ ...sample, ...change }, 0)).toThrow()
  for (const invalid of [start, { ...end, inputSum: 1900000 }, { ...end, ms: -1 }])
    expect(() => powerBetween(start, invalid)).toThrow()
  expect(() => powerBetween(end, start)).toThrow()
})

const unplugged = {
  ...sample,
  SystemLoad: 7600,
  BatteryPower: -7600,
  SystemPowerIn: 0,
  SystemVoltageIn: 0,
  SystemCurrentIn: 0,
  BatteryDischargeAccumulatorCount: 94,
  AccumulatedBatteryDischarge: -752000,
}
const before = checkDischarge(unplugged, 0, 85)
const after = checkDischarge(
  {
    ...unplugged,
    AccumulatedSystemLoad: 3433200,
    SystemLoadAccumulatorCount: 357,
    BatteryDischargeAccumulatorCount: 151,
    AccumulatedBatteryDischarge: -1185200,
  },
  60000,
  84,
)
test('a battery reading uses the same window for discharge and load', () => {
  expect(powerBetween(before, after)).toEqual({
    seconds: 60,
    readings: 57,
    watts: 7.6,
    dischargeWatts: 7.6,
    chargeStart: 85,
    chargeEnd: 84,
    whPerMinute: 0.127,
    differencePct: 0,
  })
})
test('unplugged measurements cannot include a wake gap, charging or inconsistent discharge', () => {
  for (const invalid of [
    end,
    { ...after, mainsCount: 121 },
    { ...after, inputCount: 150 },
    { ...after, inputSum: 1300000 },
    { ...after, ms: 2000 },
    { ...after, charge: 90 },
  ])
    expect(() => powerBetween(before, invalid)).toThrow()
  for (const change of [
    { BatteryPower: 1 },
    { SystemPowerIn: 100 },
    { SystemLoad: 15000 },
    { SystemPowerInAccumulatorCount: -1 },
    { AccumulatedBatteryDischarge: undefined },
  ])
    expect(() => checkDischarge({ ...unplugged, ...change }, 0, 40)).toThrow()
  expect(() => checkDischarge(unplugged, 0, 29)).toThrow()
})
