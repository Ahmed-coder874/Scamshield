# ScamShield AI

**Don't trust it. Verify it.** — Built for **HACKMAS 2026**

ScamShield AI is a full-stack cybersecurity product that helps ordinary people identify online scams, phishing, fraudulent messages, suspicious URLs, fake job offers, scholarship scams, impersonation attempts, and payment-related social engineering **before they act**.

It ships with explainable AI-assisted analysis (Gemini or OpenAI), a clearly labeled local heuristic fallback, URL structure + reputation checks, browser-based OCR screenshot scanning, email analysis, community scam reports, security education with quizzes, emergency guidance, English/Hindi UI, optional Supabase authentication and user-specific history, and strict privacy/safety guardrails.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: fill credentials to enable AI / Supabase / reputation
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app works **out of the box without any credentials** in clearly labeled **demo mode**:
- Analysis uses a local heuristic engine labeled `Heuristic analysis` (never disguised as AI).
- URL checks use structural heuristics; reputation status reads `not_configured`.
- Scan history and local reports are stored only in browser `localStorage`.
- Authentication pages display exact setup instructions.

---

## Environment variables

All variables are documented in `.env.example`. Copy `.env.example` to `.env.local` and fill credentials **only in `.env.local`** (never commit `.env.local`, and never put real keys in `.env.example`).

> **Credential hygiene:** `.env.example` contains empty placeholders only. If any real key was ever pasted into `.env.example`, treat it as exposed and **rotate/revoke it** with its provider before deployment. Never put a `sb_secret_` (service-role) key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`; use the publishable/anon key only, since `NEXT_PUBLIC_*` values are sent to the browser.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `SCAMSHIELD_AI_PROVIDER` | Optional | `auto` (default), `openai`, `gemini`, or `heuristic` |
| `OPENAI_API_KEY` | Optional | Server-side OpenAI key for structured JSON risk analysis |
| `OPENAI_MODEL` | Optional | Defaults to `gpt-4o-mini` |
| `GEMINI_API_KEY` | Optional | Server-side Google Gemini key |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-1.5-flash` |
| `NEXT_PUBLIC_AI_CONFIGURED` | Optional | Set `true` only when an AI key is configured, for accurate UI status |
| `GOOGLE_SAFE_BROWSING_API_KEY` | Optional | Enables Google Safe Browsing v4 URL reputation lookups |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL; enables auth + cloud database |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase anon key; safe for browser with RLS enabled |

> **Security:** `OPENAI_API_KEY`, `GEMINI_API_KEY`, and `GOOGLE_SAFE_BROWSING_API_KEY` are read only in server-side route handlers. They are never bundled into client-side JavaScript.

### Enabling AI analysis

1. Set either `OPENAI_API_KEY` or `GEMINI_API_KEY` in `.env.local`.
2. Optionally set `SCAMSHIELD_AI_PROVIDER=openai` or `gemini` (or leave `auto`).
3. Set `NEXT_PUBLIC_AI_CONFIGURED=true` so the Settings page accurately reflects the enabled provider.
4. Restart `npm run dev`.

Structured JSON responses from the AI provider are validated with Zod before use. Sensitive values (card-like numbers, emails, phone numbers, OTP-like codes) are redacted before external calls where feasible. If the provider fails or times out, the API falls back to a clearly labeled heuristic assessment with an explicit note.

### Enabling Google Safe Browsing

1. Create an API key in Google Cloud with the **Safe Browsing API** enabled.
2. Set `GOOGLE_SAFE_BROWSING_API_KEY` in `.env.local` and restart.
3. URL scans will distinguish `"Google Safe Browsing flagged this URL"` from `"no threat match"` and from `not_configured`/`error`.
4. Even with "no threat match", ScamShield explicitly warns that absence from a threat database does **not** prove a URL is safe.

### Enabling Supabase authentication and database

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/migrations/20261230000000_init.sql` (creates `profiles`, `scan_history`, `scam_reports`, `report_votes`, triggers, indexes, and Row Level Security policies).
3. Copy your **Project URL** and **anon public key** into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   ```
4. Under **Authentication → URL Configuration**, set the site URL and add `http://localhost:3000/auth/callback` (and your deployed `/auth/callback`) as a redirect URL.
5. Restart `npm run dev`.

RLS ensures:
- Users see and manage only their own `profiles` and `scan_history`.
- Verified `scam_reports` are readable by all; users can insert their own reports only.
- `report_votes` are one per user per report with authenticated access.

---

## Architecture

