import { describe, expect, test } from 'vitest'
import { createStore, ValidationError, type GymStore } from './store'
import type { GorillaStage, NewWorkout, Split } from './types'

// A fresh database per test, so seeding and ordering are never shared between tests.
const freshStore = (name = crypto.randomUUID()) => createStore(name)

const pushWorkout = (date: string): NewWorkout => ({
  date,
  splitDayId: 'preset-ppulsa:push',
  entries: [{ exerciseId: 'bench-press', sets: [{ reps: 5, weight: 185 }] }],
})

const customSplit = (overrides: Partial<Split> = {}): Split => ({
  id: 'mine',
  name: 'My Split',
  days: [{ id: 'mine:a', name: 'Day A', exerciseIds: ['back-squat', 'bench-press'] }],
  ...overrides,
})

describe('first run', () => {
  test('active split is the five-day default', async () => {
    const split = await freshStore().getActiveSplit()
    expect(split.days.map((d) => d.name)).toEqual(['Push', 'Pull', 'Legs', 'Upper', 'Shoulders & Arms'])
  })

  test('offers four presets whose exercises all exist', async () => {
    const store = freshStore()
    const splits = await store.listSplits()
    const exerciseIds = new Set((await store.listExercises()).map((e) => e.id))

    expect(splits.map((s) => s.id).sort()).toEqual(
      ['preset-full-body', 'preset-ppl', 'preset-ppulsa', 'preset-upper-lower'],
    )
    const missing = splits.flatMap((s) => s.days.flatMap((d) => d.exerciseIds)).filter((id) => !exerciseIds.has(id))
    expect(missing).toEqual([])
  })

  test('starts with a skinny baby gorilla and no bananas', async () => {
    expect(await freshStore().getGorilla()).toEqual({
      stage: 0,
      growthPoints: 0,
      bananas: 0,
      equippedItems: [],
      ownedItems: [],
    })
  })

  test('reopening the database keeps data instead of re-seeding', async () => {
    const name = crypto.randomUUID()
    const first = freshStore(name)
    await first.saveGorilla({ stage: 1, growthPoints: 40, bananas: 7, equippedItems: [], ownedItems: [] })
    await first.setActiveSplit('preset-ppl')

    const reopened = freshStore(name)
    expect((await reopened.getGorilla()).bananas).toBe(7)
    expect((await reopened.getActiveSplit()).id).toBe('preset-ppl')
  })
})

describe('exercises', () => {
  test('adds a custom exercise with a trimmed name and a new id', async () => {
    const store = freshStore()
    const added = await store.addExercise({ name: '  Pendlay Row ', muscleGroup: 'back' })

    expect(added.name).toBe('Pendlay Row')
    expect(added.id).not.toBe('')
    expect(await store.listExercises()).toContainEqual(added)
  })

  test.each([
    ['a blank name', '   '],
    ['a name that already exists, ignoring case', 'bench PRESS'],
  ])('rejects %s', async (_label, name) => {
    await expect(freshStore().addExercise({ name, muscleGroup: 'chest' })).rejects.toThrow(ValidationError)
  })
})

describe('splits', () => {
  test('saving a split with an existing id replaces it', async () => {
    const store = freshStore()
    await store.saveSplit(customSplit())
    await store.saveSplit(customSplit({ name: 'Renamed' }))

    const mine = (await store.listSplits()).filter((s) => s.id === 'mine')
    expect(mine.map((s) => s.name)).toEqual(['Renamed'])
  })

  test.each<[string, Partial<Split>]>([
    ['a blank name', { name: ' ' }],
    ['no days', { days: [] }],
    ['an unknown exercise', { days: [{ id: 'mine:a', name: 'A', exerciseIds: ['not-real'] }] }],
    ['a day with a blank name', { days: [{ id: 'mine:a', name: '', exerciseIds: ['bench-press'] }] }],
    [
      'duplicate day ids',
      {
        days: [
          { id: 'mine:a', name: 'A', exerciseIds: ['bench-press'] },
          { id: 'mine:a', name: 'B', exerciseIds: ['back-squat'] },
        ],
      },
    ],
    ['a day id used by another split', { days: [{ id: 'preset-ppl:push', name: 'A', exerciseIds: ['bench-press'] }] }],
  ])('rejects a split with %s', async (_label, overrides) => {
    const store = freshStore()
    await expect(store.saveSplit(customSplit(overrides))).rejects.toThrow(ValidationError)
    expect((await store.listSplits()).some((s) => s.id === 'mine')).toBe(false)
  })

  test('switches the active split', async () => {
    const store = freshStore()
    await store.saveSplit(customSplit())
    await store.setActiveSplit('mine')
    expect((await store.getActiveSplit()).name).toBe('My Split')
  })

  test('refuses to activate a split that does not exist', async () => {
    const store = freshStore()
    await expect(store.setActiveSplit('nope')).rejects.toThrow(ValidationError)
    expect((await store.getActiveSplit()).id).toBe('preset-ppulsa')
  })
})

