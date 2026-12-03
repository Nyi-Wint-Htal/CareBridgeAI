import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCopy,
  FileHeart,
  NotebookPen,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react'
import type { Navigate } from '../lib/router'
import type { AppointmentInput } from '../lib/api'
import { useApp } from '../state/AppStore'
import { useSession } from '../state/SessionStore'
import { Mascot } from '../components/Mascot'
import { FeatureArt } from '../components/Illustrations'
import { LanguagePill, PageHeader } from '../components/Common'
import { Button, Callout, Chip, Field, SafetyNote, TypingDots, cx } from '../components/ui'
import { SectionCards } from '../components/RichText'
import { Dialog } from '../components/Dialog'
import { decorateSection } from '../components/sectionDecor'
import { useToast } from '../components/Toast'
import { copyText, printText } from '../lib/print'

const STEPS = [
  { title: 'Your concern', short: 'Concern' },
  { title: 'A little more detail', short: 'Details' },
  { title: 'Your questions', short: 'Questions' },
  { title: 'Review', short: 'Review' },
]

const CONCERN_EXAMPLES = [
  'Headaches that keep coming back',
  'Feeling tired most days',
  'Following up on recent blood test results',
  'Questions about a new prescription',
]
const STARTED = ['Today', 'A few days ago', 'About a week ago', 'A month or more']
const FREQUENCY = ['All the time', 'Every day', 'A few times a week', 'Now and then', 'Just once']
const QUESTION_IDEAS = [
  'What could be causing this?',
  'Are there any tests you would recommend?',
  'What should I keep an eye on?',
  'When should I follow up?',
  'Is there anything I can do day-to-day that may help?',
  'Are there side effects I should know about?',
]

