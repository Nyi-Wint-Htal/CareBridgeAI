import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

type Tone = 'success' | 'info' | 'error'
type ToastItem = { id: number; message: string; tone: Tone; action?: { label: string; onClick: () => void }; duration: number }
type ShowToast = (message: string, opts?: { tone?: Tone; action?: ToastItem['action']; duration?: number }) => void

const Ctx = createContext<ShowToast | null>(null)

const ICON = { success: CheckCircle2, info: Info, error: AlertCircle }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const next = useRef(1)

  const dismiss = useCallback((id: number) => setItems((v) => v.filter((t) => t.id !== id)), [])

  const show = useCallback<ShowToast>((message, opts) => {
    const item: ToastItem = {
      id: next.current++,
      message,
      tone: opts?.tone ?? 'success',
      action: opts?.action,
      duration: opts?.duration ?? (opts?.action ? 6000 : 3200),
    }
    setItems((v) => [...v.slice(-2), item])
  }, [])

  const value = useMemo(() => show, [show])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="false">
        {items.map((t) => (
          <ToastView key={t.id} item={t} onDismiss={dismiss} />
        ))}
      </div>
    </Ctx.Provider>
  )
}

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(() => onDismiss(item.id), item.duration)
    return () => window.clearTimeout(t)
  }, [paused, item.duration, item.id, onDismiss])
  const Icon = ICON[item.tone]
  return (
    <div
      className={`toast toast--${item.tone}`}
      role={item.tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon size={20} aria-hidden="true" className="toast-icon" />
      <span className="toast-msg">{item.message}</span>
      {item.action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            item.action?.onClick()
            onDismiss(item.id)
          }}
        >
          {item.action.label}
        </button>
      )}
      <button type="button" className="toast-close" onClick={() => onDismiss(item.id)} aria-label="Dismiss notification">
        <X size={16} />
      </button>
    </div>
  )
}

export function useToast() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useToast must be used inside ToastProvider')
  return v
}
