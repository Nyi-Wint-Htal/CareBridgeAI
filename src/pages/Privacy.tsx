import { AlertTriangle, ArrowRight, CircleSlash, HardDrive, Send, Settings, TriangleAlert } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { PageHeader } from '../components/Common'
import { Mascot } from '../components/Mascot'
import { Button, Callout } from '../components/ui'
import { EMERGENCY } from '../lib/constants'

export function Privacy({ navigate }: { navigate: Navigate }) {
  return (
    <div className="privacy">
      <PageHeader
        eyebrow="Privacy & data"
        title="Your information, explained plainly"
        description="No fine print. Here is exactly what CareBridge keeps, what it sends, and what it doesn’t."
        tone="mint"
        art={<Mascot mood="calm" size={130} />}
      />

      <div className="privacy-grid">
        <section className="panel privacy-card tone-mint" aria-labelledby="pv-local">
          <h2 id="pv-local">
            <span className="privacy-icon"><HardDrive size={22} aria-hidden="true" /></span>
            Stored in this browser
          </h2>
          <p>CareBridge has no accounts and no database. These items are kept in your browser’s <em>localStorage</em> on this device:</p>
          <ul>
            <li>Your Health Notes (title, category, details, date)</li>
            <li>Your saved prep summary — only if you tap “Save in browser”</li>
            <li>Preferences: theme, reply language, motion, sound, and whether you’ve seen the intro</li>
          </ul>
          <p className="privacy-small">
            Your chat with Pip, your prep answers and explanations stay in memory only while this tab is open. They’re cleared when
            you close or reload it.
          </p>
        </section>

        <section className="panel privacy-card tone-lilac" aria-labelledby="pv-ai">
          <h2 id="pv-ai">
            <span className="privacy-icon"><Send size={22} aria-hidden="true" /></span>
            Sent when you use AI
          </h2>
          <p>
            Only when you press a button to ask, the text for that request goes to CareBridge’s server endpoint (
            <code>/api/assistant</code>), which forwards it to Google’s Gemini API. The API key stays on the server.
          </p>
          <dl className="privacy-dl">
            <div>
              <dt>Appointment Prep</dt>
              <dd>Your concern, description, when it started, how often, context, questions and extra notes</dd>
            </div>
            <div>
              <dt>AI Assistant</dt>
              <dd>Your message plus up to the 4 previous messages in the conversation, for context</dd>
            </div>
            <div>
              <dt>Medical Explainer</dt>
              <dd>The term or instruction, the optional context, and the explanation level</dd>
            </div>
            <div>
              <dt>Every request</dt>
              <dd>Your chosen reply language</dd>
            </div>
          </dl>
          <p className="privacy-small">How Google processes requests is governed by Google’s Gemini API terms. Please review them before sharing anything sensitive.</p>
        </section>

        <section className="panel privacy-card tone-sky" aria-labelledby="pv-not">
          <h2 id="pv-not">
            <span className="privacy-icon"><CircleSlash size={22} aria-hidden="true" /></span>
            Never sent automatically
          </h2>
          <ul>
            <li>Your Health Notes</li>
            <li>Your saved prep summary</li>
            <li>Your preferences</li>
          </ul>
          <p className="privacy-small">
            If you copy something from your notes into the chat or explainer yourself, that text is sent as part of your request.
          </p>
        </section>

        <section className="panel privacy-card tone-sun" aria-labelledby="pv-limits">
          <h2 id="pv-limits">
            <span className="privacy-icon"><TriangleAlert size={22} aria-hidden="true" /></span>
            Limits of this prototype
          </h2>
          <ul>
            <li>Local storage is <strong>not encrypted</strong>. Anyone using this browser profile could read your notes.</li>
            <li>There is no sign-in, no cloud backup and no sync between devices.</li>
            <li>Clearing your browser data deletes your notes.</li>
            <li>AI answers can be incomplete or wrong. CareBridge is not a medical device and doesn’t diagnose or prescribe.</li>
            <li>Please use fictional examples or avoid names, ID numbers and other identifying details.</li>
          </ul>
        </section>
      </div>

      <section className="panel privacy-manage" aria-labelledby="pv-manage">
        <div>
          <h2 id="pv-manage">Manage or delete your data</h2>
          <p>Download your notes, delete them, or reset everything from Settings. Deleting is permanent.</p>
        </div>
        <Button icon={<Settings size={18} />} iconRight={<ArrowRight size={18} />} onClick={() => navigate('settings')}>
          Open data controls
        </Button>
      </section>

      <Callout tone="warn" icon={<AlertTriangle size={24} />} title="If it’s urgent">
        {EMERGENCY}
      </Callout>
    </div>
  )
}
