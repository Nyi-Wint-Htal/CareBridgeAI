import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { useApp } from '../state/AppStore'
import { Mascot, type PipMood } from '../components/Mascot'
import { FeatureArt, type ArtKind } from '../components/Illustrations'
import { Logo } from '../components/Common'
import { Button, cx } from '../components/ui'
import { RESPONSE_LANGUAGES } from '../lib/constants'

type Slide = { mood: PipMood; art?: ArtKind; tone: string; title: string; text: string; points?: string[] }

const SLIDES: Slide[] = [
  {
    mood: 'wave',
    tone: 'mint',
    title: 'Hi, I’m Pip!',
    text: 'Welcome to CareBridge. I’m here to help you feel calmer and more prepared before health conversations.',
  },
  {
    mood: 'happy',
    art: 'prep',
    tone: 'sun',
    title: 'Prepare for better conversations',
    text: 'Walk through a few short steps and I’ll help organize your concerns and questions into a clear summary.',
    points: ['Your words, organized', 'Questions you won’t forget'],
  },
  {
    mood: 'thinking',
    art: 'explainer',
    tone: 'sky',
    title: 'Understand medical words',
    text: 'Stuck on a term or instruction? I can explain it simply. I’ll never diagnose or tell you what treatment to take.',
    points: ['Plain-language explanations', 'General education only'],
  },
  {
    mood: 'celebrate',
    art: 'notes',
    tone: 'coral',
    title: 'Keep your notes in one place',
    text: 'Jot down symptoms and questions in your journal. Notes stay in this browser and are never sent to AI unless you choose.',
  },
]

export function Onboarding({ navigate }: { navigate: Navigate }) {
  const { setOnboarded, language, setLanguage, customLanguage, setCustomLanguage, play } = useApp()
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const slide = SLIDES[index]
  const last = index === SLIDES.length - 1

  useEffect(() => {
    document.title = 'Welcome · CareBridge AI'
  }, [])
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [index])

  const finish = () => {
    setOnboarded(true)
    play('success')
    navigate('dashboard', { replace: true })
  }
  const next = () => {
    if (last) return finish()
    play('tap')
    setDir('fwd')
    setIndex((i) => i + 1)
  }
  const back = () => {
    setDir('back')
    setIndex((i) => Math.max(0, i - 1))
  }

  return (
    <div className={cx('onboarding', `tone-${slide.tone}`)}>
      <header className="onb-top">
        <Logo compact onClick={() => navigate('landing')} />
        {!last && (
          <button type="button" className="link-btn onb-skip" onClick={finish}>
            Skip intro
          </button>
        )}
      </header>

      <main className="onb-main">
        <div className="onb-card" key={index} data-dir={dir}>
          <div className="onb-visual" aria-hidden="true">
            <div className="onb-halo" />
            <Mascot mood={slide.mood} size={190} />
            {slide.art && (
              <div className="onb-art">
                <FeatureArt kind={slide.art} size={92} />
              </div>
            )}
          </div>

          <p className="onb-step" aria-live="polite">
            Step {index + 1} of {SLIDES.length}
          </p>
          <h1 className="onb-title" ref={headingRef} tabIndex={-1}>
            {slide.title}
          </h1>
          <p className="onb-text">{slide.text}</p>

          {slide.points && (
            <ul className="onb-points">
              {slide.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}

          {last && (
            <div className="onb-pref">
              <label htmlFor="onb-lang">Which language should my replies use?</label>
              <select id="onb-lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {RESPONSE_LANGUAGES.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              {language === 'other' && (
                <input aria-label="Language name" value={customLanguage} onChange={(e) => setCustomLanguage(e.target.value)} placeholder="Type a language name" />
              )}
              <p>You can change this any time in Settings. It only affects AI replies, not the app’s menus.</p>
            </div>
          )}
        </div>

        <div className="onb-progress" role="progressbar" aria-label="Intro progress" aria-valuemin={1} aria-valuemax={SLIDES.length} aria-valuenow={index + 1}>
          {SLIDES.map((_, i) => (
            <span key={i} className={cx('onb-dot', i === index && 'is-current', i < index && 'is-done')} />
          ))}
        </div>

        <div className="onb-controls">
          <Button variant="ghost" onClick={back} disabled={index === 0} icon={<ArrowLeft size={20} />}>
            Back
          </Button>
          <Button variant="primary" size="lg" onClick={next} iconRight={<ArrowRight size={20} />}>
            {last ? 'Let’s get started' : 'Continue'}
          </Button>
        </div>
      </main>
    </div>
  )
}
