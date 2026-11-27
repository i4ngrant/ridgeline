import type { Workout } from '../data/types'
import { recordsIn } from './history'

/** What the finish screen reports. `history` is newest first and includes `workout`. */
export function summarize(workout: Workout, history: Workout[]) {
  const sets = workout.entries.flatMap((e) => e.sets)
  const prefix = `${workout.id}:`
  return {
    sets: sets.length,
    volume: sets.reduce((sum, s) => sum + s.weight * s.reps, 0),
    records: [...recordsIn(history)].filter((key) => key.startsWith(prefix)).length,
  }
}
