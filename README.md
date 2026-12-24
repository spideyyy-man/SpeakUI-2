# SpeakUI

**Learn to speak the language of UI.**  
*Discover the components, effects, motion and design principles behind the interfaces you love.*

**SpeakUI** is a full-stack interactive frontend design discovery and vocabulary platform built for developers, AI/vibe builders, students, founders, and non-designers. Instead of passive video courses or generic SaaS component dashboards, users spend 1–3 minutes exploring one interactive frontend concept at a time—manipulating live laboratory controls, comparing variations inside one coherent playground, learning exact engineering terminology, and building a reusable personal design memory.

---

## Brand & Architecture Overview

- **Frontend:** React 19, TypeScript (`strict: true`), Vite, Tailwind CSS v4, Framer Motion, React Router v7, Lucide Icons.
- **Visual Identity & Color System:**
  - **Primary Restricted Palette:** Warm White `#F7F7F2` (default editorial canvas), Near Black `#101010` (architectural structure & ink), Signal Yellow `#F5E642` (signature discovery marker, active destination indicator, focus ring, key numerals—always paired with `#101010` ink for 15.6:1 WCAG AAA contrast).
  - **Supporting Neutrals:** Light Gray `#E8E8E2`, Medium Gray `#A5A59D`, Dark Gray `#333333`, Accessible Muted `#575750`, plus optional Near-Black Studio dark mode (`data-theme="dark"`).
  - **Typography:** `Space Grotesk` (display & editorial headings), `Inter` (body), `IBM Plex Mono` (technical metadata, vocabulary badges, `tabular-nums`).
  - **Five-Family Motion Language:** `Drop`, `Shift`, `Reveal` (`clip-path`), `Follow` (pointer-responsive), and `Settle` (`cubic-bezier(0.23, 1, 0.32, 1)`), with full `prefers-reduced-motion` & in-app Reduced Motion support.
- **Primary Routes:**
  - Public & Auth Studio: `/`, `/auth` (`/login`, `/register`, `/forgot-password`), `/concept/:slug` (alias `/concepts/:slug`)
  - Library, open to everyone: `/explore`, `/practice`, `/paths`, `/paths/:id`, `/about`
  - Core Destinations, open to guests too: `/discover`, `/inventory`, `/calendar`, `/insights` (`/statistics` redirects to `/insights`)
  - Secondary Account & Editorial Studio: `/onboarding`, `/settings`, `/settings/profile`, `/settings/preferences`, `/admin`
- **Backend API:** Node.js + Express 5 + Zod boundary validation + `crypto.scrypt` password hashing + HTTP-only `SameSite=Lax` server-backed session cookies (with expired-token pruning & session revocation on password change) + bounded sliding-window rate limiting.
- **Database:** Canonical PostgreSQL (`server/db/migrations/001_initial_schema.sql`) with `UUID` primary keys, `JSONB` playground & variation configs, `event_kind` (`discovery` vs. `status_correction`) activity tracking, foreign keys, indexes, and transaction-scoped Row-Level Security (`ENABLE ROW LEVEL SECURITY`).
  - **Local Zero-Config Mode:** Automatically boots embedded PostgreSQL 16 via `@electric-sql/pglite` persisted at `./data/pgdata` (or `memory://` during automated tests).
  - **Production Cloud Mode:** Set `DATABASE_URL` to connect directly via `pg.Pool` to Supabase PostgreSQL, Neon Serverless PostgreSQL, or AWS RDS.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed local PostgreSQL database (4 domains and every published concept)
npm run db:seed

# 3. Start API + Vite frontend in development mode
npm run dev
```

- Frontend Dev Server: `http://localhost:5173`
- API Health Check: `http://127.0.0.1:3001/api/health`
- Local Editorial Admin Account (seeded automatically for local dev; randomized in production unless `ADMIN_INITIAL_PASSWORD` is explicitly provided):
  - Email: `admin@speakui.local` (override with `ADMIN_EMAIL`)
  - Password: `SpeakUI-Admin-2026!` (override with `ADMIN_INITIAL_PASSWORD`)

---

## Learning Without an Account

Nobody has to sign up. A visitor who isn't signed in is a guest: their progress lives in their own browser (`src/lib/guest.ts`, localStorage), and every learning page works. Creating an account moves that progress into it, dated the day of the move. Signing in to an existing account leaves the browser's copy where it is and does not merge it.

## Deploying to Vercel

`vercel.json` sends `/api/*` to `api/index.ts`. A database is optional:

- **Without `DATABASE_URL`:** the lessons are served read-only from the seed files (`server/catalogue.ts`) and everyone learns as a guest. Accounts and the admin studio are off (`503 ACCOUNTS_UNAVAILABLE`).
- **With `DATABASE_URL`:** migrations and seeding run at the first request, and accounts work. Set `SESSION_SECRET` and `ADMIN_INITIAL_PASSWORD` too. If the database can't be reached, the API answers 503 and retries; it never falls back to guest mode, which would make saved progress look lost.

`GET /api/health` reports which mode is running (`accounts: true` or `false`).

---

## Environment Settings

| Variable | Default | Use |
|---|---|---|
| `DATABASE_URL` | embedded PostgreSQL locally, none on Vercel | PostgreSQL connection string. |
| `SESSION_SECRET` | local placeholder | Required when `NODE_ENV=production`. |
| `ADMIN_INITIAL_PASSWORD` | local dev password, random in production | Set it to be able to sign in as admin in production. |
| `HOST` | `127.0.0.1` | Set to `0.0.0.0` on a host that must accept outside connections. |
| `SECURE_COOKIES` | on in production | `false` only for testing production mode over plain HTTP. |
| `EXPOSE_AUTH_PREVIEW_TOKENS` | off | `true` returns verification and reset tokens in API responses, for local testing only. Never on a public server: it lets anyone reset any account. |

No email is sent yet, so password reset and email verification need a mail provider before launch.

---

## Adding a Lesson

```bash
npm run lesson                                    # what is waiting for you
npm run lesson -- ideas                           # UI ideas other libraries ship that SpeakUI doesn't teach yet
npm run lesson -- new <slug> "<Title>" <domain>   # collect references, write the draft files and a brief
npm run lesson -- check <slug> [more slugs]       # words, rules, types, build, and a walk at desktop and phone
npm run lesson -- publish <slug> [more slugs]     # after looking at the pictures it made
```

It stops in three places, because these need a person or an AI: choosing the idea, writing the words and the scene, and looking at the result. Everything else runs by itself. References come from 21st.dev and ten open component libraries (`scripts/lesson-sources.ts`); only names, descriptions and a few facts are kept, never their code.

---

## Testing & Verification

```bash
# Typecheck + production bundle build
npm run build

# Unit & PostgreSQL integration tests (Vitest + Supertest)
npm test

# End-to-end journey, responsive breakpoints, accessibility & visual screenshots (Playwright)
npm run test:e2e
```
