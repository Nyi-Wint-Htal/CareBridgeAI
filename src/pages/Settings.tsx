import { useState } from 'react'
import { Download, Globe2, Laptop, Moon, Palette, PlayCircle, RotateCcw, Sparkles, Sun, Trash2, Volume2, Database, ShieldCheck } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { useApp } from '../state/AppStore'
import { RESPONSE_LANGUAGES } from '../lib/constants'
import { PageHeader } from '../components/Common'
import { Mascot } from '../components/Mascot'
import { Button, Field, Segmented, Switch } from '../components/ui'
import { Dialog } from '../components/Dialog'
import { useToast } from '../components/Toast'
import { playSound } from '../lib/sound'
import type { ThemePref } from '../lib/storage'

type Confirm = null | 'notes' | 'summary' | 'everything'

export function SettingsPage({ navigate }: { navigate: Navigate }) {
  const app = useApp()
  const toast = useToast()
  const [confirm, setConfirm] = useState<Confirm>(null)

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(app.notes, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carebridge-notes-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Notes downloaded as a JSON file.', { tone: 'info' })
  }

  const confirmCopy = {
    notes: {
      title: `Delete all ${app.notes.length} note${app.notes.length === 1 ? '' : 's'}?`,
      text: 'This permanently removes every Health Note saved in this browser. Consider downloading a copy first.',
      cta: 'Delete all notes',
      run: () => {
        app.clearNotes()
        toast('All notes deleted from this browser.', { tone: 'info' })
      },
    },
    summary: {
      title: 'Delete your saved prep summary?',
      text: 'This removes the appointment summary saved in this browser.',
      cta: 'Delete summary',
      run: () => {
        app.saveSummary('')
        toast('Saved summary deleted.', { tone: 'info' })
      },
    },
    everything: {
      title: 'Reset CareBridge on this browser?',
      text: 'This deletes all notes, your saved summary and every preference, and shows the welcome intro again. It can’t be undone.',
      cta: 'Reset everything',
      run: () => {
        app.resetEverything()
        navigate('landing')
      },
    },
  }

  return (
    <div className="settings">
      <PageHeader
        eyebrow="Settings"
        title="Make CareBridge feel like yours"
        description="Preferences are saved in this browser. No account needed."
        tone="mint"
        art={<Mascot mood="happy" size={120} />}
      />

      <div className="settings-grid">
        <section className="panel settings-card" aria-labelledby="set-look">
          <h2 id="set-look" className="settings-title">
            <span className="settings-icon tone-lilac"><Palette size={20} aria-hidden="true" /></span>
            Appearance
          </h2>
          <Segmented<ThemePref>
            label="Theme"
            value={app.theme}
            onChange={app.setTheme}
            className="segmented--cards"
            options={[
              { value: 'light', label: 'Light', hint: 'Bright and airy', icon: <Sun size={22} aria-hidden="true" /> },
              { value: 'dark', label: 'Dark', hint: 'Easy at night', icon: <Moon size={22} aria-hidden="true" /> },
              { value: 'system', label: 'Match device', hint: 'Follows your system', icon: <Laptop size={22} aria-hidden="true" /> },
            ]}
          />
        </section>

        <section className="panel settings-card" aria-labelledby="set-lang">
          <h2 id="set-lang" className="settings-title">
            <span className="settings-icon tone-sky"><Globe2 size={20} aria-hidden="true" /></span>
            AI reply language
          </h2>
          <p className="settings-desc">Choose the language Pip uses for AI replies, summaries and suggested questions. The app’s menus stay in English.</p>
          <Field label="Reply language">
            <select value={app.language} onChange={(e) => app.setLanguage(e.target.value)}>
              {RESPONSE_LANGUAGES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          {app.language === 'other' && (
            <Field label="Language name" hint="Type any language, e.g. Tagalog or Swahili.">
              <input value={app.customLanguage} onChange={(e) => app.setCustomLanguage(e.target.value)} placeholder="Type a language name" />
            </Field>
          )}
        </section>

        <section className="panel settings-card" aria-labelledby="set-feel">
          <h2 id="set-feel" className="settings-title">
            <span className="settings-icon tone-sun"><Sparkles size={20} aria-hidden="true" /></span>
            Motion & sound
          </h2>
          <Switch
            label="Reduce motion"
            description={
              app.motion === 'system' && app.reducedMotion
                ? 'Your device already asks for reduced motion, so animations are off.'
                : 'Turns off Pip’s animations and page transitions.'
            }
            checked={app.motion === 'reduced'}
            onChange={(on) => app.setMotion(on ? 'reduced' : 'system')}
          />
          <Switch
            label="Gentle sounds"
            description="Soft chimes when you save or receive a reply. Off by default."
            checked={app.sound}
            onChange={(on) => {
              app.setSound(on)
              if (on) playSound('success', true)
            }}
          />
          {app.sound && (
            <Button variant="ghost" size="sm" icon={<Volume2 size={18} />} onClick={() => playSound('pop', true)}>
              Play a test sound
            </Button>
          )}
        </section>

        <section className="panel settings-card" aria-labelledby="set-intro">
          <h2 id="set-intro" className="settings-title">
            <span className="settings-icon tone-coral"><PlayCircle size={20} aria-hidden="true" /></span>
            Welcome intro
          </h2>
          <p className="settings-desc">Want to see Pip’s short introduction again?</p>
          <Button
            variant="secondary"
            icon={<RotateCcw size={18} />}
            onClick={() => {
              app.setOnboarded(false)
              navigate('welcome')
            }}
          >
            Replay the intro
          </Button>
        </section>

        <section className="panel settings-card settings-card--wide" aria-labelledby="set-data">
          <h2 id="set-data" className="settings-title">
            <span className="settings-icon tone-mint"><Database size={20} aria-hidden="true" /></span>
            Your data on this browser
          </h2>
          <ul className="data-rows">
            <li>
              <div>
                <p className="data-title">Health Notes</p>
                <p className="data-desc">
                  {app.notes.length} note{app.notes.length === 1 ? '' : 's'} saved locally
                </p>
              </div>
              <div className="data-actions">
                <Button variant="secondary" size="sm" icon={<Download size={16} />} onClick={exportNotes} disabled={!app.notes.length}>
                  Download
                </Button>
                <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => setConfirm('notes')} disabled={!app.notes.length}>
                  Delete all
                </Button>
              </div>
            </li>
            <li>
              <div>
                <p className="data-title">Saved prep summary</p>
                <p className="data-desc">{app.savedSummary ? 'One summary saved' : 'Nothing saved'}</p>
              </div>
              <div className="data-actions">
                <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => setConfirm('summary')} disabled={!app.savedSummary}>
                  Delete
                </Button>
              </div>
            </li>
            <li>
              <div>
                <p className="data-title">Reset everything</p>
                <p className="data-desc">Removes all notes, the saved summary and every preference.</p>
              </div>
              <div className="data-actions">
                <Button variant="danger" size="sm" icon={<RotateCcw size={16} />} onClick={() => setConfirm('everything')}>
                  Reset
                </Button>
              </div>
            </li>
          </ul>
          {app.storageError && <p className="field-error">This browser is blocking local storage, so changes may not be saved.</p>}
          <Button variant="ghost" size="sm" icon={<ShieldCheck size={18} />} onClick={() => navigate('privacy')}>
            How CareBridge handles your data
          </Button>
        </section>
      </div>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        tone="danger"
        title={confirm ? confirmCopy[confirm].title : ''}
        description={confirm ? confirmCopy[confirm].text : ''}
        art={<Mascot mood="oops" size={80} animated={false} />}
        footer={
          confirm && (
            <>
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  confirmCopy[confirm].run()
                  setConfirm(null)
                }}
              >
                {confirmCopy[confirm].cta}
              </Button>
            </>
          )
        }
      />
    </div>
  )
}
