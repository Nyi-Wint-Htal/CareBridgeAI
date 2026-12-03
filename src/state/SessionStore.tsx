import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { askAI, type AppointmentInput, type ChatTurn, type ExplainerInput } from '../lib/api'
import { uid } from '../lib/storage'
import { useApp } from './AppStore'

/**
 * In-memory working state for the AI features. It survives moving between
 * pages but is intentionally NOT written to localStorage — closing or
 * reloading the tab clears it.
 */

export type ChatMessage = ChatTurn & { id: string }
type Request<T> = { busy: boolean; error: string; result: T }

export const EMPTY_APPOINTMENT: AppointmentInput = {
  concern: '',
  description: '',
  started: '',
  frequency: '',
  context: '',
  questions: '',
  notes: '',
}

export const EXPLAIN_LEVELS = ['Very simple', 'Everyday language', 'More detailed explanation'] as const

type SessionStore = {
  // Appointment prep
  appointment: AppointmentInput
  setAppointment: (a: AppointmentInput) => void
  prepStep: number
  setPrepStep: (n: number) => void
  prep: Request<string>
  runPrep: () => Promise<boolean>
  resetPrep: () => void

  // Assistant
  messages: ChatMessage[]
  chat: Request<null> & { failedText: string }
  sendChat: (text: string) => Promise<void>
  retryChat: () => Promise<void>
  clearChat: () => void

  // Explainer
  explainer: ExplainerInput
  setExplainer: (e: ExplainerInput) => void
  explain: Request<string>
  runExplain: () => Promise<boolean>
  clearExplain: () => void
}

const Ctx = createContext<SessionStore | null>(null)

export function SessionStoreProvider({ children }: { children: ReactNode }) {
  const { outputLanguage, play } = useApp()

  // Appointment prep
  const [appointment, setAppointment] = useState<AppointmentInput>(EMPTY_APPOINTMENT)
  const [prepStep, setPrepStep] = useState(0)
  const [prep, setPrep] = useState<Request<string>>({ busy: false, error: '', result: '' })
  const prepBusy = useRef(false)

  const runPrep = useCallback(async () => {
    if (prepBusy.current || !appointment.concern.trim()) return false
    prepBusy.current = true
    setPrep((p) => ({ ...p, busy: true, error: '' }))
    try {
      const text = await askAI('appointment_prep', appointment, outputLanguage)
      setPrep({ busy: false, error: '', result: text })
      play('success')
      return true
    } catch (e) {
      setPrep((p) => ({ ...p, busy: false, error: (e as Error).message }))
      return false
    } finally {
      prepBusy.current = false
    }
  }, [appointment, outputLanguage, play])

  const resetPrep = useCallback(() => {
    setAppointment(EMPTY_APPOINTMENT)
    setPrepStep(0)
    setPrep({ busy: false, error: '', result: '' })
  }, [])

  // Assistant
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chat, setChat] = useState<Request<null> & { failedText: string }>({ busy: false, error: '', result: null, failedText: '' })
  const chatBusy = useRef(false)
  const messagesRef = useRef(messages)
  messagesRef.current = messages

  const request = useCallback(
    async (text: string, history: ChatMessage[]) => {
      chatBusy.current = true
      setChat({ busy: true, error: '', result: null, failedText: '' })
      try {
        // Same shape as the original app: last 4 turns before this message.
        const recentMessages: ChatTurn[] = history.slice(-4).map(({ role, content }) => ({ role, content }))
        const answer = await askAI('general_health_education', { message: text, recentMessages }, outputLanguage)
        setMessages((v) => [...v, { id: uid(), role: 'assistant', content: answer }])
        setChat({ busy: false, error: '', result: null, failedText: '' })
        play('pop')
      } catch (e) {
        // Errors are shown in the UI but never added to the conversation history.
        setChat({ busy: false, error: (e as Error).message, result: null, failedText: text })
      } finally {
        chatBusy.current = false
      }
    },
    [outputLanguage, play],
  )

  const sendChat = useCallback(
    async (raw: string) => {
      const text = raw.trim()
      if (!text || chatBusy.current) return
      const history = messagesRef.current
      setMessages([...history, { id: uid(), role: 'user', content: text }])
      await request(text, history)
    },
    [request],
  )

  const retryChat = useCallback(async () => {
    const text = chat.failedText
    if (!text || chatBusy.current) return
    // History = everything before the failed user message.
    const all = messagesRef.current
    const lastUser = [...all].reverse().findIndex((m) => m.role === 'user' && m.content === text)
    const history = lastUser >= 0 ? all.slice(0, all.length - 1 - lastUser) : all
    await request(text, history)
  }, [chat.failedText, request])

  const clearChat = useCallback(() => {
    if (chatBusy.current) return
    setMessages([])
    setChat({ busy: false, error: '', result: null, failedText: '' })
  }, [])

  // Explainer
  const [explainer, setExplainer] = useState<ExplainerInput>({ term: '', context: '', level: 'Everyday language' })
  const [explain, setExplain] = useState<Request<string>>({ busy: false, error: '', result: '' })
  const explainBusy = useRef(false)

  const runExplain = useCallback(async () => {
    if (explainBusy.current || !explainer.term.trim()) return false
    explainBusy.current = true
    setExplain((p) => ({ ...p, busy: true, error: '' }))
    try {
      const text = await askAI('medical_explanation', explainer, outputLanguage)
      setExplain({ busy: false, error: '', result: text })
      play('pop')
      return true
    } catch (e) {
      setExplain((p) => ({ ...p, busy: false, error: (e as Error).message }))
      return false
    } finally {
      explainBusy.current = false
    }
  }, [explainer, outputLanguage, play])

  const clearExplain = useCallback(() => setExplain({ busy: false, error: '', result: '' }), [])

  const value = useMemo<SessionStore>(
    () => ({
      appointment,
      setAppointment,
      prepStep,
      setPrepStep,
      prep,
      runPrep,
      resetPrep,
      messages,
      chat,
      sendChat,
      retryChat,
      clearChat,
      explainer,
      setExplainer,
      explain,
      runExplain,
      clearExplain,
    }),
    [appointment, prepStep, prep, runPrep, resetPrep, messages, chat, sendChat, retryChat, clearChat, explainer, explain, runExplain, clearExplain],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSession() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSession must be used inside SessionStoreProvider')
  return v
}
