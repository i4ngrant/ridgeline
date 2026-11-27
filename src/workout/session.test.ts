import { describe, expect, test } from 'vitest'
import type { Split, Workout } from '../data/types'
import { buildSession, currentSet, logSet, nextDayIndex, progress, SessionError, toWorkout, unlogSet } from './session'

const split: Split = {
  id: 's',
  name: 'S',
  days: [
    { id: 's:push', name: 'Push', exerciseIds: ['bench', 'ohp'] },
    { id: 's:pull', name: 'Pull', exerciseIds: ['row'] },
    { id: 's:legs', name: 'Legs', exerciseIds: ['squat'] },
  ],
}

const workout = (splitDayId: string, entries: Workout['entries'], date = '2026-11-20T18:00:00.000Z'): Workout => ({
  id: crypto.randomUUID(),
  date,
  splitDayId,
  splitDayName: '',
  entries,
})

describe('nextDayIndex', () => {
  test('starts at the first day with no history', () => {
    expect(nextDayIndex(split, [])).toBe(0)
  })

  test('follows the most recent workout in this split', () => {
    expect(nextDayIndex(split, [workout('s:pull', [])])).toBe(2)
  })

  test('wraps from the last day back to the first', () => {
    expect(nextDayIndex(split, [workout('s:legs', [])])).toBe(0)
  })

  test('ignores workouts from other splits', () => {
    expect(nextDayIndex(split, [workout('other:day', []), workout('s:push', [])])).toBe(1)
  })
})

describe('buildSession', () => {
  test('prefills each exercise from its most recent sets', () => {
    const history = [workout('s:push', [{ exerciseId: 'bench', sets: [{ reps: 5, weight: 185 }, { reps: 4, weight: 185 }] }])]
    const s = buildSession(split.days[0], history)

    expect(s.entries[0].sets).toEqual([
      { reps: 5, weight: 185, last: { reps: 5, weight: 185 }, done: false },
      { reps: 4, weight: 185, last: { reps: 4, weight: 185 }, done: false },
    ])
  })

  test('gives an exercise with no history three empty sets', () => {
    const s = buildSession(split.days[0], [])
    expect(s.entries[1].sets).toEqual([
      { reps: null, weight: null, last: null, done: false },
      { reps: null, weight: null, last: null, done: false },
      { reps: null, weight: null, last: null, done: false },
    ])
  })
})

describe('logging', () => {
  const fresh = () => buildSession(split.days[0], [])

  test('the current set moves through exercises in order', () => {
    let s = fresh()
    expect(currentSet(s)).toEqual({ entry: 0, set: 0 })
    for (let i = 0; i < 3; i++) s = logSet(s, 0, i, { reps: 5, weight: 100 })
    expect(currentSet(s)).toEqual({ entry: 1, set: 0 })
  })

  test('logging records the values and counts toward progress', () => {
    const s = logSet(fresh(), 0, 0, { reps: 8, weight: 0 })
    expect(s.entries[0].sets[0]).toMatchObject({ reps: 8, weight: 0, done: true })
    expect(progress(s)).toEqual({ done: 1, total: 6 })
  })

  test.each([
    ['zero reps', { reps: 0, weight: 100 }],
    ['fractional reps', { reps: 2.5, weight: 100 }],
    ['negative weight', { reps: 5, weight: -5 }],
    ['missing reps', { reps: null, weight: 100 }],
  ])('refuses %s', (_label, values) => {
    expect(() => logSet(fresh(), 0, 0, values)).toThrow(SessionError)
  })

  test('no current set once everything is logged', () => {
    let s = fresh()
    s.entries.forEach((e, ei) => e.sets.forEach((_, si) => (s = logSet(s, ei, si, { reps: 5, weight: 50 }))))
    expect(currentSet(s)).toBeNull()
  })
})

describe('toWorkout', () => {
  test('keeps only logged sets and drops exercises with none', () => {
    const s = logSet(buildSession(split.days[0], []), 0, 1, { reps: 5, weight: 135 })
    expect(toWorkout(s, '2026-11-27T18:00:00.000Z')).toEqual({
      date: '2026-11-27T18:00:00.000Z',
      splitDayId: 's:push',
      entries: [{ exerciseId: 'bench', sets: [{ reps: 5, weight: 135 }] }],
    })
  })

  test('refuses a session with nothing logged', () => {
    expect(() => toWorkout(buildSession(split.days[0], []), '2026-11-27T18:00:00.000Z')).toThrow(SessionError)
  })
})

describe('unlogSet', () => {
  test('makes a logged set current again and keeps its values for editing', () => {
    const logged = logSet(buildSession(split.days[0], []), 0, 0, { reps: 5, weight: 100 })
    const undone = unlogSet(logged, 0, 0)
    expect(undone.entries[0].sets[0]).toMatchObject({ reps: 5, weight: 100, done: false })
    expect(currentSet(undone)).toEqual({ entry: 0, set: 0 })
  })
})