export function AppointmentPrep({ navigate }: { navigate: Navigate }) {
  const { appointment: a, setAppointment, prepStep: step, setPrepStep, prep, runPrep, resetPrep } = useSession()
  const { savedSummary, saveSummary, addNote, play } = useApp()
  const toast = useToast()
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(Boolean(prep.result))
  const [confirmReset, setConfirmReset] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    stepHeading.current?.focus({ preventScroll: false })
  }, [step, showResult])

  const set = (k: keyof AppointmentInput, v: string) => setAppointment({ ...a, [k]: v })

  const goTo = (n: number) => {
    setError('')
    setPrepStep(n)
  }
  const next = () => {
    if (step === 0 && !a.concern.trim()) {
      setError('Please describe what you’d like to talk about — even a few words is enough.')
      return
    }
    play('tap')
    goTo(Math.min(step + 1, 3))
  }

  const addQuestion = (q: string) => {
    const lines = a.questions.split('\n').map((l) => l.trim())
    if (lines.includes(q)) return
    set('questions', [a.questions.trim(), q].filter(Boolean).join('\n'))
  }

  const create = async () => {
    if (!a.concern.trim()) {
      goTo(0)
      setError('Please add your main concern first.')
      return
    }
    const ok = await runPrep()
    if (ok) setShowResult(true)
  }

  const title = `Appointment prep — ${a.concern.trim().slice(0, 60)}`

  /* ---------- Result view ---------- */
  if (showResult && prep.result) {
    return (
      <div className="prep">
        <section className="prep-done tone-sun" aria-labelledby="prep-done-title">
          <Mascot mood="celebrate" size={130} />
          <div>
            <p className="eyebrow">Appointment Prep · All done</p>
            <h1 id="prep-done-title" className="page-title" tabIndex={-1} data-page-title ref={stepHeading}>
              Your prep summary is ready
            </h1>
            <p className="page-desc">
              Nice work. Read it through and fix anything that isn’t quite right — it’s an AI draft built from your answers, not
              medical advice.
            </p>
          </div>
        </section>

        <div className="result-toolbar" role="toolbar" aria-label="Summary actions">
          <Button variant="secondary" size="sm" icon={<ClipboardCopy size={18} />} onClick={async () => toast((await copyText(prep.result)) ? 'Copied to clipboard.' : 'Couldn’t copy — try selecting the text instead.', { tone: 'info' })}>
            Copy
          </Button>
          <Button variant="secondary" size="sm" icon={<Printer size={18} />} onClick={() => printText(title, prep.result) || toast('Your browser blocked the print window. Allow pop-ups and try again.', { tone: 'error' })}>
            Print / PDF
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Save size={18} />}
            onClick={() => {
              if (saveSummary(prep.result)) {
                play('success')
                toast('Saved in this browser.')
              } else toast('This browser couldn’t save the summary.', { tone: 'error' })
            }}
          >
            Save in browser
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<NotebookPen size={18} />}
            onClick={() => {
              addNote({ title: title.slice(0, 90), category: 'Appointments', content: prep.result })
              play('success')
              toast('Added to Health Notes.', { action: { label: 'View', onClick: () => navigate('notes') } })
            }}
          >
            Add to notes
          </Button>
        </div>

        <SectionCards text={prep.result} decorate={decorateSection} />

        <SafetyNote>
          This summary organizes what you shared. It is not a diagnosis. Bring it to a qualified healthcare professional and
          let them guide any decisions.
        </SafetyNote>

        <div className="result-footer">
          <Button variant="ghost" icon={<Pencil size={18} />} onClick={() => { setShowResult(false); goTo(3) }}>
            Edit my answers
          </Button>
          <Button variant="soft" icon={<RotateCcw size={18} />} onClick={() => setConfirmReset(true)}>
            Start a new prep
          </Button>
        </div>

        <ResetDialog
          open={confirmReset}
          onClose={() => setConfirmReset(false)}
          onConfirm={() => {
            resetPrep()
            setShowResult(false)
            setConfirmReset(false)
          }}
        />
      </div>
    )
  }

  /* ---------- Guided steps ---------- */
  return (
    <div className="prep">
      <PageHeader
        eyebrow="Appointment Prep"
        title="Let’s get you ready"
        description="Four short steps. Only the first one is required, and you can go back and change anything."
        tone="sun"
        art={<FeatureArt kind="prep" size={120} />}
        actions={
          savedSummary ? (
            <Button variant="ghost" size="sm" icon={<FileHeart size={18} />} onClick={() => setSavedOpen(true)}>
              View saved summary
            </Button>
          ) : undefined
        }
      />

      <ol className="stepper" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.short} className={cx('stepper-item', i === step && 'is-current', i < step && 'is-done')} aria-current={i === step ? 'step' : undefined}>
            <button type="button" onClick={() => (i <= step || a.concern.trim()) && goTo(i)} disabled={i > step && !a.concern.trim()}>
              <span className="stepper-dot">{i < step ? <Check size={16} aria-hidden="true" /> : i + 1}</span>
              <span className="stepper-label">{s.short}</span>
              <span className="sr-only">{i < step ? ' (completed)' : i === step ? ' (current step)' : ''}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="stepper-bar" aria-hidden="true">
        <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>

      <section className="prep-card" key={step} aria-labelledby="step-title">
        <div className="prep-card-head">
          <p className="step-count">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 id="step-title" ref={stepHeading} tabIndex={-1}>
            {
              [
                'What would you like to talk about?',
                'Tell me a little more',
                'What would you like to ask?',
                'Review your preparation',
              ][step]
            }
          </h2>
          <p className="step-sub">
            {
              [
                'Describe your main concern in your own words. There’s no wrong way to say it.',
                'These details help your healthcare professional understand the full picture. Skip anything you’re unsure about.',
                'Writing questions down means you won’t forget them in the moment.',
                'Check everything looks right. You can edit any section before creating your summary.',
              ][step]
            }
          </p>
        </div>

        {step === 0 && (
          <div className="prep-fields">
            <Field label="Main concern" required error={error} hint="For example: “I’ve been getting headaches in the afternoons.”">
              <textarea
                rows={4}
                value={a.concern}
                onChange={(e) => {
                  set('concern', e.target.value)
                  if (error) setError('')
                }}
                placeholder="What’s on your mind?"
                maxLength={1500}
              />
            </Field>
            <div className="chip-group">
              <p className="chip-group-label">Need a starting point? (fictional examples)</p>
              <div className="chips">
                {CONCERN_EXAMPLES.map((ex) => (
                  <Chip key={ex} onClick={() => { set('concern', ex); setError('') }} icon={<Sparkles size={16} aria-hidden="true" />}>
                    {ex}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="prep-fields">
            <Field label="Describe what you’ve noticed" optional hint="What does it feel like? What makes it better or worse?">
              <textarea rows={4} value={a.description} onChange={(e) => set('description', e.target.value)} placeholder="e.g. A dull ache behind my eyes that gets worse when I’m at my screen" maxLength={2000} />
            </Field>
            <div className="field-pair">
              <div>
                <Field label="When did it start?" optional>
                  <input value={a.started} onChange={(e) => set('started', e.target.value)} placeholder="e.g. About two weeks ago" maxLength={200} />
                </Field>
                <div className="chips chips--sm" aria-label="Quick answers for when it started">
                  {STARTED.map((s) => (
                    <Chip key={s} selected={a.started === s} onClick={() => set('started', a.started === s ? '' : s)}>
                      {s}
                    </Chip>
                  ))}
                </div>
              </div>
              <div>
                <Field label="How often does it happen?" optional>
                  <input value={a.frequency} onChange={(e) => set('frequency', e.target.value)} placeholder="e.g. Most afternoons" maxLength={200} />
                </Field>
                <div className="chips chips--sm" aria-label="Quick answers for how often">
                  {FREQUENCY.map((s) => (
                    <Chip key={s} selected={a.frequency === s} onClick={() => set('frequency', a.frequency === s ? '' : s)}>
                      {s}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
            <Field label="Anything else that might be relevant?" optional hint="Recent changes, things you’ve tried, medicines you take, or how it affects your day.">
              <textarea rows={3} value={a.context} onChange={(e) => set('context', e.target.value)} placeholder="e.g. I started a new job last month and I’m sleeping less" maxLength={2000} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="prep-fields">
            <Field label="Questions for your healthcare professional" optional hint="One question per line works well.">
              <textarea rows={5} value={a.questions} onChange={(e) => set('questions', e.target.value)} placeholder={'e.g. What could be causing this?\nShould I keep a diary of when it happens?'} maxLength={2000} />
            </Field>
            <div className="chip-group">
              <p className="chip-group-label">Tap to add a question idea</p>
              <div className="chips">
                {QUESTION_IDEAS.map((q) => {
                  const added = a.questions.split('\n').map((l) => l.trim()).includes(q)
                  return (
                    <Chip key={q} selected={added} onClick={() => addQuestion(q)} icon={added ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}>
                      {q}
                    </Chip>
                  )
                })}
              </div>
            </div>
            <Field label="Anything else you want to remember?" optional hint="Things to bring, people to mention, or practical notes.">
              <textarea rows={3} value={a.notes} onChange={(e) => set('notes', e.target.value)} placeholder="e.g. Bring my list of current medicines" maxLength={2000} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="review">
            <ReviewGroup title="Your concern" onEdit={() => goTo(0)} rows={[['Main concern', a.concern]]} />
            <ReviewGroup
              title="Details"
              onEdit={() => goTo(1)}
              rows={[
                ['What you’ve noticed', a.description],
                ['When it started', a.started],
                ['How often', a.frequency],
                ['Relevant context', a.context],
              ]}
            />
            <ReviewGroup
              title="Questions & reminders"
              onEdit={() => goTo(2)}
              rows={[
                ['Questions', a.questions],
                ['Other notes', a.notes],
              ]}
            />

            <div className="review-send">
              <LanguagePill />
              <p className="review-send-note">
                When you tap <strong>Create my summary</strong>, these answers are sent to Google Gemini through CareBridge’s server to
                organize them. Your health notes are not included.
              </p>
            </div>

            {prep.busy && (
              <div className="thinking-card" role="status">
                <Mascot mood="thinking" size={90} />
                <div>
                  <p className="thinking-title">Pip is organizing your answers…</p>
                  <p>This usually takes a few seconds.</p>
                </div>
                <TypingDots label="Creating summary" />
              </div>
            )}
            {prep.error && !prep.busy && (
              <Callout
                tone="danger"
                icon={<Mascot mood="oops" size={56} animated={false} />}
                title="Pip couldn’t create your summary"
                action={
                  <Button variant="secondary" size="sm" icon={<RefreshCw size={16} />} onClick={create}>
                    Try again
                  </Button>
                }
              >
                {prep.error} Your answers are safe — nothing was lost.
              </Callout>
            )}
            {prep.result && !prep.busy && (
              <Callout tone="info" title="You already have a summary for this prep." action={<Button variant="ghost" size="sm" onClick={() => setShowResult(true)}>View it</Button>}>
                Creating a new one will replace it.
              </Callout>
            )}
          </div>
        )}

        <div className="prep-nav">
          <Button variant="ghost" icon={<ArrowLeft size={20} />} onClick={() => goTo(step - 1)} disabled={step === 0 || prep.busy}>
            Back
          </Button>
          {step < 3 ? (
            <Button onClick={next} iconRight={<ArrowRight size={20} />} size="lg">
              {step === 2 ? 'Review' : 'Next'}
            </Button>
          ) : (
            <Button onClick={create} loading={prep.busy} icon={<Sparkles size={20} />} size="lg">
              {prep.busy ? 'Creating…' : 'Create my summary'}
            </Button>
          )}
        </div>
      </section>

      <SafetyNote compact />

      <Dialog
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        title="Your saved prep summary"
        description="Saved in this browser only."
        size="lg"
        footer={
          <>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                saveSummary('')
                setSavedOpen(false)
                toast('Saved summary deleted.', { tone: 'info' })
              }}
            >
              Delete saved summary
            </Button>
            <Button variant="secondary" size="sm" icon={<Printer size={18} />} onClick={() => printText('Appointment prep summary', savedSummary)}>
              Print / PDF
            </Button>
            <Button variant="primary" size="sm" icon={<ClipboardCopy size={18} />} onClick={async () => toast((await copyText(savedSummary)) ? 'Copied to clipboard.' : 'Couldn’t copy.', { tone: 'info' })}>
              Copy
            </Button>
          </>
        }
      >
        <SectionCards text={savedSummary} decorate={decorateSection} />
      </Dialog>
    </div>
  )
}

function ReviewGroup({ title, rows, onEdit }: { title: string; rows: [string, string][]; onEdit: () => void }) {
  return (
    <div className="review-group">
      <div className="review-group-head">
        <h3>{title}</h3>
        <Button variant="ghost" size="sm" icon={<Pencil size={16} />} onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          Edit
        </Button>
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="review-row">
            <dt>{label}</dt>
            <dd className={value.trim() ? '' : 'is-empty'}>{value.trim() || 'Not added'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ResetDialog({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Start a new prep?"
      description="This clears your current answers and summary from this page. Anything you saved in the browser or added to notes stays."
      art={<Mascot mood="curious" size={90} animated={false} />}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep this one
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Start fresh
          </Button>
        </>
      }
    />
  )
}
