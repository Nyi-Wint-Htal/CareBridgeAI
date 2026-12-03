# CareBridge AI — Claude Handoff

This folder contains the complete CareBridge AI project.

## Product

CareBridge AI is a friendly healthcare information and appointment-preparation application. It helps users organize concerns, prepare questions, understand medical terminology, and keep local health notes.

## Current stack

- React + TypeScript + Vite
- Lucide React icons
- Browser localStorage for notes and preferences
- Vercel serverless endpoint at `/api/assistant`
- Google Gemini through the server-side `GEMINI_API_KEY`
- No account or database required

## Important files

- `src/App.tsx` — providers + router (pages live in `src/pages/`)
- `src/components/` — Pip mascot, illustrations, UI primitives, dialogs, toasts, app shell
- `src/state/` — persisted app state (notes, preferences) and in-memory AI session state
- `src/styles/tokens.css` — design tokens for light and dark themes; other styles in `src/styles/`
- `api/assistant.ts` — Vercel Gemini endpoint
- `api/local-server.mjs` — local AI server for development
- `vite.config.ts` — Vite configuration and `/api` proxy
- `vercel.json` — SPA/API deployment routing
- `.env.example` — environment variable template
- `README.md` — setup and deployment notes

## Run locally

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example` and add the Gemini key. Never place the key in frontend code or commit it.

Start the local AI endpoint in one terminal:

```bash
npm run dev:api
```

Start Vite in another terminal:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Deploy to Vercel

1. Create or import a GitHub repository.
2. Push this project.
3. Import the repository into Vercel.
4. Add `GEMINI_API_KEY` under Vercel Project Settings → Environment Variables.
5. Deploy with the default Vite settings.
6. Test the landing page, notes, appointment preparation, assistant, and explainer.

The API key must be configured in Vercel, not in a `VITE_` variable.

## Redesign direction

Keep the product friendly, playful, trustworthy, and accessible. Avoid generic hospital dashboards. Use soft pastel feature color stories, organic shapes, premium SaaS spacing, expressive typography, warm microcopy, calm medical disclaimers, responsive layouts, and reduced-motion support.

Preserve all working functionality. Do not replace Gemini responses with hardcoded fake responses. Do not remove localStorage. Do not expose the API key.

Before changing code, inspect the current components and run the production build. After changes, run:

```bash
npm run build
```

## Safety requirements

CareBridge is not a diagnostic or treatment system. The AI must not diagnose, prescribe, recommend medication changes, or imply medical certainty. It should organize user-provided information, explain general terminology, and suggest questions for qualified healthcare professionals. Emergency-related content should receive urgent-care guidance.
