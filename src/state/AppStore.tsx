import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  clearAllLocalData,
  readState,
  readSummary,
  uid,
  writeState,
  writeSummary,
  type MotionPref,
  type Note,
  type StoredState,
  type ThemePref,
} from '../lib/storage'
import { playSound, type SoundKind } from '../lib/sound'

type NoteDraft = Pick<Note, 'title' | 'category' | 'content'>

type AppStore = {
  theme: ThemePref
  resolvedTheme: 'light' | 'dark'
  setTheme: (t: ThemePref) => void
  toggleTheme: () => void

  notes: Note[]
  addNote: (draft: NoteDraft) => Note
  updateNote: (id: string, draft: NoteDraft) => void
  deleteNote: (id: string) => { note: Note; index: number } | null
  restoreNote: (note: Note, index: number) => void
  clearNotes: () => void

  language: string
  setLanguage: (l: string) => void
  customLanguage: string
  setCustomLanguage: (l: string) => void
  /** Value sent to the API as `language` (same rule as the original app). */
  outputLanguage: string

  sound: boolean
  setSound: (on: boolean) => void
  play: (kind: SoundKind) => void

  motion: MotionPref
  setMotion: (m: MotionPref) => void
  reducedMotion: boolean

  onboarded: boolean
  setOnboarded: (v: boolean) => void

  savedSummary: string
  saveSummary: (text: string) => boolean

  resetEverything: () => void
  storageError: boolean
}

const Ctx = createContext<AppStore | null>(null)

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const initial = useRef<StoredState>(readState()).current
  const [theme, setTheme] = useState<ThemePref>(initial.theme)
  const [notes, setNotes] = useState<Note[]>(initial.notes)
  const [language, setLanguage] = useState(initial.language)
  const [customLanguage, setCustomLanguage] = useState(initial.customLanguage)
  const [sound, setSound] = useState(initial.sound)
  const [motion, setMotion] = useState<MotionPref>(initial.motion)
  const [onboarded, setOnboarded] = useState(initial.onboarded)
  const [savedSummary, setSavedSummary] = useState(readSummary)
  const [storageError, setStorageError] = useState(false)

  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
  const reducedMotion = motion === 'reduced' || systemReduced

  // Persist (same key + original fields, plus additive preferences).
  useEffect(() => {
    const ok = writeState({ theme, notes, language, customLanguage, sound, motion, onboarded })
    setStorageError(!ok)
  }, [theme, notes, language, customLanguage, sound, motion, onboarded])

  // Apply theme + motion to <html>.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.style.colorScheme = resolvedTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'dark' ? '#16131f' : '#fff9f1')
  }, [resolvedTheme])
  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'
  }, [reducedMotion])

  // Keep tabs in sync if notes change in another tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null) return
      if (e.key === 'carebridge-state-v2' && e.newValue) {
        const s = readState()
        setNotes(s.notes)
      }
      if (e.key === 'carebridge-last-summary') setSavedSummary(readSummary())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const play = useCallback((kind: SoundKind) => playSound(kind, sound), [sound])

  const addNote = useCallback((draft: NoteDraft) => {
    const note: Note = { id: uid(), ...draft, updatedAt: new Date().toISOString() }
    setNotes((v) => [note, ...v])
    return note
  }, [])

  const updateNote = useCallback((id: string, draft: NoteDraft) => {
    setNotes((v) => v.map((n) => (n.id === id ? { ...n, ...draft, updatedAt: new Date().toISOString() } : n)))
  }, [])

  const notesRef = useRef(notes)
  notesRef.current = notes
  const deleteNote = useCallback((id: string) => {
    const index = notesRef.current.findIndex((n) => n.id === id)
    if (index < 0) return null
    const note = notesRef.current[index]
    setNotes((v) => v.filter((n) => n.id !== id))
    return { note, index }
  }, [])

  const restoreNote = useCallback((note: Note, index: number) => {
    setNotes((v) => (v.some((n) => n.id === note.id) ? v : [...v.slice(0, index), note, ...v.slice(index)]))
  }, [])

  const saveSummary = useCallback((text: string) => {
    const ok = writeSummary(text)
    if (ok) setSavedSummary(text)
    return ok
  }, [])

  const resetEverything = useCallback(() => {
    clearAllLocalData()
    setNotes([])
    setTheme('light')
    setLanguage('en')
    setCustomLanguage('')
    setSound(false)
    setMotion('system')
    setOnboarded(false)
    setSavedSummary('')
  }, [])

  const value = useMemo<AppStore>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme: () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'),
      notes,
      addNote,
      updateNote,
      deleteNote,
      restoreNote,
      clearNotes: () => setNotes([]),
      language,
      setLanguage,
      customLanguage,
      setCustomLanguage,
      outputLanguage: language === 'other' ? customLanguage.trim() || 'the user’s chosen language' : language,
      sound,
      setSound,
      play,
      motion,
      setMotion,
      reducedMotion,
      onboarded,
      setOnboarded,
      savedSummary,
      saveSummary,
      resetEverything,
      storageError,
    }),
    [theme, resolvedTheme, notes, addNote, updateNote, deleteNote, restoreNote, language, customLanguage, sound, play, motion, reducedMotion, onboarded, savedSummary, saveSummary, resetEverything, storageError],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppStoreProvider')
  return v
}
