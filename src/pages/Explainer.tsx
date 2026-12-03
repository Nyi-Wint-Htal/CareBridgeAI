import { useState } from 'react'
import { BookOpen, ClipboardCopy, GraduationCap, Leaf, MessageSquareText, NotebookPen, RefreshCw, Sparkles } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { useApp } from '../state/AppStore'
import { EXPLAIN_LEVELS, useSession } from '../state/SessionStore'
import { Mascot } from '../components/Mascot'
import { FeatureArt } from '../components/Illustrations'
import { EmptyState, LanguagePill, PageHeader } from '../components/Common'
import { Button, Callout, Chip, Field, SafetyNote, Segmented, TypingDots } from '../components/ui'
import { SectionCards } from '../components/RichText'
import { decorateSection } from '../components/sectionDecor'
import { useToast } from '../components/Toast'
import { copyText } from '../lib/print'

const EXAMPLES = ['Hypertension', 'Benign', 'Take one tablet twice daily with food', 'Fasting blood test', 'Inflammation']

const LEVEL_UI: Record<(typeof EXPLAIN_LEVELS)[number], { label: string; hint: string; icon: JSX.Element }> = {
  'Very simple': { label: 'Very simple', hint: 'Short and gentle', icon: <Leaf size={20} aria-hidden="true" /> },
  'Everyday language': { label: 'Everyday', hint: 'Clear, plain words', icon: <MessageSquareText size={20} aria-hidden="true" /> },
  'More detailed explanation': { label: 'More detail', hint: 'A deeper look', icon: <GraduationCap size={20} aria-hidden="true" /> },
}

export function Explainer({ navigate }: { navigate: Navigate }) {
  const { explainer: e, setExplainer, explain, runExplain } = useSession()
  const { addNote, play } = useApp()
  const toast = useToast()
  const [error, setError] = useState('')

  const submit = async () => {
    if (!e.term.trim()) {
      setError('Type a word, phrase or instruction you’d like explained.')
      return
    }
    setError('')
    await runExplain()
  }

  return (
    <div className="explainer">
      <PageHeader
        eyebrow="Medical Explainer"
        title="Make medical words make sense"
        description="Paste a term or an instruction from your healthcare team. Pip explains it in plain language — without changing what your clinician said."
        tone="sky"
        art={<FeatureArt kind="explainer" size={120} />}
      />

      <div className="explainer-layout">
        <form
          className="panel explain-form"
          onSubmit={(ev) => {
            ev.preventDefault()
            void submit()
          }}
        >
          <Field label="What would you like explained?" required error={error} hint="A single word, a phrase, or a short instruction.">
            <textarea
              rows={4}
              value={e.term}
              maxLength={3000}
              onChange={(ev) => {
                setExplainer({ ...e, term: ev.target.value })
                if (error) setError('')
              }}
              placeholder="e.g. “Take on an empty stomach” or “benign”"
            />
          </Field>
          <div className="chips chips--sm" aria-label="Examples">
            {EXAMPLES.map((x) => (
              <Chip key={x} tone="sky" onClick={() => { setExplainer({ ...e, term: x }); setError('') }}>
                {x}
              </Chip>
            ))}
          </div>

          <Field label="Where did you see it?" optional hint="Context helps — e.g. “on my blood test letter”. Avoid names or ID numbers.">
            <textarea rows={2} value={e.context} maxLength={1500} onChange={(ev) => setExplainer({ ...e, context: ev.target.value })} placeholder="e.g. My doctor mentioned it during a check-up" />
          </Field>

          <div className="field">
            <p className="field-label" id="level-label">
              How should Pip explain it?
            </p>
            <Segmented
              label="Explanation level"
              value={e.level as (typeof EXPLAIN_LEVELS)[number]}
              onChange={(v) => setExplainer({ ...e, level: v })}
              options={EXPLAIN_LEVELS.map((lvl) => ({ value: lvl, label: LEVEL_UI[lvl].label, hint: LEVEL_UI[lvl].hint, icon: LEVEL_UI[lvl].icon }))}
            />
          </div>

          <div className="explain-submit">
            <LanguagePill />
            <Button type="submit" size="lg" loading={explain.busy} icon={<Sparkles size={20} />} block>
              {explain.busy ? 'Explaining…' : 'Explain this'}
            </Button>
          </div>
        </form>

        <section className="explain-result" aria-labelledby="explain-result-title" aria-busy={explain.busy}>
          <h2 id="explain-result-title" className="sr-only">
            Explanation
          </h2>
          {explain.busy ? (
            <div className="thinking-card thinking-card--tall" role="status">
              <Mascot mood="thinking" size={130} />
              <p className="thinking-title">Pip is finding simpler words…</p>
              <TypingDots label="Explaining" />
            </div>
          ) : explain.error ? (
            <Callout
              tone="danger"
              icon={<Mascot mood="oops" size={56} animated={false} />}
              title="Pip couldn’t explain that right now"
              action={
                <Button variant="secondary" size="sm" icon={<RefreshCw size={16} />} onClick={() => void submit()}>
                  Try again
                </Button>
              }
            >
              {explain.error}
            </Callout>
          ) : explain.result ? (
            <div className="explain-output">
              <div className="explain-output-head">
                <span className="explain-term">
                  <BookOpen size={18} aria-hidden="true" /> {e.term.trim().slice(0, 80) || 'Your explanation'}
                </span>
                <div className="explain-output-actions">
                  <Button variant="ghost" size="sm" icon={<ClipboardCopy size={16} />} onClick={async () => toast((await copyText(explain.result)) ? 'Copied to clipboard.' : 'Couldn’t copy.', { tone: 'info' })}>
                    Copy
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<NotebookPen size={16} />}
                    onClick={() => {
                      addNote({ title: `Explained: ${e.term.trim().slice(0, 70)}`, category: 'General Health', content: explain.result })
                      play('success')
                      toast('Saved to Health Notes.', { action: { label: 'View', onClick: () => navigate('notes') } })
                    }}
                  >
                    Save to notes
                  </Button>
                </div>
              </div>
              <SectionCards text={explain.result} decorate={decorateSection} />
              <p className="ai-label">AI-generated explanation · may be incomplete · check with a professional</p>
            </div>
          ) : (
            <div className="panel explain-empty">
              <EmptyState mood="curious" title="Ready when you are" size={130}>
                Your plain-language explanation will appear here, organized into easy sections.
              </EmptyState>
            </div>
          )}
        </section>
      </div>

      <SafetyNote compact>
        Explanations are general education. They don’t change your clinician’s instructions — never start, stop or change a
        medicine without talking to them.
      </SafetyNote>
    </div>
  )
}
