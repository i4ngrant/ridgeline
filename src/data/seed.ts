import type { Exercise, MuscleGroup, SceneId, Settings, Split } from './types'

// Preset ids are fixed strings, not UUIDs, so the seed is identical on every device
// and a future sync layer can match presets across them.

export const MUSCLE_GROUPS: MuscleGroup[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core']

export const EXERCISES: Exercise[] = [
  { id: 'bench-press', name: 'Bench Press', muscleGroup: 'chest' },
  { id: 'incline-db-press', name: 'Incline Dumbbell Press', muscleGroup: 'chest' },
  { id: 'db-bench-press', name: 'Dumbbell Bench Press', muscleGroup: 'chest' },
  { id: 'cable-fly', name: 'Cable Fly', muscleGroup: 'chest' },
  { id: 'dips', name: 'Dips', muscleGroup: 'chest' },

  { id: 'deadlift', name: 'Deadlift', muscleGroup: 'back' },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'back' },
  { id: 'pull-up', name: 'Pull-up', muscleGroup: 'back' },
  { id: 'chin-up', name: 'Chin-up', muscleGroup: 'back' },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'back' },
  { id: 'seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'back' },
  { id: 'chest-supported-row', name: 'Chest-Supported Row', muscleGroup: 'back' },

  { id: 'overhead-press', name: 'Overhead Press', muscleGroup: 'shoulders' },
  { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders' },
  { id: 'lateral-raise', name: 'Lateral Raise', muscleGroup: 'shoulders' },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly', muscleGroup: 'shoulders' },
  { id: 'face-pull', name: 'Face Pull', muscleGroup: 'shoulders' },

  { id: 'barbell-curl', name: 'Barbell Curl', muscleGroup: 'biceps' },
  { id: 'ez-bar-curl', name: 'EZ-Bar Curl', muscleGroup: 'biceps' },
  { id: 'hammer-curl', name: 'Hammer Curl', muscleGroup: 'biceps' },
  { id: 'incline-db-curl', name: 'Incline Dumbbell Curl', muscleGroup: 'biceps' },

  { id: 'triceps-pushdown', name: 'Triceps Pushdown', muscleGroup: 'triceps' },
  { id: 'skull-crusher', name: 'Skull Crusher', muscleGroup: 'triceps' },
  { id: 'overhead-triceps-extension', name: 'Overhead Triceps Extension', muscleGroup: 'triceps' },
  { id: 'close-grip-bench-press', name: 'Close-Grip Bench Press', muscleGroup: 'triceps' },

  { id: 'back-squat', name: 'Back Squat', muscleGroup: 'quads' },
  { id: 'front-squat', name: 'Front Squat', muscleGroup: 'quads' },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'quads' },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'quads' },
  { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscleGroup: 'quads' },

  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'hamstrings' },
  { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'hamstrings' },

  { id: 'hip-thrust', name: 'Hip Thrust', muscleGroup: 'glutes' },

  { id: 'standing-calf-raise', name: 'Standing Calf Raise', muscleGroup: 'calves' },
  { id: 'seated-calf-raise', name: 'Seated Calf Raise', muscleGroup: 'calves' },

  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'core' },
  { id: 'cable-crunch', name: 'Cable Crunch', muscleGroup: 'core' },
]

export const DEFAULT_SPLIT_ID = 'preset-ppulsa'

export const PRESET_SPLITS: Split[] = [
  {
    id: DEFAULT_SPLIT_ID,
    name: 'Push / Pull / Legs / Upper / Shoulders & Arms',
    days: [
      {
        id: 'preset-ppulsa:push',
        name: 'Push',
        exerciseIds: ['bench-press', 'incline-db-press', 'overhead-press', 'cable-fly', 'lateral-raise', 'triceps-pushdown'],
      },
      {
        id: 'preset-ppulsa:pull',
        name: 'Pull',
        exerciseIds: ['deadlift', 'pull-up', 'barbell-row', 'seated-cable-row', 'face-pull', 'barbell-curl'],
      },
      {
        id: 'preset-ppulsa:legs',
        name: 'Legs',
        exerciseIds: ['back-squat', 'romanian-deadlift', 'leg-press', 'leg-curl', 'leg-extension', 'standing-calf-raise'],
      },
      {
        id: 'preset-ppulsa:upper',
        name: 'Upper',
        exerciseIds: ['incline-db-press', 'chin-up', 'db-shoulder-press', 'chest-supported-row', 'dips', 'hammer-curl'],
      },
      {
        id: 'preset-ppulsa:shoulders-arms',
        name: 'Shoulders & Arms',
        exerciseIds: ['overhead-press', 'lateral-raise', 'rear-delt-fly', 'ez-bar-curl', 'skull-crusher', 'incline-db-curl', 'overhead-triceps-extension'],
      },
    ],
  },
  {
    id: 'preset-ppl',
    name: 'Push / Pull / Legs',
    days: [
      {
        id: 'preset-ppl:push',
        name: 'Push',
        exerciseIds: ['bench-press', 'overhead-press', 'incline-db-press', 'lateral-raise', 'triceps-pushdown'],
      },
      {
        id: 'preset-ppl:pull',
        name: 'Pull',
        exerciseIds: ['deadlift', 'pull-up', 'barbell-row', 'face-pull', 'barbell-curl'],
      },
      {
        id: 'preset-ppl:legs',
        name: 'Legs',
        exerciseIds: ['back-squat', 'romanian-deadlift', 'leg-press', 'leg-curl', 'standing-calf-raise'],
      },
    ],
  },
  {
    id: 'preset-upper-lower',
    name: 'Upper / Lower',
    days: [
      {
        id: 'preset-upper-lower:upper-a',
        name: 'Upper A',
        exerciseIds: ['bench-press', 'barbell-row', 'overhead-press', 'lat-pulldown', 'barbell-curl', 'triceps-pushdown'],
      },
      {
        id: 'preset-upper-lower:lower-a',
        name: 'Lower A',
        exerciseIds: ['back-squat', 'romanian-deadlift', 'leg-extension', 'standing-calf-raise', 'hanging-leg-raise'],
      },
      {
        id: 'preset-upper-lower:upper-b',
        name: 'Upper B',
        exerciseIds: ['incline-db-press', 'pull-up', 'db-shoulder-press', 'seated-cable-row', 'hammer-curl', 'skull-crusher'],
      },
      {
        id: 'preset-upper-lower:lower-b',
        name: 'Lower B',
        exerciseIds: ['deadlift', 'front-squat', 'leg-curl', 'hip-thrust', 'seated-calf-raise'],
      },
    ],
  },
  {
    id: 'preset-full-body',
    name: 'Full Body',
    days: [
      {
        id: 'preset-full-body:a',
        name: 'Full Body A',
        exerciseIds: ['back-squat', 'bench-press', 'barbell-row', 'overhead-press', 'cable-crunch'],
      },
      {
        id: 'preset-full-body:b',
        name: 'Full Body B',
        exerciseIds: ['deadlift', 'incline-db-press', 'pull-up', 'bulgarian-split-squat', 'lateral-raise'],
      },
    ],
  },
]

export const DEFAULT_SETTINGS: Settings = {
  activeSplitId: DEFAULT_SPLIT_ID,
  weightUnit: 'lb',
  scene: 'forest',
}

export const SCENES: SceneId[] = ['forest', 'alpine', 'coast']
