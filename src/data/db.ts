import Dexie, { type EntityTable } from 'dexie'
import { DEFAULT_SETTINGS, EXERCISES, PRESET_SPLITS } from './seed'
import type { Exercise, Settings, Split, Workout } from './types'

// The single-row settings table uses a fixed key so get/put need no lookup.
export const SETTINGS_KEY = 'app'

export type SettingsRow = Settings & { id: typeof SETTINGS_KEY }

export type GymDb = Dexie & {
  exercises: EntityTable<Exercise, 'id'>
  splits: EntityTable<Split, 'id'>
  workouts: EntityTable<Workout, 'id'>
  settings: EntityTable<SettingsRow, 'id'>
}

export function openDb(name: string): GymDb {
  // Cast rather than subclass: TS class fields would shadow the table
  // properties Dexie defines at runtime.
  const db = new Dexie(name) as GymDb

  db.version(1).stores({
    exercises: 'id, muscleGroup',
    splits: 'id',
    workouts: 'id, date, splitDayId',
    settings: 'id',
  })

  // Runs once, when the database is first created, inside the upgrade transaction,
  // so a half-seeded database can't happen and existing data is never overwritten.
  db.on('populate', async (tx) => {
    await tx.table('exercises').bulkAdd(EXERCISES)
    await tx.table('splits').bulkAdd(PRESET_SPLITS)
    await tx.table('settings').add({ ...DEFAULT_SETTINGS, id: SETTINGS_KEY })
  })

  return db
}
