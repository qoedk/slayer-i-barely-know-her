export const limits = {
  bucketMs: 1000,
  rows: 3600,
  events: 100,
  contextMs: 10000,
  detailMs: 60000,
  frames: 24000,
  freezeMs: 500,
  thresholds: [45, 30, 15],
  dropRatio: 0.6,
  sustain: 2,
  cooldownMs: 10000,
  histogramMs: 5000,
  slow: [1000 / 30, 50, 100],
  errors: 32,
  chartPoints: 480,
}

export const historyLimits = {
  intervalMs: 10000,
  intervals: 360,
  damageRows: 2000,
  events: 4000,
  rivalActivity: 2400,
  rivalOpening: 200,
  matches: 10,
  sampleSeconds: 30,
}
