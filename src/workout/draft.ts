import type { Session } from './session'

// The in-progress workout, kept in localStorage so it survives reloads and app switches mid-set.
// Shared by Today (which owns it) and Splits (which warns before a switch would discard it).
const KEY = 'gorilla-gains:session'

export const saveDraft = (s: Session) => localStorage.setItem(KEY, JSON.stringify(s))
export const clearDraft = () => localStorage.removeItem(KEY)

export function loadDraft(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null
  } catch {
    // A corrupt draft is discarded rather than blocking the screen.
    clearDraft()
    return null
  }
}

export const loggedSetsInDraft = () => loadDraft()?.entries.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0) ?? 0
