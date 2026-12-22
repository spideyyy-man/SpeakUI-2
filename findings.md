# Findings & Decisions — Speak UI

## Requirements Summary

- **Product Identity:** Interactive frontend design discovery & vocabulary platform for developers, vibe coders, students, founders, and non-designers (1–3 min per discovery).
- **Four Primary Domains:**
  1. `ui-components` — UI Components (navigation, interactive elements, forms, content)
  2. `motion-animation` — Motion & Animation (transitions, springs, easing, stagger, scroll, 3D transforms)
  3. `visual-effects` — Visual Effects & Styling (glassmorphism, shadows, gradients, grain, masking, blend modes)
  4. `layout-principles` — Layout & Design Principles (hierarchy, whitespace, grid, flexbox, typography, contrast, rhythm)
- **Discovery Engine Rules:**
  - Independent of calendar dates; no daily limit; no missed-lesson backlog or streak punishment.
  - Priority buckets (1: Foundational → 5: Specialized) derived from `importance_score` (1–100) with weighted selection among comparable priorities.
  - Server-persisted `discovery_state` so page refreshes keep the active concept stable.
  - Two primary actions: `learned` (*Learned it*) and `already_known` (*Already knew it*), executed atomically and idempotently in a PostgreSQL transaction.
- **Concept Architecture:**
  - Variations live inside the parent concept (e.g., 8 Dropdown variations inside one Dropdown Menu concept).
  - Contextual note (`related_concept_slug`) when a user explores an advanced concept overlapping a previously acknowledged concept.
  - Dedicated interactive playground per concept where every control visibly updates the live specimen, plus Reset to Defaults and error-boundary protection.
- **Complete Screen Suite:** Landing (`/`), Auth (`/login`, `/register`, `/forgot-password`, `/verify-email`), Onboarding (`/onboarding`), Discovery Home (`/discover`), Concept Learning (`/concepts/:slug`), My Inventory (`/inventory`), Inventory Concept Detail (`/inventory/:slug` with status correction and no duplicate event on revisit), Learning Calendar (`/calendar`), Statistics (`/statistics`), Settings (`/settings`), and Admin Studio (`/admin`).

## Research & Reference Synthesis (Part 15)

- **Linear & Raycast:** Crisp `1px` `#354152` structural hairlines, keyboard-first affordances, compact control radii (`6px`), high-signal metadata in `IBM Plex Mono`, zero decorative clutter.
- **Stripe & Apple:** Editorial pacing, generous vertical rhythm, showing the real interactive artifact at true scale rather than stock illustrations, clear plain-language explanations paired with exact technical terms.
- **Framer & Figma:** Studio-grade property inspector panels alongside a spacious live interactive canvas; immediate feedback on sliders, segmented controls, and variation pills; spring & bezier curve visualizers.
- **Vercel:** High-contrast dark surfaces (`#10141C` → `#171F2B` → `#202B3A`), tabular numerals (`tabular-nums`) for counts/dates/metrics, restrained accent usage (`#A6E3D4` Mint reserved for primary actions & completion; `#D5B8FF` Lavender for motion/creative accents; `#F3C98B` Amber for annotations).

## Architectural Trade-Offs

| Decision Area | Options Evaluated | Chosen Architecture & Trade-Off |
|---------------|-------------------|---------------------------------|
| **Database Engine** | (A) Cloud-only Supabase/Neon (requires external keys before running) vs (B) SQLite (lacks `JSONB`, `UUID`, Postgres RLS) vs (C) Dual PostgreSQL (`pg.Pool` + `@electric-sql/pglite`) | **Option C (`pg` + `@electric-sql/pglite`)**: Runs real PostgreSQL 16 locally (`./data/pgdata`) and in-memory (`:memory:`) for tests with zero credential blockers, while supporting external Supabase/Neon Postgres natively via `DATABASE_URL`. Slight WASM cold-start (~300ms) traded for 100% authentic Postgres SQL, JSONB, UUIDs, ACID transactions, and RLS policies. |
| **Application Architecture** | (A) Monolithic SSR framework vs (B) Modular Vite + React SPA + Express TypeScript API | **Option B**: Interactive playgrounds rely heavily on 60fps client-side DOM/CSS/Motion state, while Auth, Discovery selection, Inventory pagination, and Admin require strict server-side validation and Postgres transactions. Serving API (`/api/*`) and SPA from one cohesive TypeScript project keeps boundaries crystal-clear and fast to test. |
| **Playground Engine** | (A) One generic CSS box vs (B) Bespoke code per concept vs (C) Schema-driven `ConceptRenderer` + 8 specialized interactive lab renderers | **Option C**: Balances scalability (supports 1,000–2,000 concepts via validated JSONB config) with visual authenticity (menus open/filter/multi-select, springs animate with real physics, glass blurs real layered backdrops, grids reflow columns live). |
| **Authentication** | (A) JWT in `localStorage` vs (B) Server-backed `httpOnly` signed session cookie + `crypto.scrypt` | **Option B**: Prevents XSS token theft, supports instant server-side revocation on logout/account deletion, persists cleanly across page refreshes, and works identically in local dev, Playwright E2E, and production HTTPS. |

## Environment & Global Skills Verified

- **Node / npm:** `v22.23.4` / `10.9.9`
- **Browser / E2E:** Chrome installed at `C:\Program Files\Google\Chrome\Application\chrome.exe`
- **Global Skills Consulted:**
  - `planning-with-files` (`task_plan.md`, `findings.md`, `progress.md`)
  - `impeccable` (`SKILL.md`, `reference/craft-floor.md`)
  - `ui-ux-pro-max` (`SKILL.md`, `scripts/search.py` for UX & focus state checks)
  - `design-taste-frontend` (`SKILL.md` for editorial hierarchy, hover precision, and anti-slop discipline)
