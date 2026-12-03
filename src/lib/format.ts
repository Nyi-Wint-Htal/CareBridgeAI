export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return 'Hello, night owl'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, opts)
}

export function relativeDay(iso: string, now = new Date()) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((start(now) - start(d)) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff > 1 && diff < 7) return `${diff} days ago`
  return formatDate(iso)
}

export const byNewest = <T extends { updatedAt: string }>(a: T, b: T) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)

/** Gentle, non-medical preparation tips shown on the dashboard. */
export const PREP_TIPS = [
  'Writing down when something started — and what you were doing — can make it easier to explain later.',
  'It’s okay to bring a written list of questions. Many people find it helps them remember.',
  'If a word in a letter or result confuses you, you can always ask your healthcare professional to explain it again.',
  'Bring a list of any medicines or supplements you take, including the dose, if you know it.',
  'You can ask to have a friend or family member join your appointment for support.',
  'Before you leave, it can help to repeat the next steps back in your own words.',
  'Jot down any changes you notice, even small ones. Patterns can be easier to spot later.',
]

export const tipOfTheDay = (date = new Date()) => {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  return PREP_TIPS[day % PREP_TIPS.length]
}