describe('workouts', () => {
  test('logging copies the day name and assigns an id', async () => {
    const logged = await freshStore().logWorkout(pushWorkout('2026-11-27T18:00:00.000Z'))
    expect(logged.splitDayName).toBe('Push')
    expect(logged.id).not.toBe('')
  })

  test('history stays readable after the split it came from is edited', async () => {
    const store = freshStore()
    await store.saveSplit(customSplit())
    await store.logWorkout({ ...pushWorkout('2026-11-27T18:00:00.000Z'), splitDayId: 'mine:a' })
    await store.saveSplit(customSplit({ days: [{ id: 'mine:b', name: 'Day B', exerciseIds: ['deadlift'] }] }))

    const [workout] = await store.listWorkouts()
    expect(workout.splitDayName).toBe('Day A')
  })

  test('lists newest first, whatever order they were logged in', async () => {
    const store = freshStore()
    await store.logWorkout(pushWorkout('2026-11-25T18:00:00.000Z'))
    await store.logWorkout(pushWorkout('2026-11-27T18:00:00.000Z'))
    await store.logWorkout(pushWorkout('2026-11-26T18:00:00.000Z'))

    const dates = (await store.listWorkouts()).map((w) => w.date)
    expect(dates).toEqual(['2026-11-27T18:00:00.000Z', '2026-11-26T18:00:00.000Z', '2026-11-25T18:00:00.000Z'])
  })

  test('sorts by actual time when dates use different UTC offsets', async () => {
    const store = freshStore()
    // 08:00 at +09:00 is 23:00 UTC the previous day: earlier than 10:00Z, though it sorts later as text.
    await store.logWorkout(pushWorkout('2026-11-27T08:00:00+09:00'))
    await store.logWorkout(pushWorkout('2026-11-26T10:00:00.000Z'))

    const dates = (await store.listWorkouts()).map((w) => w.date)
    expect(dates).toEqual(['2026-11-26T23:00:00.000Z', '2026-11-26T10:00:00.000Z'])
  })

  test('limit returns only the newest workouts', async () => {
    const store = freshStore()
    await store.logWorkout(pushWorkout('2026-11-25T18:00:00.000Z'))
    await store.logWorkout(pushWorkout('2026-11-27T18:00:00.000Z'))

    const dates = (await store.listWorkouts({ limit: 1 })).map((w) => w.date)
    expect(dates).toEqual(['2026-11-27T18:00:00.000Z'])
  })

  test('bodyweight sets (weight 0) are accepted', async () => {
    const store = freshStore()
    await store.logWorkout({
      date: '2026-11-27T18:00:00.000Z',
      splitDayId: 'preset-ppulsa:pull',
      entries: [{ exerciseId: 'pull-up', sets: [{ reps: 8, weight: 0 }] }],
    })
    expect(await store.listWorkouts()).toHaveLength(1)
  })

  const base = pushWorkout('2026-11-27T18:00:00.000Z')
  const withSet = (reps: number, weight: number): NewWorkout => ({
    ...base,
    entries: [{ exerciseId: 'bench-press', sets: [{ reps, weight }] }],
  })

  test.each<[string, NewWorkout]>([
    ['an unknown split day', { ...base, splitDayId: 'nope' }],
    ['an unparseable date', { ...base, date: 'yesterday' }],
    ['no entries', { ...base, entries: [] }],
    ['an exercise with no sets', { ...base, entries: [{ exerciseId: 'bench-press', sets: [] }] }],
    ['an unknown exercise', { ...base, entries: [{ exerciseId: 'nope', sets: [{ reps: 5, weight: 100 }] }] }],
    ['zero reps', withSet(0, 100)],
    ['fractional reps', withSet(5.5, 100)],
    ['negative weight', withSet(5, -10)],
    ['a weight that is not a number', withSet(5, Number.NaN)],
    ['an infinite weight', withSet(5, Number.POSITIVE_INFINITY)],
  ])('rejects a workout with %s', async (_label, workout) => {
    const store = freshStore()
    await expect(store.logWorkout(workout)).rejects.toThrow(ValidationError)
    expect(await store.listWorkouts()).toEqual([])
  })
})

