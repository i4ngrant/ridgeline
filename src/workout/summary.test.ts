import { describe, expect, test } from 'vitest'
import type { Workout } from '../data/types'
import { summarize } from './summary'

const w = (id: string, date: string, sets: [number, number][], exerciseId = 'bench-press'): Workout => ({
  id,
  date,
  splitDayId: 'd',
  splitDayName: 'Push',
  entries: [{ exerciseId, sets: sets.map(([weight, reps]) => ({ weight, reps })) }],
})

describe('summarize', () => {
  test('counts sets and volume, with bodyweight sets adding no load', () => {
    const today = { ...w('b', '2026-11-27T18:00:00Z', [[100, 5], [100, 5]]), entries: [...w('b', '', [[100, 5], [100, 5]]).entries, { exerciseId: 'pull-up', sets: [{ weight: 0, reps: 8 }] }] }
    expect(summarize(today, [today])).toEqual({ sets: 3, volume: 1000, records: 0 })
  })

  test('counts records beaten in this workout only', () => {
    const before = w('a', '2026-11-20T18:00:00Z', [[100, 5]])
    const today = w('b', '2026-11-27T18:00:00Z', [[105, 5]])
    // History is newest first, as the store returns it.
    expect(summarize(today, [today, before]).records).toBe(1)
    expect(summarize(before, [today, before]).records).toBe(0)
  })
})
