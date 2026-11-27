export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'

export type Exercise = {
  id: string
  name: string
  muscleGroup: MuscleGroup
}

export type SplitDay = {
  /** Unique across all splits, so a workout can point at a day directly. */
  id: string
  name: string
  exerciseIds: string[]
}

export type Split = {
  id: string
  name: string
  days: SplitDay[]
}

export type WorkoutSet = {
  reps: number
  /** In the unit from Settings.weightUnit. 0 means bodyweight. */
  weight: number
}

export type WorkoutEntry = {
  exerciseId: string
  sets: WorkoutSet[]
}

export type Workout = {
  id: string
  /** ISO 8601 timestamp of when the workout was logged. */
  date: string
  splitDayId: string
  /** Copied at log time so history stays readable after the split is edited or replaced. */
  splitDayName: string
  entries: WorkoutEntry[]
}

export type NewWorkout = Omit<Workout, 'id' | 'splitDayName'>

export type WeightUnit = 'kg' | 'lb'

/** The landscape behind Today and This week. */
export type SceneId = 'forest' | 'alpine' | 'coast'

export type Settings = {
  activeSplitId: string
  weightUnit: WeightUnit
  scene: SceneId
}
