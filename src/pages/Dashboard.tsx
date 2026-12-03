import { useMemo } from 'react'
import { ArrowRight, BookOpen, CalendarHeart, Lightbulb, MessageCircleHeart, NotebookPen, PenLine, RotateCcw } from 'lucide-react'
import type { Navigate, Route } from '../lib/router'
import { useApp } from '../state/AppStore'
import { useSession } from '../state/SessionStore'
import { Mascot } from '../components/Mascot'
import { FeatureArt, type ArtKind } from '../components/Illustrations'
import { EmptyState } from '../components/Common'
import { Button } from '../components/ui'
import { byNewest, greeting, relativeDay, tipOfTheDay } from '../lib/format'
import { CATEGORY_TONE } from '../lib/constants'

const FOCUS: { label: string; route: Route; icon: typeof CalendarHeart; tone: string }[] = [
  { label: 'I have an appointment coming up', route: 'prep', icon: CalendarHeart, tone: 'sun' },
  { label: 'I read a word I don’t understand', route: 'explainer', icon: BookOpen, tone: 'sky' },
  { label: 'I have a general health question', route: 'assistant', icon: MessageCircleHeart, tone: 'lilac' },
  { label: 'I want to write something down', route: 'notes', icon: PenLine, tone: 'coral' },
]

const TOOLS: { route: Route; art: ArtKind; tone: string; title: string; text: string; cta: string }[] = [
  { route: 'prep', art: 'prep', tone: 'sun', title: 'Appointment Prep', text: 'Organize your concerns and questions in four short steps.', cta: 'Start preparing' },
  { route: 'assistant', art: 'assistant', tone: 'lilac', title: 'AI Assistant', text: 'Ask Pip general health questions in plain language.', cta: 'Start a chat' },
  { route: 'explainer', art: 'explainer', tone: 'sky', title: 'Medical Explainer', text: 'Turn confusing terms and instructions into everyday words.', cta: 'Explain something' },
  { route: 'notes', art: 'notes', tone: 'coral', title: 'Health Notes', text: 'Your private journal for symptoms, questions and visits.', cta: 'Open journal' },
]

export function Dashboard({ navigate }: { navigate: Navigate }) {
  const { notes, savedSummary, play } = useApp()
  const { appointment, prepStep, prep, messages } = useSession()
  const recent = useMemo(() => [...notes].sort(byNewest).slice(0, 3), [notes])
  const prepInProgress = !prep.result && (appointment.concern.trim() !== '' || prepStep > 0)

  const status: Partial<Record<Route, string>> = {
    prep: prep.result ? 'Summary ready to review' : prepInProgress ? `In progress · step ${prepStep + 1} of 4` : undefined,
    assistant: messages.length ? `${messages.length} message${messages.length === 1 ? '' : 's'} this visit` : undefined,
    notes: notes.length ? `${notes.length} note${notes.length === 1 ? '' : 's'} saved` : undefined,
  }

  const go = (r: Route) => {
    play('tap')
    navigate(r)
  }

  return (
    <div className="dashboard">
      {/* Welcome */}
      <section className="welcome-card" aria-labelledby="dash-title">
        <div className="welcome-copy">
          <p className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 id="dash-title" className="page-title" tabIndex={-1} data-page-title>
            {greeting()}! <span className="wave-hand" aria-hidden="true">👋</span>
          </h1>
          <p className="welcome-text">Take a breath — there’s no rush. What would help most right now?</p>

          <ul className="focus-grid" aria-label="Today’s focus">
            {FOCUS.map((f) => {
              const Icon = f.icon
              return (
                <li key={f.label}>
                <button type="button" className={`focus-tile tone-${f.tone}`} onClick={() => go(f.route)}>
                  <span className="focus-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span>{f.label}</span>
                  <ArrowRight size={18} aria-hidden="true" className="focus-arrow" />
                </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="welcome-pip" aria-hidden="true">
          <Mascot mood="wave" size={200} />
        </div>
      </section>

      {/* Continue */}
      {(prepInProgress || prep.result || savedSummary) && (
        <section className="continue-card tone-sun" aria-label="Continue where you left off">
          <FeatureArt kind="prep" size={64} />
          <div>
            <h2>{prep.result ? 'Your prep summary is ready' : prepInProgress ? 'Pick up your appointment prep' : 'You have a saved prep summary'}</h2>
            <p>
              {prep.result
                ? 'Review it, make changes, then print or copy it for your visit.'
                : prepInProgress
                  ? `You were on step ${prepStep + 1} of 4. Your answers are still here.`
                  : 'Saved in this browser. Open it any time from Appointment Prep.'}
            </p>
          </div>
          <Button variant="secondary" onClick={() => go('prep')} iconRight={<RotateCcw size={18} />}>
            {prepInProgress ? 'Continue' : 'Open'}
          </Button>
        </section>
      )}

      {/* Tools */}
      <section aria-labelledby="tools-title">
        <div className="section-head">
          <h2 id="tools-title">Your toolkit</h2>
          <p>Everything you need to prepare, in one cozy place.</p>
        </div>
        <div className="tool-grid">
          {TOOLS.map((t) => (
            <button key={t.route} type="button" className={`tool-card tone-${t.tone}`} onClick={() => go(t.route)}>
              <FeatureArt kind={t.art} size={84} />
              <span className="tool-title">{t.title}</span>
              <span className="tool-text">{t.text}</span>
              {status[t.route] && <span className="tool-status">{status[t.route]}</span>}
              <span className="tool-cta">
                {t.cta} <ArrowRight size={18} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="dash-bottom">
        {/* Recent notes */}
        <section className="journal-preview" aria-labelledby="recent-title">
          <div className="section-head section-head--row">
            <div>
              <h2 id="recent-title">Recent notes</h2>
              <p>Your latest journal entries.</p>
            </div>
            {recent.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => go('notes')} iconRight={<ArrowRight size={16} />}>
                See all
              </Button>
            )}
          </div>
          {recent.length === 0 ? (
            <EmptyState
              mood="calm"
              size={110}
              title="Your journal is waiting"
              action={
                <Button variant="soft" onClick={() => go('notes')} icon={<NotebookPen size={18} />}>
                  Write your first note
                </Button>
              }
            >
              Jot down symptoms, questions or anything you want to remember for your next visit.
            </EmptyState>
          ) : (
            <ul className="mini-notes">
              {recent.map((n, i) => (
                <li key={n.id} className={`mini-note tone-${CATEGORY_TONE[n.category] ?? 'sky'}`} style={{ ['--tilt' as string]: `${[-1.2, 0.8, -0.4][i]}deg` }}>
                  <button type="button" onClick={() => go('notes')}>
                    <span className="mini-note-meta">
                      <span className="tag">{n.category}</span>
                      <time dateTime={n.updatedAt}>{relativeDay(n.updatedAt)}</time>
                    </span>
                    <span className="mini-note-title">{n.title}</span>
                    <span className="mini-note-body">{n.content}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Tip */}
        <aside className="tip-card" aria-labelledby="tip-title">
          <div className="tip-head">
            <span className="tip-icon">
              <Lightbulb size={20} aria-hidden="true" />
            </span>
            <h2 id="tip-title">Pip’s prep tip</h2>
          </div>
          <p>{tipOfTheDay()}</p>
          <div className="tip-pip" aria-hidden="true">
            <Mascot mood="curious" size={92} animated={false} />
          </div>
        </aside>
      </div>
    </div>
  )
}
