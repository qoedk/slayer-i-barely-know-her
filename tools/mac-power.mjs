// Optional, developer-only measurement on an Apple laptop.
// No imports from the game. Keep driver counters in memory, and never
// request device identifiers or save the battery's property dictionary.
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const rounded = (n) => Math.round(n * 1000) / 1000

function systemCounters() {
  if (process.platform !== 'darwin') throw Error('This measurement requires macOS')
  const raw = execFileSync(
    '/bin/sh',
    [
      '-c',
      '/usr/sbin/ioreg -arn AppleSmartBattery -d1 | /usr/bin/plutil -extract 0.PowerTelemetryData json -o - -',
    ],
    { encoding: 'utf8' },
  )
  return JSON.parse(raw)
}

export function readMeter(source = 'ac') {
  const values = systemCounters()
  const ms = performance.now()
  if (source === 'ac') return checkMeter(values, ms)
  if (source !== 'battery') throw Error('Unknown power source')
  // The driver can refresh amperage at a different instant from the
  // load counter. Compare whole discharge intervals with the same window.
  const [connected, charge] = execFileSync(
    '/bin/sh',
    [
      '-ec',
      'for k in ExternalConnected CurrentCapacity; do ' +
        '/usr/sbin/ioreg -arn AppleSmartBattery -d1 | /usr/bin/plutil -extract 0.$k raw -o - -; done',
    ],
    { encoding: 'utf8' },
  )
    .trim()
    .split(/\s+/)
  if (connected !== 'false') throw Error('Expected the Mac to be unplugged')
  return checkDischarge(values, ms, Number(charge))
}

export function checkDischarge(v, ms, charge) {
  const {
    SystemLoad,
    AccumulatedSystemLoad,
    SystemLoadAccumulatorCount,
    SystemPowerInAccumulatorCount,
    BatteryDischargeAccumulatorCount,
    AccumulatedBatteryDischarge,
  } = v
  const fields = [
    SystemLoad,
    AccumulatedSystemLoad,
    SystemLoadAccumulatorCount,
    BatteryDischargeAccumulatorCount,
    -AccumulatedBatteryDischarge,
    charge,
  ]
  if (fields.some((n) => !Number.isSafeInteger(n) || n <= 0) || charge > 100)
    throw Error('Battery readings unavailable')
  if (charge < 30) throw Error('Stop battery sampling below 30 percent')
  if (
    v.SystemPowerIn !== 0 ||
    v.BatteryPower !== -SystemLoad ||
    !Number.isSafeInteger(SystemPowerInAccumulatorCount) ||
    SystemPowerInAccumulatorCount < 0
  )
    throw Error('Expected battery discharge without external input')
  return {
    ms,
    count: SystemLoadAccumulatorCount,
    sum: AccumulatedSystemLoad,
    charge,
    mainsCount: SystemPowerInAccumulatorCount,
    inputCount: BatteryDischargeAccumulatorCount,
    inputSum: -AccumulatedBatteryDischarge,
  }
}

export function checkMeter(v, ms) {
  const {
    BatteryPower,
    SystemPowerIn,
    SystemCurrentIn,
    SystemVoltageIn,
    SystemLoad,
    AccumulatedSystemLoad,
    SystemLoadAccumulatorCount,
    AccumulatedSystemPowerIn,
    SystemPowerInAccumulatorCount,
  } = v
  const fields = [
    SystemPowerIn,
    SystemCurrentIn,
    SystemVoltageIn,
    SystemLoad,
    AccumulatedSystemLoad,
    SystemLoadAccumulatorCount,
    AccumulatedSystemPowerIn,
    SystemPowerInAccumulatorCount,
  ]
  if (fields.some((n) => !Number.isSafeInteger(n) || n <= 0))
    throw Error('The system power meter is unavailable or not on AC')
  if (BatteryPower !== 0) throw Error('Battery is charging or discharging')
  // Independently check the scale against the two instantaneous electrical
  // readings. These undocumented counters can vary by hardware or system.
  const inputMW = (SystemVoltageIn * SystemCurrentIn) / 1000
  if (Math.abs(inputMW / SystemPowerIn - 1) > 0.05 || Math.abs(SystemPowerIn / SystemLoad - 1) > 0.05)
    throw Error('Power readings disagree')
  return {
    ms,
    count: SystemLoadAccumulatorCount,
    sum: AccumulatedSystemLoad,
    inputCount: SystemPowerInAccumulatorCount,
    inputSum: AccumulatedSystemPowerIn,
    scaleErrorPct: rounded(100 * Math.abs(inputMW / SystemPowerIn - 1)),
  }
}

export function powerBetween(a, b) {
  const readings = b.count - a.count
  const inputs = b.inputCount - a.inputCount
  const battery = a.charge !== undefined
  const seconds = (b.ms - a.ms) / 1000
  const watts = (b.sum - a.sum) / readings / 1000
  if (readings < 1 || !(seconds > 0 && watts > 0) || battery !== (b.charge !== undefined))
    throw Error('No complete power interval or counter reset')
  const inputWatts = (b.inputSum - a.inputSum) / inputs / 1000
  const difference = Math.abs(inputWatts / watts - 1)
  if (inputs < 1 || !(difference < 0.05)) throw Error('Unstable power input across interval')
  if (battery) {
    if (b.mainsCount !== a.mainsCount || b.charge > a.charge)
      throw Error('Power source changed during battery interval')
    // Reject interrupted runs, including sleep with the lid closed.
    if (inputs !== readings || Math.abs(readings / seconds - 1) > 0.15)
      throw Error('Discontinuous battery interval')
  }
  return {
    seconds: rounded(seconds),
    readings,
    watts: rounded(watts),
    ...(battery
      ? {
          chargeStart: a.charge,
          chargeEnd: b.charge,
          dischargeWatts: rounded(inputWatts),
          differencePct: rounded(100 * difference),
        }
      : {
          inputWatts: rounded(inputWatts),
          maxScaleErrorPct: Math.max(a.scaleErrorPct, b.scaleErrorPct),
        }),
    whPerMinute: rounded(watts / 60),
  }
}

// Wait through a complete system update interval. A measurement that
// straddles the previous scene would attribute its work to the wrong one.
export async function nextReading(start = readMeter(), minimumReadings = 1) {
  for (let tries = 0; tries < 120; tries++) {
    await delay(1000)
    const { SystemLoadAccumulatorCount: count } = systemCounters()
    if (!Number.isSafeInteger(count) || count < start.count) throw Error('Power counter reset')
    if (count - start.count >= minimumReadings)
      return readMeter(start.charge === undefined ? 'ac' : 'battery')
  }
  throw Error('Mac power counter failed to advance within two minutes')
}
