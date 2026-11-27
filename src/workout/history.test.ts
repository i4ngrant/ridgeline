import { describe, expect, test } from 'vitest'
import type { Workout } from '../data/types'
import { bestSet, e1rm, progressFor, recordsIn, weekLabel } from './history'

const w = (id: string, date: string, entries: Workout['entries']): Workout => ({ id, date, splitDayId: 'd', splitDayName: 'Push', entries })

describe('e1rm', () => {
  test('Epley estimate: 100 × 5 is about 116.7', () => {
    expect(e1rm({ weight: 100, reps: 5 })).toBeCloseTo(116.67, 1)
  })

  test('a single is its own weight', () => {
    expect(e1rm({ weight: 200, reps: 1 })).toBe(200)
  })
})

describe('bestSet', () => {
  test('picks the highest estimated max, not the heaviest weight', () => {
    expect(bestSet([{ weight: 200, reps: 1 }, { weight: 180, reps: 6 }])).toEqual({ weight: 180, reps: 6 })
  })

  test('bodyweight sets compare by reps', () => {
    expect(bestSet([{ weight: 0, reps: 8 }, { weight: 0, reps: 11 }])).toEqual({ weight: 0, reps: 11 })
  })
})

// newest first, as the store returns them
const history = [
  w('c', '2026-11-20T18:00:00.000Z', [{ exerciseId: 'bench', sets: [{ weight: 190, reps: 5 }] }]),
  w('b', '2026-11-13T18:00:00.000Z', [{ exerciseId: 'bench', sets: [{ weight: 180, reps: 5 }] }]),
  w('a', '2026-11-06T18:00:00.000Z', [
    { exerciseId: 'bench', sets: [{ weight: 185, reps: 5 }] },
    { exerciseId: 'row', sets: [{ weight: 135, reps: 8 }] },
  ]),
]

describe('progressFor', () => {
  test('lists the best set per workout, oldest first', () => {
    expect(progressFor(history, 'bench').map((p) => [p.date.slice(0, 10), p.weight, p.reps])).toEqual([
      ['2026-11-06', 185, 5],
      ['2026-11-13', 180, 5],
      ['2026-11-20', 190, 5],
    ])
  })

  test('skips workouts without the exercise', () => {
    expect(progressFor(history, 'row')).toHaveLength(1)
  })
})

describe('recordsIn', () => {
  test('marks a set that beats every earlier one, but not the first time an exercise is done', () => {
    expect([...recordsIn(history)].sort()).toEqual(['c:bench'])
  })
})

describe('weekLabel', () => {
  const now = new Date(2026, 10, 27, 12) // Friday 27 Nov
  test.each([
    [new Date(2026, 10, 23, 9), 'This week'],
    [new Date(2026, 10, 22, 20), 'Last week'],
    [new Date(2026, 10, 12, 9), 'Week of 9 Nov'],
  ])('%s → %s', (date, label) => {
    expect(weekLabel(date, now, 'en-GB')).toBe(label)
  })
})
