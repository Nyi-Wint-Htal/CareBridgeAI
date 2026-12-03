export const DISCLAIMER =
  'CareBridge AI provides organization and general education only. It does not diagnose, prescribe, or replace professional care.'

export const EMERGENCY =
  'If someone may be in immediate danger, contact local emergency services or seek urgent professional care. Do not wait for an AI response.'

/** Original language list. Values are sent to the API unchanged. */
export const RESPONSE_LANGUAGES = [
  ['en', 'English'],
  ['th', 'ไทย (Thai)'],
  ['my', 'မြန်မာ (Burmese)'],
  ['zh', '中文 (Chinese)'],
  ['ja', '日本語 (Japanese)'],
  ['ko', '한국어 (Korean)'],
  ['es', 'Español (Spanish)'],
  ['fr', 'Français (French)'],
  ['de', 'Deutsch (German)'],
  ['pt', 'Português (Portuguese)'],
  ['ar', 'العربية (Arabic)'],
  ['hi', 'हिन्दी (Hindi)'],
  ['vi', 'Tiếng Việt (Vietnamese)'],
  ['id', 'Bahasa Indonesia'],
  ['ms', 'Bahasa Melayu'],
  ['other', 'Other language'],
] as const

export const languageLabel = (code: string, custom: string) =>
  code === 'other' ? custom.trim() || 'Other language' : RESPONSE_LANGUAGES.find(([v]) => v === code)?.[1] ?? code

export type Feature = 'prep' | 'assistant' | 'explainer' | 'notes'

/** Feature colour stories — map to CSS tokens `--{tone}`, `--{tone}-soft`, `--{tone}-ink`. */
export const FEATURE_TONE: Record<Feature, 'sun' | 'lilac' | 'sky' | 'coral'> = {
  prep: 'sun',
  assistant: 'lilac',
  explainer: 'sky',
  notes: 'coral',
}

export const CATEGORY_TONE: Record<string, string> = {
  Symptoms: 'coral',
  Appointments: 'sun',
  'General Health': 'mint',
  Questions: 'lilac',
  Other: 'sky',
}