describe('gorilla', () => {
  test('saves and reloads progress', async () => {
    const store = freshStore()
    const grown = { stage: 2 as const, growthPoints: 300, bananas: 12, equippedItems: ['cap'], ownedItems: ['cap', 'belt'] }
    await store.saveGorilla(grown)
    expect(await store.getGorilla()).toEqual(grown)
  })

  test.each([
    ['an unknown growth stage', { stage: 3 as unknown as GorillaStage }],
    ['negative bananas', { bananas: -1 }],
    ['fractional bananas', { bananas: 1.5 }],
    ['negative growth points', { growthPoints: -5 }],
    ['an equipped item it does not own', { equippedItems: ['cap'], ownedItems: [] }],
  ])('rejects %s', async (_label, patch) => {
    const store: GymStore = freshStore()
    const before = await store.getGorilla()
    await expect(store.saveGorilla({ ...before, ...patch })).rejects.toThrow(ValidationError)
    expect(await store.getGorilla()).toEqual(before)
  })
})

describe('settings', () => {
  test('defaults to pounds and can switch to kilograms', async () => {
    const store = freshStore()
    expect((await store.getSettings()).weightUnit).toBe('lb')
    await store.updateSettings({ weightUnit: 'kg' })
    expect((await store.getSettings()).weightUnit).toBe('kg')
  })
})

describe('finishing a workout', () => {
  test('logs the workout and updates the gorilla together, passing history that includes it', async () => {
    const store = freshStore()
    let seen = 0
    const { workout, gorilla } = await store.finishWorkout(pushWorkout('2026-11-27T18:00:00.000Z'), (g, history) => {
      seen = history.length
      return { ...g, bananas: g.bananas + 10, growthPoints: g.growthPoints + 1 }
    })
    expect(seen).toBe(1)
    expect(workout.splitDayName).toBe('Push')
    expect(gorilla.bananas).toBe(10)
    expect(await store.getGorilla()).toEqual(gorilla)
  })

  test('an invalid gorilla update rolls back the workout too', async () => {
    const store = freshStore()
    await expect(
      store.finishWorkout(pushWorkout('2026-11-27T18:00:00.000Z'), (g) => ({ ...g, bananas: -1 })),
    ).rejects.toThrow(ValidationError)
    expect(await store.listWorkouts()).toEqual([])
    expect((await store.getGorilla()).bananas).toBe(0)
  })

  test('an invalid workout leaves the gorilla untouched', async () => {
    const store = freshStore()
    await expect(store.finishWorkout({ ...pushWorkout('2026-11-27T18:00:00.000Z'), entries: [] }, (g) => ({ ...g, bananas: 99 }))).rejects.toThrow(ValidationError)
    expect((await store.getGorilla()).bananas).toBe(0)
  })
})

describe('deleting splits', () => {
  test('removes your own split and keeps workouts logged against it readable', async () => {
    const store = freshStore()
    await store.saveSplit(customSplit())
    await store.logWorkout({ ...pushWorkout('2026-11-27T18:00:00.000Z'), splitDayId: 'mine:a' })
    await store.deleteSplit('mine')

    expect((await store.listSplits()).some((s) => s.id === 'mine')).toBe(false)
    expect((await store.listWorkouts())[0].splitDayName).toBe('Day A')
  })

  test.each([
    ['a preset', 'preset-ppl'],
    ['the split in use', 'preset-ppulsa'],
    ['a split that does not exist', 'nope'],
  ])('refuses to delete %s', async (_label, id) => {
    const store = freshStore()
    const before = (await store.listSplits()).length
    await expect(store.deleteSplit(id)).rejects.toThrow(ValidationError)
    expect(await store.listSplits()).toHaveLength(before)
  })
})