```
src/
├── app/
│   ├── page.tsx                      # Premium dark SaaS landing page
│   ├── scan/page.tsx                 # Message / URL / Email / Screenshot scanner (Tesseract.js OCR)
│   ├── (app)/                        # Application dashboard shell + routes
│   │   ├── dashboard/                # Real local/user stats, recent activity, tips
│   │   ├── history/                  # Scan history
│   │   ├── reports/                  # Community scam reports + submission
│   │   ├── learn/                    # 8 lessons + interactive quizzes
│   │   ├── emergency/                # "I've been scammed" guidance (1930 / cybercrime.gov.in)
│   │   └── settings/                 # Language, account, config & consent status
│   ├── auth/                         # Sign in, sign up, OAuth/code callback
│   ├── privacy/ & terms/             # Legal & consent pages
│   └── api/
│       ├── analyze/route.ts          # Text/email/screenshot analysis + validation + rate limit
│       ├── url-scan/route.ts         # URL parsing + optional Safe Browsing + analysis
│       ├── reports/route.ts          # Report listing, validation, moderation, duplicate check
│       └── config/route.ts           # Non-secret provider status
├── lib/
│   ├── analysis.ts                   # Common AI adapter (OpenAI/Gemini), schema validation, redaction, heuristics
│   ├── url-scanner.ts                # URL normalization, lookalike/IP/punycode/redirect heuristics
│   ├── validation.ts                 # Zod request schemas & size limits
│   ├── rate-limit.ts                 # In-memory per-IP rate limiting
│   ├── i18n.tsx                      # English/Hindi translation context & toggle
│   ├── local-history.ts              # Guest/demo local history & stats
│   ├── lessons.ts                    # Security education content
│   ├── demo-data.ts                  # Explicitly labeled synthetic seed reports
│   └── supabase/                     # Browser/server/middleware Supabase helpers
├── components/                       # Reusable UI, navbar, footer, app shell
supabase/migrations/                  # Schema + RLS policies + demo seed
tests/                                # Vitest unit & API integration tests
```

**Safety design:**
- Never fetch arbitrary user-submitted URLs from the server (SSRF protection). Only the fixed Google Safe Browsing endpoint is called, and only for public http(s) hosts.
- Never automatically open submitted links in the user's browser.
- Never claim a link/message is safe solely because no indicators were detected.
- Never ask for or store real passwords, OTPs, UPI PINs, or card details.
- Rate limits on `/api/analyze`, `/api/url-scan`, and `/api/reports`.
- Sensitive patterns redacted before external AI calls.

---

## Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Run production build
npm run lint         # ESLint
npm run typecheck    # TypeScript strict check
npm test             # Vitest unit + integration tests
```

---

## Testing instructions

Run `npm test` to execute:
- **Risk classification & scoring** (`tests/analysis.test.ts`)
- **URL parsing, lookalike domains, punycode, IP hosts, reputation merging** (`tests/url-scanner.test.ts`)
- **Request validation and size limits** (`tests/validation.test.ts`)
- **API integration tests** for `/api/analyze`, `/api/url-scan`, `/api/config` (`tests/api.test.ts`)

---

## Hackathon demo walkthrough (2 minutes)

1. **Landing page (`/`)** — Show the problem framing ("One suspicious message can cost you everything."), the illustrative demo preview (clearly labeled), and the premium dark security UI. Toggle **EN / हिंदी** to see translated navigation, hero, section headings, and core labels.
2. **Guided demo mode (`/scan`)** — Click the labeled synthetic samples (phishing, scholarship fraud, fake internship, UPI impersonation, legitimate message) to show evidence chips, highlighted suspicious phrases, and source labels.
3. **Message scan (`/scan`)** — Paste:
   > `URGENT: Your bank account will be suspended in 30 minutes. Share your OTP 482910 and pay ₹199 verification fee at http://sbi-kyc-verify.xyz/login now.`
   Click **Analyze risk**. Show the risk score, detected indicators, redaction, safe recommendations, and the explicit "estimate, not proof" disclaimer.
4. **URL scan (`/scan?tab=url`)** — Enter `http://paypal-secure-login.xyz/login?redirect=evil`. Show lookalike-domain, HTTP, high-abuse TLD, and redirect findings plus transparent reputation status.
5. **Screenshot OCR** — Upload a screenshot of a suspicious chat. Show extracted text review/edit, clear/reset, and explicit scan action (image stays in browser).
6. **Dashboard (`/dashboard`)** — Show real stats derived from your own scans, risk distribution, quick actions, and empty-state clarity.
7. **Learn (`/learn`)** — Open UPI fraud or fake jobs lesson and answer a quiz.
8. **Emergency help (`/emergency`)** — Highlight 1930, cybercrime.gov.in, and the warning against "recovery fee" scams.
9. **Reports (`/reports`)** — Show labeled synthetic demo reports and submit a new local demo report.

---

## Disclaimer

ScamShield AI provides automated estimates for awareness and protective decision-making. It is not a guarantee of scam detection or safety, and it cannot recover lost funds. Always verify through official channels and report fraud to appropriate authorities.
