const clamp01 = (n: number) => (Number.isNaN(n) ? 0 : Math.min(Math.max(n, 0), 1))

/** Sky brightness for a session: pre-dawn (0.25) at the first set, full first light when every set is logged. */
export const skyLight = (progress: number) => 0.25 + 0.75 * clamp01(progress)

/** How much of this week's landscape is drawn in: sessions done against the split's plan, capped at the full scene. */
export const weekReveal = (done: number, planned: number) => (planned > 0 ? clamp01(done / planned) : 0)

/** Layers drawn in (back to front) for a reveal; the rest show as faint outlines still to earn. */
// The epsilon absorbs float error such as 3/5*5 = 3.0000000000000004 or 0.6*5 = 2.9999999999999996.
export const layersShown = (reveal: number, count: number) => Math.floor(clamp01(reveal) * count + 1e-9)
