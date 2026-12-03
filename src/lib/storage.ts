/**
 * Local persistence for CareBridge.
 *
 * Compatibility notes:
 * - `carebridge-state-v2` is the original key. It always keeps the original
 *   `{ theme, notes, language }` fields in the original formats. New
 *   preferences are added as extra, optional fields on the same object, so
 *   older builds can still read it.
 * - `carebridge-last-summary` is the original key for a saved appointment
 *   preparation summary (plain text).
 */

export const STATE_KEY = 'carebridge-state-v2'
export const SUMMARY_KEY = 'carebridge-last-summary'

export const NOTE_CATEGORIES = ['Symptoms', 'Appointments', 'General Health', 'Questions', 'Other'] as const
export type NoteCategory = (typeof NOTE_CATEGORIES)[number]

/** Original note shape — do not rename fields. */
export type Note = {
  id: string
  title: string
  category: string
  content: string
  updatedAt: string
}

export type ThemePref = 'light' | 'dark' | 'system'
export type MotionPref = 'system' | 'reduced'

export type StoredState = {
  theme: ThemePref
  notes: Note[]
  language: string
  // Additive fields (new in the redesign)
  customLanguage: string
  sound: boolean
  motion: MotionPref
  onboarded: boolean
}

export const uid = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : String(Date.now() + Math.random())

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Coerce notes into the expected shape without dropping user data.
 * Extra fields on a stored note are preserved.
 */
export function normalizeNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((n) => ({
    ...n,
    id: typeof n.id === 'string' && n.id ? n.id : uid(),
    title: typeof n.title === 'string' ? n.title : String(n.title ?? ''),
    category: typeof n.category === 'string' && n.category ? n.category : 'Other',
    content: typeof n.content === 'string' ? n.content : String(n.content ?? ''),
    updatedAt:
      typeof n.updatedAt === 'string' && !Number.isNaN(Date.parse(n.updatedAt))
        ? n.updatedAt
        : new Date().toISOString(),
  }))
}

export function readState(): StoredState {
  let raw: unknown = {}
  try {
    raw = JSON.parse(localStorage.getItem(STATE_KEY) || '{}')
  } catch {
    raw = {}
  }
  const s = isRecord(raw) ? raw : {}
  const theme: ThemePref = s.theme === 'dark' || s.theme === 'system' ? s.theme : 'light'
  return {
    theme,
    notes: normalizeNotes(s.notes),
    language: typeof s.language === 'string' && s.language ? s.language : 'en',
    customLanguage: typeof s.customLanguage === 'string' ? s.customLanguage : '',
    sound: s.sound === true,
    motion: s.motion === 'reduced' ? 'reduced' : 'system',
    onboarded: s.onboarded === true,
  }
}

/** Returns false if the browser refused to save (e.g. storage full or blocked). */
export function writeState(state: StoredState): boolean {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function readSummary(): string {
  try {
    return localStorage.getItem(SUMMARY_KEY) || ''
  } catch {
    return ''
  }
}

export function writeSummary(text: string): boolean {
  try {
    if (text) localStorage.setItem(SUMMARY_KEY, text)
    else localStorage.removeItem(SUMMARY_KEY)
    return true
  } catch {
    return false
  }
}

/** Removes every CareBridge key from this browser. */
export function clearAllLocalData() {
  try {
    localStorage.removeItem(STATE_KEY)
    localStorage.removeItem(SUMMARY_KEY)
  } catch {
    /* ignore */
  }
}
