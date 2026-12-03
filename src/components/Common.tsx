import type { ReactNode } from 'react'
import { Globe2 } from 'lucide-react'
import { Mascot, PipBadge, type PipMood } from './Mascot'
import { RESPONSE_LANGUAGES } from '../lib/constants'
import { useApp } from '../state/AppStore'
import { cx } from './ui'

export function Logo({ compact, onClick }: { compact?: boolean; onClick?: () => void }) {
  const content = (
    <>
      <PipBadge size={compact ? 36 : 42} />
      <span className="logo-word">
        CareBridge<span className="logo-ai">AI</span>
      </span>
    </>
  )
  return onClick ? (
    <button type="button" className="logo" onClick={onClick} aria-label="CareBridge AI home">
      {content}
    </button>
  ) : (
    <span className="logo">{content}</span>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  art,
  tone = 'mint',
  actions,
}: {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  art?: ReactNode
  tone?: string
  actions?: ReactNode
}) {
  return (
    <header className={cx('page-header', `tone-${tone}`)}>
      <div className="page-header-text">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title" tabIndex={-1} data-page-title>
          {title}
        </h1>
        {description && <p className="page-desc">{description}</p>}
        {actions && <div className="page-header-actions">{actions}</div>}
      </div>
      {art && <div className="page-header-art">{art}</div>}
    </header>
  )
}

export function EmptyState({
  mood = 'calm',
  title,
  children,
  action,
  size = 120,
}: {
  mood?: PipMood
  title: string
  children?: ReactNode
  action?: ReactNode
  size?: number
}) {
  return (
    <div className="empty-state">
      <Mascot mood={mood} size={size} />
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function SpeechBubble({ children, side = 'left' }: { children: ReactNode; side?: 'left' | 'bottom' }) {
  return <div className={cx('speech', `speech--${side}`)}>{children}</div>
}

/** Compact "Replies in …" selector used on AI pages. Controls AI output language only. */
export function LanguagePill() {
  const { language, setLanguage, customLanguage, setCustomLanguage } = useApp()
  return (
    <div className="lang-pill">
      <Globe2 size={16} aria-hidden="true" />
      <label className="lang-pill-label" htmlFor="lang-pill-select">
        AI replies in
      </label>
      <select id="lang-pill-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
        {RESPONSE_LANGUAGES.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {language === 'other' && (
        <input
          aria-label="Language name"
          value={customLanguage}
          onChange={(e) => setCustomLanguage(e.target.value)}
          placeholder="e.g. Tagalog"
          className="lang-pill-input"
        />
      )}
    </div>
  )
}
