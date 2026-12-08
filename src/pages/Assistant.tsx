import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, BookOpen, ClipboardCopy, ClipboardList, Eraser, FileText, MessageCircleQuestion, RefreshCw } from 'lucide-react'
import { useSession } from '../state/SessionStore'
import { Mascot, PipBadge } from '../components/Mascot'
import { LanguagePill } from '../components/Common'
import { Button, IconButton, SafetyNote, TypingDots } from '../components/ui'
import { RichText } from '../components/RichText'
import { useToast } from '../components/Toast'
import { copyText } from '../lib/print'
import { Dialog } from '../components/Dialog'

const SUGGESTIONS = [
  { text: 'Help me understand a health term.', icon: BookOpen, tone: 'sky' },
  { text: 'What should I ask my doctor?', icon: MessageCircleQuestion, tone: 'lilac' },
  { text: 'Explain this medical instruction.', icon: FileText, tone: 'sun' },
  { text: 'Help me organize my concerns.', icon: ClipboardList, tone: 'coral' },
]

export function Assistant() {
  const { messages, chat, sendChat, retryChat, clearChat } = useSession()
  const toast = useToast()
  const [draft, setDraft] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-grow the composer.
  useLayoutEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`
  }, [draft])

  // Keep the newest message in view — scrolls only the conversation box, never the page.
  useEffect(() => {
    const el = scrollRef.current
    if (!el || messages.length === 0) return
    el.scrollTo({ top: el.scrollHeight, behavior: document.documentElement.dataset.motion === 'reduced' ? 'auto' : 'smooth' })
  }, [messages.length, chat.busy, chat.error])

  const send = (text = draft) => {
    if (!text.trim() || chat.busy) return
    setDraft('')
    void sendChat(text)
    input.current?.focus({ preventScroll: true })
  }

  const empty = messages.length === 0

  return (
    <div className="assistant">
      <header className="chat-header">
        <div className="chat-id">
          <PipBadge size={48} />
          <div>
            <h1 className="chat-title" tabIndex={-1} data-page-title>
              Chat with Pip
            </h1>
            <p className="chat-sub">
              <span className="online-dot" aria-hidden="true" /> General health education · not medical advice
            </p>
          </div>
        </div>
        <div className="chat-header-actions">
          <LanguagePill />
          {!empty && (
            <Button variant="ghost" size="sm" icon={<Eraser size={18} />} onClick={() => setConfirmClear(true)} disabled={chat.busy}>
              Clear
            </Button>
          )}
        </div>
      </header>

      <div className="chat-window">
        <div className="chat-scroll" ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
          {empty && (
            <div className="chat-welcome">
              <Mascot mood="wave" size={150} />
              <h2>Hi there! I’m Pip.</h2>
              <p>
                I can explain health topics in plain language and help you think of good questions for your healthcare
                professional. I can’t diagnose or recommend treatment — but I’m great at helping you feel prepared.
              </p>
              <ul className="suggestions" aria-label="Suggested questions">
                {SUGGESTIONS.map((s) => {
                  const Icon = s.icon
                  return (
                    <li key={s.text}>
                      <button type="button" className={`suggestion tone-${s.tone}`} onClick={() => send(s.text)} disabled={chat.busy}>
                        <span className="suggestion-icon">
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        {s.text}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="msg msg--user">
                <span className="sr-only">You said:</span>
                <div className="bubble bubble--user">{m.content}</div>
              </div>
            ) : (
              <div key={m.id} className="msg msg--pip">
                <PipBadge size={36} className="msg-avatar" />
                <div className="msg-body">
                  <span className="sr-only">Pip replied:</span>
                  <div className="bubble bubble--pip">
                    <RichText text={m.content} />
                  </div>
                  <button
                    type="button"
                    className="msg-action"
                    onClick={async () => toast((await copyText(m.content)) ? 'Copied to clipboard.' : 'Couldn’t copy.', { tone: 'info' })}
                  >
                    <ClipboardCopy size={14} aria-hidden="true" /> Copy
                  </button>
                </div>
              </div>
            ),
          )}

          {chat.busy && (
            <div className="msg msg--pip">
              <PipBadge size={36} className="msg-avatar is-thinking" />
              <div className="bubble bubble--pip bubble--typing">
                <TypingDots label="Pip is typing" />
              </div>
            </div>
          )}

          {chat.error && !chat.busy && (
            <div className="chat-error" role="alert">
              <Mascot mood="oops" size={64} animated={false} />
              <div>
                <p className="chat-error-title">Hmm, I couldn’t reply just now.</p>
                <p>{chat.error}</p>
              </div>
              <Button variant="secondary" size="sm" icon={<RefreshCw size={16} />} onClick={() => void retryChat()}>
                Try again
              </Button>
            </div>
          )}
        </div>

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            Message Pip
          </label>
          <textarea
            id="chat-input"
            ref={input}
            rows={1}
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send()
              }
            }}
            placeholder="Ask a general health question…"
            aria-describedby="composer-hint"
          />
          <IconButton label="Send message" type="submit" className="send-btn" disabled={!draft.trim() || chat.busy}>
            <ArrowUp size={22} />
          </IconButton>
        </form>
        <p id="composer-hint" className="composer-hint">
          <span className="hint-keys">Enter to send · Shift + Enter for a new line · </span>
          <span className="hint-touch">Not medical advice · </span>
          Please avoid names or identifying details.
        </p>
      </div>

      <SafetyNote compact />

      <Dialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear this conversation?"
        description="Messages are only kept while this tab is open, so this can’t be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearChat()
                setConfirmClear(false)
                input.current?.focus({ preventScroll: true })
              }}
            >
              Clear chat
            </Button>
          </>
        }
      />
    </div>
  )
}
