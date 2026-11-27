import { describe, expect, test } from 'vitest'
import { layersShown, skyLight, weekReveal } from './reveal'

describe('skyLight', () => {
  test.each([
    [0, 0.25],
    [0.5, 0.625],
    [1, 1],
    [-1, 0.25],
    [3, 1],
    [Number.NaN, 0.25],
  ])('progress %d gives light %d', (progress, light) => {
    expect(skyLight(progress)).toBeCloseTo(light)
  })
})

describe('weekReveal', () => {
  test.each([
    ['no sessions yet', 0, 5, 0],
    ['two of five', 2, 5, 0.4],
    ['the full plan', 5, 5, 1],
    ['an extra session past the plan', 6, 5, 1],
    ['a split with no days', 3, 0, 0],
  ])('%s', (_label, done, planned, reveal) => {
    expect(weekReveal(done, planned)).toBeCloseTo(reveal)
  })
})

describe('layersShown', () => {
  test.each([
    [0, 5, 0],
    [0.4, 5, 2],
    [0.39, 5, 1],
    [1, 5, 5],
    // Floating point: 3/5 is 0.6000000000000001 and must still show three layers.
    [3 / 5, 5, 3],
  ])('reveal %d of %d layers shows %d', (reveal, count, shown) => {
    expect(layersShown(reveal, count)).toBe(shown)
  })
})
