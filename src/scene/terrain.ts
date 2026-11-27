// Deterministic silhouette generators. A seeded PRNG means every render (and every device)
// draws the same landscape, so the art reads as designed rather than random each load.
// All coordinates are in a 400×200 viewBox; y grows downward.

export const W = 400
export const H = 200

export function rng(seed: number) {
  let a = seed >>> 0
  // mulberry32: tiny, fast, good enough for shapes.
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Pt = [number, number]
const r1 = (n: number) => Math.round(n * 10) / 10

/** Smooth curve through points (Catmull-Rom as cubic Béziers), closed down to the bottom edge. */
export function smoothFill(pts: Pt[], bottom = H): string {
  let d = `M${r1(pts[0][0])} ${bottom} L${r1(pts[0][0])} ${r1(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const [p1, p2] = [pts[i], pts[i + 1]]
    const p3 = pts[i + 2] ?? p2
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return `${d} L${r1(pts[pts.length - 1][0])} ${bottom}Z`
}

/** Straight segments: crisp rock and peaks rather than rolling hills. */
export function sharpFill(pts: Pt[], bottom = H): string {
  return `M${r1(pts[0][0])} ${bottom} ${pts.map(([x, y]) => `L${r1(x)} ${r1(y)}`).join(' ')} L${r1(pts[pts.length - 1][0])} ${bottom}Z`
}

/**
 * Height of a ridge at x: two octaves of value noise plus a slow swell,
 * so near ranges get detail and far ones stay calm when `rough` is small.
 */
export function ridgeHeights(seed: number, base: number, amp: number, step: number, rough = 0.35): Pt[] {
  const rand = rng(seed)
  const phase = rand() * Math.PI * 2
  const pts: Pt[] = []
  let drift = 0
  for (let x = -step; x <= W + step; x += step) {
    drift = drift * 0.6 + (rand() - 0.5) * 2
    const swell = Math.sin(x / 70 + phase) * 0.6 + Math.sin(x / 31 + phase * 2) * 0.25
    pts.push([x, base - amp * (swell + drift * rough)])
  }
  return pts
}

export const ridge = (seed: number, base: number, amp: number, step = 24, rough = 0.35) =>
  smoothFill(ridgeHeights(seed, base, amp, step, rough))

/**
 * A massif: peaks joined by saddles. Each flank has its own slope and the rock edge
 * follows a random walk (not white noise), so faces read as weathered rather than ruled.
 */
export function peakPoints(seed: number, base: number, peaks: { x: number; h: number }[], jag = 3): Pt[] {
  const rand = rng(seed)
  const flanks = peaks.map(() => [0.62 + rand() * 0.5, 0.62 + rand() * 0.5])
  const pts: Pt[] = []
  let walk = 0
  for (let x = -10; x <= W + 10; x += 4) {
    let y = base
    peaks.forEach((p, i) => {
      const slope = x < p.x ? flanks[i][0] : flanks[i][1]
      // A shoulder part-way down each flank breaks the straight cone line.
      const dx = Math.abs(x - p.x)
      const shoulder = Math.max(0, 1 - Math.abs(dx - p.h * 0.45) / (p.h * 0.18)) * p.h * 0.08
      y = Math.min(y, base - p.h + dx * slope - shoulder)
    })
    walk = walk * 0.7 + (rand() - 0.5) * jag
    pts.push([x, y + walk])
  }
  return pts
}

const summits = (pts: Pt[]) => pts.filter(([, y], i) => i > 0 && i < pts.length - 1 && y <= pts[i - 1][1] && y <= pts[i + 1][1] && y < pts[i - 2]?.[1] && y < pts[i + 2]?.[1])

/** Snow hanging from each summit with a ragged lower edge, so caps look wind-blown rather than ruled. */
export function snowCaps(pts: Pt[], seed: number, depth: number): string {
  const rand = rng(seed)
  return summits(pts)
    .map(([x, y]) => {
      const d = depth * (0.7 + rand() * 0.6)
      const edge: Pt[] = []
      for (let k = 0; k <= 8; k++) {
        const t = k / 8
        // Deeper in the gullies (alternate points), shallower on the ribs.
        const drop = d * (0.7 + (k % 2 ? 0.7 : 0.1) * rand()) + d * 0.5 * Math.sin(t * Math.PI)
        edge.push([x + d * 2 - t * d * 4, y + drop])
      }
      return `M${r1(x)} ${r1(y - 2)} ${edge.map(([ex, ey]) => `L${r1(ex)} ${r1(ey)}`).join(' ')}Z`
    })
    .join(' ')
}

/**
 * Shadow side of each summit: everything east of a wandering divide that runs from the summit
 * to the foot. Clipped to the mountain by the caller, it gives the range a lit and a shaded face.
 */
export function peakShade(pts: Pt[], seed: number, base: number): string {
  const rand = rng(seed)
  return summits(pts)
    .map(([x, y]) => {
      const h = base - y
      const divide: Pt[] = []
      let wx = x
      for (let k = 1; k <= 6; k++) {
        wx += (h / 6) * (0.15 + rand() * 0.35)
        divide.push([wx, y + (h * k) / 6 + 4])
      }
      // Close back up along the real east flank (summit to the next saddle), so the shade
      // never extends past this peak into its neighbour.
      const i = pts.findIndex(([px, py]) => px === x && py === y)
      const flank: Pt[] = []
      for (let j = i + 1; j < pts.length; j++) {
        flank.push(pts[j])
        if (pts[j + 1] && pts[j + 1][1] < pts[j][1] - 1.5) break
      }
      const foot = flank[flank.length - 1] ?? [x, y]
      const ring: Pt[] = [[x, y], ...divide, [Math.max(foot[0], wx), base + 8], ...flank.reverse()]
      return `M${ring.map(([rx, ry]) => `${r1(rx)} ${r1(ry)}`).join(' L')}Z`
    })
    .join(' ')
}

/**
 * A conifer treeline standing on a ridge: each tree is a tiered spruce silhouette
 * (narrow tip, drooping branch layers) so the edge reads as forest, not triangles.
 */
export function treeline(seed: number, ground: Pt[], density: number, minH: number, maxH: number, from = -8, to = W + 8): string {
  const rand = rng(seed)
  const at = (x: number) => {
    for (let i = 1; i < ground.length; i++) {
      const [x0, y0] = ground[i - 1]
      const [x1, y1] = ground[i]
      if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
    }
    return ground[ground.length - 1][1]
  }
  let d = ''
  for (let x = from; x < to; x += density * (0.5 + rand())) {
    const h = minH + rand() * (maxH - minH)
    const w = h * (0.32 + rand() * 0.08)
    // Sink the trunk well below the ridge so it never shows a notch where the curve dips.
    const base = at(x) + 5
    const tiers = 4 + Math.floor(rand() * 2)
    // Left edge from tip down, zig-zagging out at each tier, then mirror up the right.
    const left: Pt[] = []
    for (let t = 1; t <= tiers; t++) {
      const f = t / tiers
      const y = base - h + h * f * 0.92
      left.push([x - (w / 2) * f, y], [x - (w / 2) * f * 0.62, y - h * 0.035])
    }
    const right = left.map(([lx, ly]) => [2 * x - lx, ly] as Pt).reverse()
    const trunk = Math.max(0.6, w * 0.06)
    const pts: Pt[] = [[x, base - h], ...left.slice(0, -1), [x - trunk, base - h * 0.06], [x - trunk, base], [x + trunk, base], [x + trunk, base - h * 0.06], ...right.slice(1)]
    // Reversed so each tree winds the same way as the ground it shares a path with;
    // opposite winding would cancel under the nonzero rule and punch holes where they overlap.
    pts.reverse()
    d += `M${pts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join(' L')}Z`
  }
  return d
}
