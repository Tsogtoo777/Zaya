# ZAYA — English learning for Mongolian speakers

An original English-learning app for Mongolian-speaking learners.

## Current scope
- Mongolian-first responsive learning interface
- CEFR A0–C1 vocabulary and lesson practice
- Local progress, XP, saved words and flashcards
- Four short A2 readings with Mongolian translations
- Zaya AI tutor API route (Gemini primary, Groq fallback)

## Run locally
`npm install`
`npm run dev`

## Enable Zaya AI tutor

The AI chat UI is included, but it only answers after at least one provider key is configured.

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Optional: create a Groq API key in [Groq Console](https://console.groq.com/keys) for fallback.
3. In Vercel → Zaya project → Settings → Environment Variables, add:
   - `GEMINI_API_KEY` (required for the primary provider)
   - `GROQ_API_KEY` (optional fallback)
4. Add them to Preview first, redeploy the Preview, and test the Zaya AI tab. Add Production only after the preview works.

Never add provider keys to frontend code, `VITE_*` variables, Git commits, or chat messages. The API route reads them server-side only.

Optional model overrides:
- `GEMINI_MODEL` defaults to `gemini-3.8-flash`.
- `GROQ_MODEL` defaults to `openai/gpt-oss-20b`.

## Privacy and limits
- Gemini requests use `store: false`; conversation history is sent from the browser for each turn and is not saved by this app.
- The Gemini free tier may use submitted content to improve Google products. Do not send passwords, payment details, or sensitive personal information.
- Provider free-tier quotas and model availability can change. A 429 response means the quota/rate limit was reached.
- The API route includes basic per-instance throttling and request-length limits. Before a public launch, add durable per-user rate limiting and authentication to prevent shared-key abuse.

## Deployment
Vercel serves the Vite frontend and the `api/tutor.js` serverless endpoint from the same origin.
