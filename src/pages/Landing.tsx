import { useEffect } from 'react'
import { ArrowRight, Check, HeartHandshake, Lock, MessageCircleQuestion, Moon, ShieldCheck, Sparkles, Sun, UserX } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { useApp } from '../state/AppStore'
import { Mascot } from '../components/Mascot'
import { FeatureArt, type ArtKind } from '../components/Illustrations'
import { Logo } from '../components/Common'
import { EMERGENCY } from '../lib/constants'

const FEATURES: { art: ArtKind; tone: string; title: string; text: string; points: string[] }[] = [
  {
    art: 'prep',
    tone: 'sun',
    title: 'Appointment Prep',
    text: 'A gentle, step-by-step guide that turns scattered worries into a clear summary to bring to your visit.',
    points: ['Four short steps', 'Your words, organized', 'Print or copy your summary'],
  },
  {
    art: 'assistant',
    tone: 'lilac',
    title: 'AI Assistant',
    text: 'Chat with Pip about general health topics in plain language, and get help shaping questions for your doctor.',
    points: ['General education only', 'Suggests questions to ask', 'Replies in your language'],
  },
  {
    art: 'explainer',
    tone: 'sky',
    title: 'Medical Explainer',
    text: 'Paste a confusing term or instruction and get an explanation pitched at the level that suits you.',
    points: ['Three reading levels', 'Key terms broken down', 'Questions to follow up with'],
  },
  {
    art: 'notes',
    tone: 'coral',
    title: 'Health Notes',
    text: 'A private little journal for symptoms, questions and appointments — kept in this browser.',
    points: ['Search and filter', 'Edit any time', 'Never sent to AI automatically'],
  },
]

