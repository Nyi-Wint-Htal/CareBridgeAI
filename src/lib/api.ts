/**
 * Client for the server-side `/api/assistant` endpoint.
 * Request:  POST { taskType, input, language }
 * Response: 200 { text } | non-2xx { error }
 * The Gemini key lives only on the server (GEMINI_API_KEY).
 */

export type TaskType = 'appointment_prep' | 'medical_explanation' | 'general_health_education'

export type AppointmentInput = {
  concern: string
  description: string
  started: string
  frequency: string
  context: string
  questions: string
  notes: string
}

export type ChatRole = 'user' | 'assistant'
export type ChatTurn = { role: ChatRole; content: string }

export type ExplainerInput = { term: string; context: string; level: string }

export type TaskInputs = {
  appointment_prep: AppointmentInput
  general_health_education: { message: string; recentMessages: ChatTurn[] }
  medical_explanation: ExplainerInput
}

export class AIError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'AIError'
    this.status = status
  }
}

export async function askAI<T extends TaskType>(
  taskType: T,
  input: TaskInputs[T],
  language = 'en',
  signal?: AbortSignal,
): Promise<string> {
  let response: Response
  try {
    response = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskType, input, language }),
      signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new AIError("We couldn't reach the AI service. Check your connection and try again.", 0)
  }
  const data: unknown = await response.json().catch(() => ({}))
  const record = (typeof data === 'object' && data !== null ? data : {}) as { text?: unknown; error?: unknown }
  if (!response.ok) {
    const message =
      typeof record.error === 'string' && record.error
        ? record.error
        : 'The AI service is unavailable. Please try again.'
    throw new AIError(message, response.status)
  }
  if (typeof record.text !== 'string' || !record.text.trim()) {
    throw new AIError('The AI returned an empty response.', 502)
  }
  return record.text
}
