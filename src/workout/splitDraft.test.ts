import { describe, expect, test } from 'vitest'
import type { Split } from '../data/types'
import { addDay, copySplit, isPreset, moveExercise, newSplit, removeDay, renameDay, toggleExercise, findByName } from './splitDraft'

const base: Split = {
  id: 'preset-ppl',
  name: 'Push / Pull / Legs',
  days: [
    { id: 'preset-ppl:push', name: 'Push', exerciseIds: ['bench', 'ohp', 'dips'] },
    { id: 'preset-ppl:pull', name: 'Pull', exerciseIds: ['row'] },
  ],
}

describe('creating', () => {
  test('a new split starts with one empty day and fresh ids', () => {
    const s = newSplit()
    expect(s.name).toBe('')
    expect(s.days).toHaveLength(1)
    expect(s.days[0].exerciseIds).toEqual([])
    expect(isPreset(s)).toBe(false)
  })

  test('copying keeps the content but gives the split and every day new ids', () => {
    const c = copySplit(base, 'My PPL')
    expect(c.name).toBe('My PPL')
    expect(c.days.map((d) => [d.name, d.exerciseIds])).toEqual([
      ['Push', ['bench', 'ohp', 'dips']],
      ['Pull', ['row']],
    ])
    expect(c.id).not.toBe(base.id)
    expect(c.days.some((d) => base.days.some((b) => b.id === d.id))).toBe(false)
  })

  test('presets are recognised by id', () => {
    expect(isPreset(base)).toBe(true)
  })
})

describe('days', () => {
  test('adding a day appends a numbered empty day', () => {
    const s = addDay(base)
    expect(s.days.map((d) => d.name)).toEqual(['Push', 'Pull', 'Day 3'])
    expect(new Set(s.days.map((d) => d.id)).size).toBe(3)
  })

  test('removing a day drops only that day', () => {
    expect(removeDay(base, 0).days.map((d) => d.name)).toEqual(['Pull'])
  })

  test('the last remaining day cannot be removed', () => {
    const one = removeDay(base, 0)
    expect(removeDay(one, 0).days).toHaveLength(1)
  })

  test('renaming changes only that day', () => {
    expect(renameDay(base, 1, 'Back').days.map((d) => d.name)).toEqual(['Push', 'Back'])
  })
})

describe('exercises', () => {
  test('toggling adds a missing exercise to the end', () => {
    expect(toggleExercise(base, 1, 'curl').days[1].exerciseIds).toEqual(['row', 'curl'])
  })

  test('toggling removes an exercise that is there', () => {
    expect(toggleExercise(base, 0, 'ohp').days[0].exerciseIds).toEqual(['bench', 'dips'])
  })

  test('moving swaps with the neighbour', () => {
    expect(moveExercise(base, 0, 2, -1).days[0].exerciseIds).toEqual(['bench', 'dips', 'ohp'])
    expect(moveExercise(base, 0, 0, 1).days[0].exerciseIds).toEqual(['ohp', 'bench', 'dips'])
  })

  test('moving past either end changes nothing', () => {
    expect(moveExercise(base, 0, 0, -1).days[0].exerciseIds).toEqual(['bench', 'ohp', 'dips'])
    expect(moveExercise(base, 0, 2, 1).days[0].exerciseIds).toEqual(['bench', 'ohp', 'dips'])
  })
})

describe('findByName', () => {
  const list = [{ id: 'dips', name: 'Dips', muscleGroup: 'chest' as const }]
  test.each([
    ['the same name in another case', ' dIPS ', 'dips'],
    ['a name that is only part of one', 'Dip', undefined],
    ['nothing typed', '  ', undefined],
  ])('%s', (_label, query, id) => {
    expect(findByName(list, query)?.id).toBe(id)
  })
})
