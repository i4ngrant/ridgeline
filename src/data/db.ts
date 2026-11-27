import Dexie, { type EntityTable } from 'dexie'
import { DEFAULT_SETTINGS, EXERCISES, INITIAL_GORILLA, PRESET_SPLITS } from './seed'
import type { Exercise, Gorilla, Settings, Split, Workout } from './types'

// Single-row tables use a fixed key so get/put need no lookup.
export const GORILLA_KEY = 'me'
export const SETTINGS_KEY = 'app'

export type GorillaRow = Gorilla & { id: typeof GORILLA_KEY }
export type SettingsRow = Settings & { id: typeof SETTINGS_KEY }

export type GymDb = Dexie & {
  exercises: EntityTable<Exercise, 'id'>
  splits: EntityTable<Split, 'id'>
  workouts: EntityTable<Workout, 'id'>
  gorilla: EntityTable<GorillaRow, 'id'>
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
    gorilla: 'id',
    settings: 'id',
  })

  // Runs once, when the database is first created, inside the upgrade transaction,
  // so a half-seeded database can't happen and existing data is never overwritten.
  db.on('populate', async (tx) => {
    await tx.table('exercises').bulkAdd(EXERCISES)
    await tx.table('splits').bulkAdd(PRESET_SPLITS)
    await tx.table('gorilla').add({ ...INITIAL_GORILLA, id: GORILLA_KEY })
    await tx.table('settings').add({ ...DEFAULT_SETTINGS, id: SETTINGS_KEY })
  })

  return db
}
