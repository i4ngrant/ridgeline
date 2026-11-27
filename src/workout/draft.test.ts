import { beforeEach, describe, expect, test } from 'vitest'
import { clearDraft, loadDraft, loggedSetsInDraft, saveDraft } from './draft'
import type { Session } from './session'

// A minimal in-memory localStorage; the tests run in Node.
const memory = new Map<string, string>()
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
    removeItem: (k: string) => void memory.delete(k),
  },
})

const session = (done: boolean[]): Session => ({
  splitDayId: 'd',
  entries: [{ exerciseId: 'bench', sets: done.map((d) => ({ reps: 5, weight: 100, last: null, done: d })) }],
})

describe('draft', () => {
  beforeEach(() => memory.clear())

  test('counts logged sets in a saved draft', () => {
    saveDraft(session([true, true, false]))
    expect(loggedSetsInDraft()).toBe(2)
  })

  test('no draft means nothing to lose', () => {
    expect(loggedSetsInDraft()).toBe(0)
  })

  test('a corrupt draft is discarded instead of throwing', () => {
    memory.set('gorilla-gains:session', '{not json')
    expect(loadDraft()).toBeNull()
    expect(memory.size).toBe(0)
  })

  test('clearing removes it', () => {
    saveDraft(session([true]))
    clearDraft()
    expect(loadDraft()).toBeNull()
  })
})
