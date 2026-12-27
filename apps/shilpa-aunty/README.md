# Shilpa Aunty — Standalone AI Confidante

Standalone, mobile-first Next.js (App Router) + TypeScript + Tailwind CSS chatbot tailored for Indian adults (18+) in English & Hinglish. Designed to deploy completely separately on Vercel or Render (e.g., on `shilpa.naamakaran.com`) so it never touches `naamakaran.com`'s Google AdSense or family brand.

## Features (Phases 1–3 Complete)
- **Phase 1 (UI):** Burgundy (`#8B1E3F`) / gold (`#D4AF37`) / cream & dark-mode theme, mandatory 18+ Age Gate (`localStorage`), custom avatar slot (`public/shilpa-aunty.jpg` + `SA` monogram fallback), 4 Hinglish quick-start chips, `sessionStorage` chat history, and Clear Chat confirmation.
- **Phase 2 (LLM Backend):** Stateless SSE streaming proxy (`POST /api/chat`), OpenRouter primary (`PRIMARY_MODEL`) with automatic Google Gemini fallback (`FALLBACK_MODEL`) on `429` / `5xx` / errors, pre-LLM crisis/safety intercept with verified Indian helplines (**Tele-MANAS: 14416**, **Women's Helpline: 181**, **Emergency: 112**), and `src/lib/prompts/shilpaAunty.ts` with the system prompt + 5 Hinglish few-shot examples.
- **Phase 3 (Freemium Hooks):** Daily turn-limit counter (`localStorage` + server IP rate limiter), live remaining-messages badge, `IS_PAID_ENABLED` flag (`GET /api/config`), Waitlist modal (`POST /api/waitlist`) when `IS_PAID_ENABLED=false`, Upgrade modal with placeholder Razorpay buttons (₹49 / 24h, ₹199 / month) when `IS_PAID_ENABLED=true`, and `.env.example`.

## Local Setup

```bash
cp .env.example .env.local
# Add OPENROUTER_API_KEY and/or GEMINI_API_KEY in .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Running Tests

```bash
npm run test:unit
npm run typecheck
npm run lint
npm run build
```

## Deploying on a Subdomain (`shilpa.naamakaran.com`)
1. Push this folder to its **own** empty GitHub repo (e.g. `felicia10july-star/shilpa-aunty`).
2. In Vercel (`https://vercel.com/new`), import that repo as a **separate project**.
3. Add environment variables from `.env.example` in Vercel → **Settings → Environment Variables**.
4. In Vercel → **Settings → Domains**, add `shilpa.naamakaran.com`.
5. In your DNS provider (Hostinger), add a `CNAME` record:
   - **Type:** `CNAME`
   - **Name:** `shilpa`
   - **Target:** the value Vercel displays (typically `cname.vercel-dns.com`)
6. Redeploy if you change `IS_PAID_ENABLED` or `FREE_DAILY_MESSAGE_LIMIT` (though `GET /api/config` reads runtime env vars automatically).

> **Note:** `src/app/layout.tsx` sets `robots: { index: false, follow: false }` so the adult subdomain stays isolated from `naamakaran.com`'s search profile.
