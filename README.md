# CareBridge AI

**Understand your health. Prepare for better conversations.**

CareBridge AI is a friendly companion that helps people prepare for healthcare appointments, understand medical words, and keep simple health notes. Pip, a small sprout-blob mascot, guides users through the app.

It is a React + TypeScript + Vite single-page app with a single serverless endpoint (`/api/assistant`) that calls Google Gemini. There are no accounts and no database.

> CareBridge is an educational prototype, **not a medical device**. It does not diagnose, prescribe or replace professional care.

## Features

| Area | What it does |
| --- | --- |
| Landing + onboarding | Landing page, then a 4-step intro (skippable). Completion is remembered in the browser. |
| Dashboard | Time-aware greeting, "What would help most right now?" shortcuts, toolkit cards, recent notes, a daily prep tip. |
| Appointment Prep | 4-step guided flow (concern → details → questions → review) that produces an AI-organized summary. Copy, print/PDF, save in the browser, or add it to notes. |
| AI Assistant | Chat with Pip for general health education. Suggested prompts, friendly error + retry. |
| Medical Explainer | Explain a term or instruction at three reading levels. The response is shown as cards, one per heading the AI returned. |
| Health Notes | A local journal: create, edit, search, filter by category, delete with undo. Grouped by month. |
| Settings | Light / dark / match-device theme, AI reply language, reduce motion, optional sounds (off by default), replay intro, download / delete notes, reset everything. |
| Privacy | A plain-language explanation of what is stored, what is sent to AI, and the limits of the prototype. |

## Run locally

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # then put your key in GEMINI_API_KEY
```

Terminal 1 – local AI endpoint (port 3001):

```bash
npm run dev:api
```

Terminal 2 – the app (port 5173, proxies `/api` to 3001):

```bash
npm run dev
```

Without `.env.local` or `GEMINI_API_KEY`, the API server still starts and returns `503 AI is not configured`. The app then shows a friendly error with a retry button and never shows fake answers.

Never expose the key with a `VITE_` prefix. It must stay server-side.

## Build

```bash
npm run build      # type-check + production build into dist/
npm run preview
```

## Deploy to Vercel

1. Import the repository into Vercel (default Vite settings).
2. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
3. Deploy. `vercel.json` serves `/api/*` as functions and rewrites every other path to `index.html`, so routes like `/app/notes` work on refresh.

## Project structure

```
api/
  assistant.ts         Vercel serverless function → Gemini (unchanged contract)
  local-server.mjs     Same endpoint for local development
src/
  App.tsx              Providers + router
  lib/                 api client, storage, router, rich-text parser, print, sound, formatting
  state/               AppStore (persisted prefs + notes), SessionStore (in-memory AI work)
  components/          Mascot (Pip), Illustrations, ui primitives, Dialog, Toast, AppShell, RichText …
  pages/               Landing, Onboarding, Dashboard, AppointmentPrep, Assistant, Explainer, Notes, Settings, Privacy
  styles/
    tokens.css         Design tokens (light + dark palettes, type, spacing, radii, shadows, motion)
    base.css           Reset, typography, focus, reduced-motion
    components.css     Reusable components
    layout.css         App shell + responsive layout
    pages/*.css        One file per page
```

Fonts (Nunito, Fredoka) are bundled from npm (`@fontsource-variable/*`), so the app makes no external font or image requests.

## AI endpoint contract

`POST /api/assistant` with `{ taskType, input, language }` returns `{ text }` or `{ error }`.

| `taskType` | `input` |
| --- | --- |
| `appointment_prep` | `{ concern, description, started, frequency, context, questions, notes }` |
| `general_health_education` | `{ message, recentMessages: [{ role, content }] }` (up to 4 previous turns) |
| `medical_explanation` | `{ term, context, level }` where level is `Very simple` / `Everyday language` / `More detailed explanation` |

`language` is the selected language code (e.g. `en`, `th`), or a free-text language name when "Other language" is chosen. It only affects AI output; the interface is in English.

The model is set in `api/assistant.ts` and `api/local-server.mjs` (currently `gemini-3.5-flash-lite`). Check that this model ID is available to your key. If Gemini rejects it, the app shows "The AI provider returned an error."

## Local data

All data stays in the browser's `localStorage` (not encrypted, not synced):

- `carebridge-state-v2`: `{ theme, notes, language }` (original fields and format) plus additive `customLanguage`, `sound`, `motion`, `onboarded`.
- `carebridge-last-summary`: the appointment summary, only if the user taps **Save in browser**.

Notes keep their original shape: `{ id, title, category, content, updatedAt }`. Notes from earlier versions load unchanged. Chat history, prep answers and explanations live in memory only and clear when the tab closes.

Notes are **never** sent to the AI automatically.

## Safety and privacy

Users should avoid entering names, ID numbers or other identifying details. AI responses organize or explain the information the user provides, and must not be treated as diagnosis, prescription or emergency care. If someone may be in immediate danger, they should contact local emergency services.
