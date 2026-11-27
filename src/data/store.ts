import { MUSCLE_GROUPS, SCENES } from './seed'
import { openDb, SETTINGS_KEY, type GymDb } from './db'
import type { Exercise, MuscleGroup, NewWorkout, Settings, Split, Workout } from './types'

/**
 * Everything the UI may do with persisted data. Screens depend on this interface,
 * never on Dexie, so a synced or server-backed store can replace it later.
 */
export interface GymStore {
  listExercises(): Promise<Exercise[]>
  addExercise(input: { name: string; muscleGroup: MuscleGroup }): Promise<Exercise>

  listSplits(): Promise<Split[]>
  /** Creates or replaces a split. Rejects invalid splits instead of storing them. */
  saveSplit(split: Split): Promise<void>
  getActiveSplit(): Promise<Split>
  setActiveSplit(splitId: string): Promise<void>
  /** Your own splits only, and never the one in use. Workouts keep their copied day names. */
  deleteSplit(splitId: string): Promise<void>

  logWorkout(input: NewWorkout): Promise<Workout>
  /** Newest first. */
  listWorkouts(options?: { limit?: number }): Promise<Workout[]>

  getSettings(): Promise<Settings>
  /** The active split is changed only through setActiveSplit, which validates it. */
  updateSettings(patch: Partial<Omit<Settings, 'activeSplitId'>>): Promise<Settings>
}

export class ValidationError extends Error {
  override name = 'ValidationError'
}

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new ValidationError(message)
}

export function createStore(dbName = 'ridgeline'): GymStore {
  const db = openDb(dbName)
  return new DexieStore(db)
}

class DexieStore implements GymStore {
  private readonly db: GymDb

  constructor(db: GymDb) {
    this.db = db
  }

  listExercises() {
    return this.db.exercises.toArray()
  }

  async addExercise(input: { name: string; muscleGroup: MuscleGroup }) {
    const name = input.name.trim()
    check(name, 'Exercise name is required')
    check(MUSCLE_GROUPS.includes(input.muscleGroup), `Unknown muscle group "${input.muscleGroup}"`)
    return this.db.transaction('rw', this.db.exercises, async () => {
      const existing = await this.db.exercises.toArray()
      const lower = name.toLowerCase()
      check(!existing.some((e) => e.name.toLowerCase() === lower), `"${name}" already exists`)
      const exercise: Exercise = { id: crypto.randomUUID(), name, muscleGroup: input.muscleGroup }
      await this.db.exercises.add(exercise)
      return exercise
    })
  }

  listSplits() {
    return this.db.splits.toArray()
  }

  async saveSplit(split: Split) {
    check(split.name.trim(), 'Split name is required')
    check(split.days.length > 0, 'A split needs at least one day')
    const dayIds = new Set(split.days.map((d) => d.id))
    check(dayIds.size === split.days.length, 'Day ids must be unique')
    for (const day of split.days) check(day.name.trim(), 'Every day needs a name')

    // Read-validate-write in one transaction so a concurrent save can't slip a clash in.
    return this.db.transaction('rw', this.db.splits, this.db.exercises, async () => {
      const exerciseIds = new Set(await this.db.exercises.toCollection().primaryKeys())
      for (const day of split.days) {
        for (const id of day.exerciseIds) check(exerciseIds.has(id), `Unknown exercise "${id}"`)
      }
      // Workouts reference days by id alone, so day ids must be unique across all splits.
      const others = await this.db.splits.filter((s) => s.id !== split.id).toArray()
      for (const other of others) {
        for (const day of other.days) check(!dayIds.has(day.id), `Day id "${day.id}" is used by "${other.name}"`)
      }
      await this.db.splits.put(split)
    })
  }

  async getActiveSplit() {
    const { activeSplitId } = await this.getSettings()
    const split = await this.db.splits.get(activeSplitId)
    // Only reachable if the database was edited outside this store.
    if (!split) throw new Error(`Active split "${activeSplitId}" is missing`)
    return split
  }

  setActiveSplit(splitId: string) {
    return this.db.transaction('rw', this.db.splits, this.db.settings, async () => {
      check(await this.db.splits.get(splitId), `Unknown split "${splitId}"`)
      await this.db.settings.update(SETTINGS_KEY, { activeSplitId: splitId })
    })
  }

  deleteSplit(splitId: string) {
    return this.db.transaction('rw', this.db.splits, this.db.settings, async () => {
      check(!splitId.startsWith('preset-'), 'Presets can’t be deleted')
      check(await this.db.splits.get(splitId), `Unknown split "${splitId}"`)
      check((await this.getSettings()).activeSplitId !== splitId, 'Switch to another split before deleting this one')
      await this.db.splits.delete(splitId)
    })
  }

  async logWorkout(input: NewWorkout) {
    const time = Date.parse(input.date)
    check(!Number.isNaN(time), `Invalid date "${input.date}"`)
    check(input.entries.length > 0, 'A workout needs at least one exercise')
    for (const entry of input.entries) {
      check(entry.sets.length > 0, 'Every exercise needs at least one set')
      for (const set of entry.sets) {
        check(Number.isInteger(set.reps) && set.reps > 0, 'Reps must be a whole number above 0')
        check(Number.isFinite(set.weight) && set.weight >= 0, 'Weight must be 0 or more')
      }
    }

    return this.db.transaction('rw', this.db.workouts, this.db.splits, this.db.exercises, async () => {
      const day = (await this.db.splits.toArray()).flatMap((s) => s.days).find((d) => d.id === input.splitDayId)
      check(day, `Unknown split day "${input.splitDayId}"`)
      const exerciseIds = new Set(await this.db.exercises.toCollection().primaryKeys())
      for (const entry of input.entries) check(exerciseIds.has(entry.exerciseId), `Unknown exercise "${entry.exerciseId}"`)

      const workout: Workout = {
        ...input,
        id: crypto.randomUUID(),
        // Normalised to UTC so the string index sorts chronologically even if
        // callers pass timestamps with different offsets.
        date: new Date(time).toISOString(),
        splitDayName: day.name,
      }
      await this.db.workouts.add(workout)
      return workout
    })
  }

  listWorkouts(options: { limit?: number } = {}) {
    const newestFirst = this.db.workouts.orderBy('date').reverse()
    return (options.limit === undefined ? newestFirst : newestFirst.limit(options.limit)).toArray()
  }

  async getSettings() {
    const row = await this.db.settings.get(SETTINGS_KEY)
    if (!row) throw new Error('Settings row is missing')
    const { id: _id, ...settings } = row
    return settings
  }

  async updateSettings(patch: Partial<Omit<Settings, 'activeSplitId'>>) {
    if (patch.weightUnit !== undefined) check(['kg', 'lb'].includes(patch.weightUnit), `Unknown unit "${patch.weightUnit}"`)
    if (patch.scene !== undefined) check(SCENES.includes(patch.scene), `Unknown scene "${patch.scene}"`)
    await this.db.settings.update(SETTINGS_KEY, patch)
    return this.getSettings()
  }
}
