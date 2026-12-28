export const graphicsTestSeed = 73
export const medalSize = 192
export const xboxLight = { direction: [-0.44, 0.78, 0.44], ambient: 0.62, strength: 0.76 } as const
export const graphicsModes = ['high', 'medium', 'low', 'safe', 'xbox'] as const
export type GraphicsMode = (typeof graphicsModes)[number]

export type GraphicsProfile = {
  pixelRatio: number
  pixelBudget: number
  shadowSize: number
  multisampling: number
  depthSamples: number
  blur: number
  reflection: readonly [number, number]
  reflectionIdle: number
  reflectionMoving: number
}

const safe: GraphicsProfile = {
  pixelRatio: 1,
  pixelBudget: 1280 * 720,
  shadowSize: 0,
  multisampling: 0,
  depthSamples: 0,
  blur: 0,
  reflection: [1, 1],
  reflectionIdle: 0,
  reflectionMoving: 0,
}

export const graphicsProfiles: Record<GraphicsMode, GraphicsProfile> = {
  safe,
  xbox: safe,
  high: {
    pixelRatio: 1.7,
    pixelBudget: 3_300_000,
    shadowSize: 3072,
    multisampling: 4,
    depthSamples: 16,
    blur: 1,
    reflection: [800, 500],
    reflectionIdle: 0.16,
    reflectionMoving: 0,
  },
  medium: {
    pixelRatio: 1.25,
    pixelBudget: 2_200_000,
    shadowSize: 2048,
    multisampling: 2,
    depthSamples: 8,
    blur: 0.62,
    reflection: [600, 375],
    reflectionIdle: 0.2,
    reflectionMoving: 0.08,
  },
  low: {
    pixelRatio: 1,
    pixelBudget: 1_300_000,
    shadowSize: 1024,
    multisampling: 0,
    depthSamples: 4,
    blur: 0,
    reflection: [400, 250],
    reflectionIdle: 0.28,
    reflectionMoving: 0.16,
  },
}

export const safeFrameInterval = 1000 / 30

// A small page bounds allocation for rare troop types and lets each camera cull whole groups.
export const troopPageSize = 64

// Orthographic view height and nearby troop count. Separate exit thresholds prevent flicker.
export const crowdDetail = { enter: 90, leave: 65, height: 19, close: 17, density: 0.4 }

// Large groups of moving health bars can force a repaint of every blurred shadow.
// Leave the hint on through small count changes near the edge of the camera.
export const healthLayers = { enter: 72, leave: 56 }

// At strategic zoom even a small patrol occupies very few pixels per fighter.
export const wideView = {
  enter: 30,
  leave: 29,
  depthSamples: 8,
  stoneRadius: 0.16,
  reflectionMoving: 0.075,
  reflectionIdle: 0.32,
}
