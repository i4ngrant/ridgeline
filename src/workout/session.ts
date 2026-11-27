import type { NewWorkout, Split, SplitDay, Workout } from '../data/types'

// The in-progress workout. Kept separate from the stored Workout because it holds prefilled
// values and undone sets; only logged sets ever reach the store.
export type SessionSet = { reps: number | null; weight: number | null; last: { reps: number; weight: number } | null; done: boolean }
export type Session = { splitDayId: string; entries: { exerciseId: string; sets: SessionSet[] }[] }

export class SessionError extends Error {
  override name = 'SessionError'
}

const DEFAULT_SETS = 3

/** The day after the most recent workout in this split; rotation, not the calendar. `history` is newest first. */
export function nextDayIndex(split: Split, history: Workout[]): number {
  const ids = split.days.map((d) => d.id)
  const last = history.find((w) => ids.includes(w.splitDayId))
  return last ? (ids.indexOf(last.splitDayId) + 1) % ids.length : 0
}

/** `history` is newest first, so the first match is the most recent time the exercise was done. */
export function buildSession(day: SplitDay, history: Workout[]): Session {
  return {
    splitDayId: day.id,
    entries: day.exerciseIds.map((exerciseId) => {
      const previous = history.flatMap((w) => w.entries).find((e) => e.exerciseId === exerciseId)
      const sets: SessionSet[] = previous
        ? previous.sets.map((s) => ({ reps: s.reps, weight: s.weight, last: { ...s }, done: false }))
        : Array.from({ length: DEFAULT_SETS }, () => ({ reps: null, weight: null, last: null, done: false }))
      return { exerciseId, sets }
    }),
  }
}

export function currentSet(s: Session): { entry: number; set: number } | null {
  for (const [entry, e] of s.entries.entries()) {
    const set = e.sets.findIndex((x) => !x.done)
    if (set !== -1) return { entry, set }
  }
  return null
}

export function logSet(s: Session, entry: number, set: number, v: { reps: number | null; weight: number | null }): Session {
  if (v.reps === null || !Number.isInteger(v.reps) || v.reps <= 0) throw new SessionError('Reps must be a whole number above 0')
  if (v.weight === null || !Number.isFinite(v.weight) || v.weight < 0) throw new SessionError('Weight must be 0 or more')
  return {
    ...s,
    entries: s.entries.map((e, ei) =>
      ei !== entry ? e : { ...e, sets: e.sets.map((x, si) => (si !== set ? x : { ...x, reps: v.reps, weight: v.weight, done: true })) },
    ),
  }
}

/** Appends a set prefilled from the one before it, since the next set is usually the same load. */
export function addSet(s: Session, entry: number): Session {
  return {
    ...s,
    entries: s.entries.map((e, ei) => {
      if (ei !== entry) return e
      const prev = e.sets[e.sets.length - 1]
      return { ...e, sets: [...e.sets, { reps: prev?.reps ?? null, weight: prev?.weight ?? null, last: null, done: false }] }
    }),
  }
}

/**
 * Drops the last set. Only an unlogged one: removing a logged set would silently delete
 * work, so the user undoes it first. The next session prefills this set count.
 */
export function removeSet(s: Session, entry: number): Session {
  const sets = s.entries[entry].sets
  if (sets.length <= 1) throw new SessionError('An exercise needs at least one set')
  if (sets[sets.length - 1].done) throw new SessionError('Undo the last set before removing it')
  return { ...s, entries: s.entries.map((e, ei) => (ei !== entry ? e : { ...e, sets: e.sets.slice(0, -1) })) }
}

/** Takes a set back to editable; its values stay so a typo is a quick fix. */
export function unlogSet(s: Session, entry: number, set: number): Session {
  return {
    ...s,
    entries: s.entries.map((e, ei) => (ei !== entry ? e : { ...e, sets: e.sets.map((x, si) => (si !== set ? x : { ...x, done: false })) })),
  }
}

export function progress(s: Session): { done: number; total: number } {
  const sets = s.entries.flatMap((e) => e.sets)
  return { done: sets.filter((x) => x.done).length, total: sets.length }
}

export function toWorkout(s: Session, date: string): NewWorkout {
  const entries = s.entries
    .map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.filter((x) => x.done).map((x) => ({ reps: x.reps!, weight: x.weight! })) }))
    .filter((e) => e.sets.length > 0)
  if (entries.length === 0) throw new SessionError('Log at least one set before finishing')
  return { date, splitDayId: s.splitDayId, entries }
}
