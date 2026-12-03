import { useMemo, useRef, useState } from 'react'
import { Info, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import type { Navigate } from '../lib/router'
import { useApp } from '../state/AppStore'
import { NOTE_CATEGORIES, type Note } from '../lib/storage'
import { CATEGORY_TONE } from '../lib/constants'
import { byNewest, formatDate, relativeDay } from '../lib/format'
import { FeatureArt } from '../components/Illustrations'
import { EmptyState, PageHeader } from '../components/Common'
import { Mascot } from '../components/Mascot'
import { Button, Field, IconButton, cx } from '../components/ui'
import { Dialog } from '../components/Dialog'
import { useToast } from '../components/Toast'

type Draft = { title: string; category: string; content: string }
const EMPTY: Draft = { title: '', category: 'Symptoms', content: '' }

export function Notes({ navigate }: { navigate: Navigate }) {
  const { notes, addNote, updateNote, deleteNote, restoreNote, play } = useApp()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [editing, setEditing] = useState<Note | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [reading, setReading] = useState<Note | null>(null)

  // Same matching rule as the original app: category + title/content contains query.
  const filtered = useMemo(
    () =>
      notes
        .filter((n) => (filter === 'All' || n.category === filter) && `${n.title} ${n.content}`.toLowerCase().includes(search.toLowerCase()))
        .sort(byNewest),
    [notes, filter, search],
  )

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: notes.length }
    for (const n of notes) c[n.category] = (c[n.category] ?? 0) + 1
    return c
  }, [notes])

  // Any custom categories in older data still get a filter.
  const categories = useMemo(() => {
    const extra = [...new Set(notes.map((n) => n.category))].filter((c) => !(NOTE_CATEGORIES as readonly string[]).includes(c))
    return ['All', ...NOTE_CATEGORIES, ...extra]
  }, [notes])

  const groups = useMemo(() => {
    const out: { key: string; label: string; items: Note[] }[] = []
    for (const n of filtered) {
      const d = new Date(n.updatedAt)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      let g = out.find((x) => x.key === key)
      if (!g) {
        g = { key, label: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), items: [] }
        out.push(g)
      }
      g.items.push(n)
    }
    return out
  }, [filtered])

  const openNew = () => {
    setEditing(null)
    setComposerOpen(true)
  }
  const openEdit = (n: Note) => {
    setReading(null)
    setEditing(n)
    setComposerOpen(true)
  }

  const remove = (n: Note) => {
    const removed = deleteNote(n.id)
    setReading(null)
    if (!removed) return
    play('remove')
    toast(`Deleted “${n.title.slice(0, 40)}”.`, {
      tone: 'info',
      action: { label: 'Undo', onClick: () => restoreNote(removed.note, removed.index) },
    })
  }

  const filtersActive = search.trim() !== '' || filter !== 'All'

  return (
    <div className="notes">
      <PageHeader
        eyebrow="Health Notes"
        title="Your health journal"
        description="A private place for symptoms, questions and appointment notes."
        tone="coral"
        art={<FeatureArt kind="notes" size={120} />}
        actions={
          <Button icon={<Plus size={20} />} onClick={openNew}>
            New note
          </Button>
        }
      />

      <p className="storage-banner">
        <Info size={18} aria-hidden="true" />
        <span>
          Notes are saved in <strong>this browser only</strong> — not encrypted, not synced, and never sent to AI automatically.{' '}
          <button type="button" className="link-btn" onClick={() => navigate('privacy')}>
            Learn more
          </button>
        </span>
      </p>

      {notes.length > 0 && (
        <div className="notes-toolbar">
          <div className="search">
            <Search size={20} aria-hidden="true" />
            <label htmlFor="note-search" className="sr-only">
              Search notes
            </label>
            <input id="note-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your notes…" />
            {search && <IconButton label="Clear search" onClick={() => setSearch('')}><X size={18} /></IconButton>}
          </div>
          <div className="filter-chips" role="radiogroup" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={filter === c}
                className={cx('chip', `tone-${c === 'All' ? 'mint' : CATEGORY_TONE[c] ?? 'sky'}`, filter === c && 'is-selected')}
                onClick={() => setFilter(c)}
              >
                {c}
                <span className="chip-count">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {notes.length > 0 ? `${filtered.length} note${filtered.length === 1 ? '' : 's'} shown` : ''}
      </p>

      {notes.length === 0 ? (
        <div className="panel">
          <EmptyState
            mood="calm"
            title="Your journal is waiting for its first page"
            size={140}
            action={
              <Button icon={<Plus size={20} />} onClick={openNew}>
                Write your first note
              </Button>
            }
          >
            Jot down a symptom, a question for your next visit, or anything you want to remember.
          </EmptyState>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel">
          <EmptyState
            mood="curious"
            title="No notes match"
            size={110}
            action={
              filtersActive && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('')
                    setFilter('All')
                  }}
                >
                  Clear search & filters
                </Button>
              )
            }
          >
            Try a different word or category.
          </EmptyState>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.key} className="note-group" aria-label={g.label}>
            <h2 className="note-group-title">{g.label}</h2>
            <ul className="note-grid">
              {g.items.map((n) => {
                const d = new Date(n.updatedAt)
                return (
                  <li key={n.id} className={`note-card tone-${CATEGORY_TONE[n.category] ?? 'sky'}`}>
                    <div className="note-date" aria-hidden="true">
                      <span className="note-day">{d.getDate()}</span>
                      <span className="note-mon">{d.toLocaleDateString(undefined, { month: 'short' })}</span>
                    </div>
                    <div className="note-main">
                      <div className="note-meta">
                        <span className="tag">{n.category}</span>
                        <time dateTime={n.updatedAt}>{relativeDay(n.updatedAt)}</time>
                      </div>
                      <h3 className="note-title">
                        <button type="button" onClick={() => setReading(n)}>
                          {n.title || 'Untitled note'}
                        </button>
                      </h3>
                      <p className="note-body">{n.content}</p>
                    </div>
                    <div className="note-actions">
                      <IconButton label={`Edit “${n.title}”`} onClick={() => openEdit(n)}>
                        <Pencil size={18} />
                      </IconButton>
                      <IconButton label={`Delete “${n.title}”`} onClick={() => remove(n)} className="icon-btn--danger">
                        <Trash2 size={18} />
                      </IconButton>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}

      <NoteComposer
        open={composerOpen}
        note={editing}
        onClose={() => setComposerOpen(false)}
        onSave={(draft) => {
          if (editing) {
            updateNote(editing.id, draft)
            toast('Note updated.')
          } else {
            addNote(draft)
            toast('Note saved in this browser.')
          }
          play('success')
          setComposerOpen(false)
        }}
      />

      <Dialog
        open={Boolean(reading)}
        onClose={() => setReading(null)}
        title={reading?.title || 'Untitled note'}
        description={
          reading && (
            <span className="note-read-meta">
              <span className={`tag tone-${CATEGORY_TONE[reading.category] ?? 'sky'}`}>{reading.category}</span>
              Last updated {formatDate(reading.updatedAt, { dateStyle: 'medium' } as Intl.DateTimeFormatOptions)}
            </span>
          )
        }
        size="lg"
        footer={
          reading && (
            <>
              <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => remove(reading)}>
                Delete
              </Button>
              <Button variant="primary" size="sm" icon={<Pencil size={16} />} onClick={() => openEdit(reading)}>
                Edit
              </Button>
            </>
          )
        }
      >
        <p className="note-read-body">{reading?.content}</p>
      </Dialog>
    </div>
  )
}

function NoteComposer({ open, note, onClose, onSave }: { open: boolean; note: Note | null; onClose: () => void; onSave: (d: Draft) => void }) {
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({})
  const titleRef = useRef<HTMLInputElement>(null)
  const [lastOpen, setLastOpen] = useState(false)

  // Reset the form each time the dialog opens.
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      setDraft(note ? { title: note.title, category: note.category, content: note.content } : EMPTY)
      setErrors({})
    }
  }

  const save = () => {
    const e: typeof errors = {}
    if (!draft.title.trim()) e.title = 'Give your note a short title.'
    if (!draft.content.trim()) e.content = 'Add a few words to your note.'
    setErrors(e)
    if (e.title || e.content) return
    onSave({ title: draft.title.trim(), category: draft.category, content: draft.content.trim() })
  }

  const categories = (NOTE_CATEGORIES as readonly string[]).includes(draft.category) ? NOTE_CATEGORIES : [...NOTE_CATEGORIES, draft.category]

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={note ? 'Edit note' : 'New journal entry'}
      description="Saved in this browser only."
      art={<Mascot mood="happy" size={72} animated={false} />}
      initialFocus={titleRef}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{note ? 'Save changes' : 'Save note'}</Button>
        </>
      }
    >
      <form
        className="note-form"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <Field label="Title" required error={errors.title}>
          <input ref={titleRef} value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Afternoon headache" />
        </Field>
        <fieldset className="category-pick">
          <legend className="field-label">Category</legend>
          <div className="chips chips--sm">
            {categories.map((c) => (
              <label key={c} className={cx('chip', `tone-${CATEGORY_TONE[c] ?? 'sky'}`, draft.category === c && 'is-selected')}>
                <input type="radio" name="note-category" value={c} checked={draft.category === c} onChange={() => setDraft({ ...draft, category: c })} className="sr-only" />
                {c}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Details" required error={errors.content}>
          <textarea rows={7} value={draft.content} maxLength={5000} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="What happened, how you felt, or what you want to ask…" />
        </Field>
      </form>
    </Dialog>
  )
}
