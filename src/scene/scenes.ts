import type { SceneId } from '../data/types'
import { peakPoints, peakShade, ridge, ridgeHeights, sharpFill, smoothFill, snowCaps, treeline } from './terrain'

export type Layer = {
  /** Silhouette path in the 400×200 viewBox. */
  d: string
  fill: string
  /** Optional detail drawn inside the silhouette (shade, snow, rock), clipped to it. */
  detail?: { d: string; fill: string; opacity: number }[]
}

export type SceneDef = {
  name: string
  /** Sky from zenith to horizon at full light. */
  sky: [string, string, string, string]
  sun: { x: number; color: string }
  /** Horizontal bands of mist: y and thickness, drawn after the layer with the same index. */
  mist: { after: number; y: number; h: number; opacity: number }[]
  /** Water below the horizon (coast only). */
  sea?: { y: number; top: string; bottom: string }
  /** Back to front. Colours fall from sky-tinted to basalt for atmospheric depth. */
  layers: Layer[]
}

function forest(): SceneDef {
  const hills = ridgeHeights(37, 146, 9, 20, 0.3)
  const near = ridgeHeights(51, 180, 6, 30, 0.3)
  return {
    name: 'Forest',
    sky: ['#202a36', '#3a4552', '#87694c', '#eaa556'],
    sun: { x: 286, color: '#f6c06a' },
    mist: [
      { after: 0, y: 112, h: 18, opacity: 0.22 },
      { after: 1, y: 136, h: 16, opacity: 0.28 },
    ],
    layers: [
      { d: ridge(11, 110, 16, 30, 0.2), fill: '#46525a' },
      { d: ridge(23, 128, 14, 22, 0.4), fill: '#2c3837' },
      { d: smoothFill(hills) + treeline(37, hills, 6, 12, 22), fill: '#1b241e' },
      { d: smoothFill(near) + treeline(52, near, 11, 26, 48), fill: '#0e120d' },
    ],
  }
}

function alpine(): SceneDef {
  const far = peakPoints(5, 132, [{ x: 40, h: 40 }, { x: 92, h: 62 }, { x: 178, h: 48 }, { x: 290, h: 86 }, { x: 330, h: 64 }, { x: 392, h: 42 }], 2.4)
  const mid = peakPoints(9, 154, [{ x: 10, h: 52 }, { x: 122, h: 72 }, { x: 160, h: 50 }, { x: 236, h: 44 }, { x: 352, h: 60 }], 3.2)
  const slope = ridgeHeights(13, 164, 8, 20, 0.3)
  const meadow = ridgeHeights(17, 184, 5, 30, 0.2)
  return {
    name: 'Alpine',
    sky: ['#1b2638', '#34465f', '#8f766a', '#f0b77c'],
    sun: { x: 214, color: '#f8cf8a' },
    mist: [{ after: 1, y: 146, h: 16, opacity: 0.22 }],
    layers: [
      {
        d: sharpFill(far),
        fill: '#52606f',
        detail: [
          { d: peakShade(far, 7, 132), fill: '#1c2430', opacity: 0.35 },
          { d: snowCaps(far, 6, 8), fill: '#dbe2e8', opacity: 0.55 },
        ],
      },
      {
        d: sharpFill(mid),
        fill: '#323f4e',
        detail: [
          { d: peakShade(mid, 11, 154), fill: '#141b24', opacity: 0.4 },
          { d: snowCaps(mid, 10, 10), fill: '#e6ecef', opacity: 0.66 },
        ],
      },
      { d: smoothFill(slope) + treeline(13, slope, 5, 9, 17), fill: '#18221e' },
      { d: smoothFill(meadow) + treeline(18, meadow, 30, 30, 52, 290, 408) + treeline(19, meadow, 34, 22, 40, -8, 70), fill: '#0e120d' },
    ],
  }
}

function coast(): SceneDef {
  const horizon = 132
  // Headlands are explicit profiles: a cliff needs a sheer face, which noise can't give.
  const farHead: [number, number][] = [[-10, 114], [30, 110], [70, 113], [110, 120], [140, 128], [160, horizon]]
  const midHead: [number, number][] = [[214, horizon], [220, 116], [226, 109], [240, 106], [270, 104], [300, 101], [330, 103], [356, 100], [384, 102], [410, 99]]
  // Two sea stacks standing off the mid headland.
  const stacks = sharpFill([[186, horizon + 1], [188, 120], [191, 116], [195, 117], [197, 124], [198, horizon + 1]], horizon + 1) +
    sharpFill([[202, horizon + 1], [203, 126], [206, 124], [208, horizon + 1]], horizon + 1)
  const cliffTop: [number, number][] = [[318, 78], [336, 74], [362, 72], [390, 69], [410, 70]]
  const near: [number, number][] = [[296, 200], [298, 170], [302, 150], [300, 132], [305, 114], [308, 100], [312, 90], [318, 83], [326, 79], ...cliffTop.slice(1)]
  // Rock strata on the cliff face: slanted bands, lighter where they catch the light.
  const strata = [[98, 2.2], [117, 1.2], [131, 2.8], [152, 1.6], [171, 2.4]]
    .map(([y, t], i) => `M300 ${y} C330 ${y - 4} 360 ${y - 9 - i} 410 ${y - 16 - i} L410 ${y - 16 - i + t} C360 ${y - 8 - i + t} 330 ${y - 3 + t} 300 ${y + t}Z`)
    .join(' ')
  const dune = ridgeHeights(61, 190, 4, 34, 0.2)
  return {
    name: 'Coast',
    sky: ['#1f2738', '#3c4a64', '#a8755c', '#f1aa66'],
    sun: { x: 96, color: '#f7c27a' },
    sea: { y: horizon, top: '#4a5a68', bottom: '#131c20' },
    mist: [{ after: 0, y: 126, h: 12, opacity: 0.22 }],
    layers: [
      { d: smoothFill(farHead, horizon + 1), fill: '#57636f' },
      { d: sharpFill(midHead, horizon + 1) + stacks, fill: '#34424a', detail: [{ d: 'M214 133 L356 133 L356 128 L214 129Z', fill: '#d9ded3', opacity: 0.25 }] },
      {
        d: sharpFill(near) + treeline(71, cliffTop, 8, 8, 16, 322, 408),
        fill: '#1b2420',
        detail: [
          { d: strata, fill: '#46544b', opacity: 0.35 },
          { d: 'M296 200 L300 170 L304 150 L302 132 L308 112 L312 96 L316 84 L322 84 L316 110 L312 150 L310 200Z', fill: '#0d110e', opacity: 0.6 },
        ],
      },
      { d: smoothFill(dune.filter(([x]) => x < 310)), fill: '#0e120d', detail: [{ d: 'M-10 189 C80 186 200 190 300 188 L300 192 C200 194 80 190 -10 193Z', fill: '#d9ded3', opacity: 0.12 }] },
    ],
  }
}

// Built once: the paths are deterministic, so there is nothing to recompute per render.
export const SCENE_DEFS: Record<SceneId, SceneDef> = { forest: forest(), alpine: alpine(), coast: coast() }
