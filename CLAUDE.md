# CLAUDE.md — SpeakUI

## Project Purpose
**SpeakUI** (*"Learn to speak the language of UI."*) is a production-grade design discovery and interactive learning platform teaching frontend UI components, motion, visual effects, and layout principles one short interactive discovery at a time.

## Commands
- `npm run dev` — Run Express API (`:3001`) + Vite React dev server (`:5173`)
- `npm run build` — Run `tsc --noEmit` + Vite production build (`dist/`)
- `npm run db:seed` — Run PostgreSQL migrations (`001_initial_schema.sql`) and seed the 4 domains and every published concept
- `npm run lesson` — Add a lesson (see below); with no arguments it prints what is waiting for someone
- `npm test` — Run Vitest unit & PostgreSQL integration suite
- `npm run test:e2e` — Run Playwright E2E, responsive breakpoint, accessibility & screenshot suite

## Adding a Lesson
Always start with `npm run lesson -- new <slug> "<Title>" <domain>` (`ideas` suggests what is missing). Read only the brief it writes to `.lessons/<slug>/brief.md`, fill the TODOs in the two files it names, then run `check` (it takes several slugs, so a batch shares one type check and build) and fix what it prints. Registration, seeding, tests and screenshots are automatic, so don't survey the project or edit other files. Look at both pictures before `publish`.

## Architectural Invariants
1. **Date-Independent Discovery:** Concepts are ranked by priority bucket (`importance_score`) and stored in `discovery_state` per user so refreshes never replace an unacknowledged concept. Unpublishing or archiving a concept clears stale `discovery_state.current_concept_id` pointers. Never introduce daily streak pressure or missed-day penalties.
2. **Atomic & Idempotent Progress:** Always update `user_concept_progress`, append `activity_history` (`event_kind = 'discovery'`), and advance `discovery_state` inside a single PostgreSQL transaction (`server/services/discoveryEngine.ts`). Status corrections in Inventory append `event_kind = 'status_correction'` so historical timelines remain auditable without double-counting daily discovery totals.
3. **Reusable Specialized Playgrounds:** Variations belong inside their parent concept. Validate all playground definitions with `PlaygroundConfigurationInputSchema` (`shared/types.ts`)—never store or execute raw JS strings from the database.
4. **SpeakUI Editorial Design System:** Preserve the restricted SpeakUI palette (`#F7F7F2` Warm White default canvas, `#101010` Near Black structure/ink, `#F5E642` Signal Yellow discovery marker, `#E8E8E2` / `#A5A59D` / `#333333` neutrals, plus optional Near-Black Studio dark mode), typography (`Space Grotesk`, `Inter`, `IBM Plex Mono`), five-family motion language (`Drop`, `Shift`, `Reveal`, `Follow`, `Settle`), WCAG 2.2 AA contrast, and reduced-motion support.