export function Landing({ navigate }: { navigate: Navigate }) {
  const { onboarded, resolvedTheme, toggleTheme } = useApp()
  const start = () => navigate(onboarded ? 'dashboard' : 'welcome')

  useEffect(() => {
    document.title = 'CareBridge AI — Understand your health. Prepare for better conversations.'
  }, [])

  return (
    <div className="landing">
      <a href="#landing-main" className="skip-link">
        Skip to content
      </a>
      <header className="land-nav">
        <Logo />
        <nav aria-label="Page sections" className="land-nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#privacy">Privacy & safety</a>
        </nav>
        <div className="land-nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={start}>
            <span className="btn-label">{onboarded ? 'Open app' : 'Get started'}</span>
          </button>
        </div>
      </header>

      <main id="landing-main">
        {/* HERO */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-eyebrow">
              <Sparkles size={16} aria-hidden="true" /> Understand your health. Prepare for better conversations.
            </p>
            <h1 id="hero-title" className="hero-title">
              Walk into your next appointment <span className="hero-highlight">feeling ready.</span>
            </h1>
            <p className="hero-lede">
              CareBridge AI helps you organize your concerns, make sense of medical words, and bring clearer questions to your
              healthcare professional — with Pip, your friendly prep buddy.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn--primary btn--lg" onClick={start}>
                <span className="btn-label">{onboarded ? 'Open CareBridge' : "Let's get ready"}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
              <a href="#how" className="btn btn--secondary btn--lg">
                <span className="btn-label">See how it works</span>
              </a>
            </div>
            <ul className="hero-trust" aria-label="Good to know">
              <li>
                <UserX size={18} aria-hidden="true" /> No account needed
              </li>
              <li>
                <Lock size={18} aria-hidden="true" /> Notes stay in your browser
              </li>
              <li>
                <ShieldCheck size={18} aria-hidden="true" /> Never a diagnosis
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            <div className="hero-preview">
              <div className="preview-head">
                <span className="preview-dot tone-sun" />
                <span>Appointment Prep</span>
                <span className="preview-tag">Preview</span>
              </div>
              <div className="preview-progress">
                <i className="done" />
                <i className="done" />
                <i className="done" />
                <i />
              </div>
              <p className="preview-label">What I want to discuss</p>
              <p className="preview-text">Headaches that keep coming back in the afternoon</p>
              <p className="preview-label">Questions for my doctor</p>
              <ul className="preview-list">
                <li>
                  <Check size={16} /> What could be causing this?
                </li>
                <li>
                  <Check size={16} /> Should I keep a symptom diary?
                </li>
              </ul>
            </div>
            <div className="hero-pip">
              <Mascot mood="wave" size={210} />
            </div>
            <div className="hero-bubble">Hi, I’m Pip! 👋</div>
            <div className="hero-chip hero-chip--a">
              <MessageCircleQuestion size={16} /> “What does benign mean?”
            </div>
            <div className="hero-chip hero-chip--b">
              <HeartHandshake size={16} /> Ready for my visit
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="land-section" aria-labelledby="features-title">
          <div className="section-intro">
            <p className="eyebrow">What CareBridge does</p>
            <h2 id="features-title">Four friendly tools. One calmer appointment.</h2>
            <p>Use them on their own or together. You stay in control of what you write and what you share.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <article key={f.title} className={`feature-card tone-${f.tone}`}>
                <FeatureArt kind={f.art} size={104} />
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <ul>
                  {f.points.map((p) => (
                    <li key={p}>
                      <Check size={16} aria-hidden="true" /> {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="land-section how" aria-labelledby="how-title">
          <div className="section-intro">
            <p className="eyebrow">How it helps</p>
            <h2 id="how-title">From “I’m not sure what to say” to “I’m ready.”</h2>
          </div>
          <ol className="how-steps">
            <li className="how-step">
              <Mascot mood="curious" size={120} animated={false} />
              <span className="how-num">1</span>
              <h3>Jot down what’s on your mind</h3>
              <p>Describe your concern in your own words. Pip asks simple questions so nothing important gets forgotten.</p>
            </li>
            <li className="how-step">
              <Mascot mood="thinking" size={120} animated={false} />
              <span className="how-num">2</span>
              <h3>Understand the tricky bits</h3>
              <p>Look up confusing terms or instructions and get a plain-language explanation — no jargon walls.</p>
            </li>
            <li className="how-step">
              <Mascot mood="celebrate" size={120} animated={false} />
              <span className="how-num">3</span>
              <h3>Bring a clear summary</h3>
              <p>Review your organized summary and questions, fix anything that’s off, then take it to your appointment.</p>
            </li>
          </ol>
        </section>

        {/* PRIVACY + SAFETY */}
        <section id="privacy" className="land-section trust" aria-labelledby="trust-title">
          <div className="trust-card">
            <div className="trust-art">
              <Mascot mood="calm" size={170} />
            </div>
            <div className="trust-copy">
              <p className="eyebrow">Privacy & safety</p>
              <h2 id="trust-title">A helpful companion — not a doctor.</h2>
              <div className="trust-grid">
                <div>
                  <h3>
                    <ShieldCheck size={20} aria-hidden="true" /> What Pip does
                  </h3>
                  <ul>
                    <li>Organizes the information you provide</li>
                    <li>Explains general health terms in plain language</li>
                    <li>Suggests questions to ask a professional</li>
                  </ul>
                </div>
                <div>
                  <h3>
                    <UserX size={20} aria-hidden="true" /> What Pip never does
                  </h3>
                  <ul>
                    <li>Diagnose, prescribe or change medication</li>
                    <li>Send your notes to AI without you asking</li>
                    <li>Require an account or cloud storage</li>
                  </ul>
                </div>
              </div>
              <p className="trust-small">
                Notes are kept in this browser’s local storage (not encrypted, not synced). When you use an AI feature, only the
                text for that request is sent through our server to Google Gemini. {EMERGENCY}
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="land-cta" aria-labelledby="cta-title">
          <Mascot mood="celebrate" size={130} />
          <h2 id="cta-title">Ready when you are.</h2>
          <p>It takes about a minute to get started. No sign-up, no pressure.</p>
          <button type="button" className="btn btn--primary btn--lg" onClick={start}>
            <span className="btn-label">{onboarded ? 'Open CareBridge' : 'Meet Pip'}</span>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </section>
      </main>

      <footer className="land-footer">
        <Logo compact />
        <p>Prototype for education. Not a medical device and not a substitute for professional care.</p>
        <p>© 2026 CareBridge AI</p>
      </footer>
    </div>
  )
}
