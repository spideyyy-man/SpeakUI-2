# Task Plan: SpeakUI — Design Discovery & Interactive Learning Platform

Use this file as the durable roadmap for the task. Create it before complex work and keep it current as phases change.

## Goal

Design, build, audit, and elevate **SpeakUI** (*"Learn to speak the language of UI."*), a full-stack PostgreSQL-backed interactive frontend design discovery platform with 48 rich concepts across 4 domains, a reusable specialized playground engine, transactional importance-weighted discovery, personal design memory (`Inventory`), visual activity journal (`Calendar`), editorial insights (`Insights`), settings, and admin content & playground studio.

## Next Step

Verify Playwright E2E screenshots visually, restart `npm run dev` daemon, commit v2 changes locally, and emit DeviceOS completion report.

## Current Phase

Phase 7

## Phases

### Phase 1–6: Baseline v1 Full-Stack Delivery (`416d2e6`)

- [x] PostgreSQL schema (`001_initial_schema.sql`), dual-mode PostgreSQL adapter (`pg.Pool` + `@electric-sql/pglite`), transactional Discovery Engine, 48 seeded interactive concepts, 8 specialized playground renderers, Vitest & Playwright suites.
- **Status:** complete

### Phase 7: 30-Mistake Live Audit Remediation & SpeakUI Creative Direction v2 Overhaul

- [x] Fix all 10 Backend / PostgreSQL / Admin mistakes (`C.1`–`C.10`: pagination query Zod 400 validation, `event_kind` calendar deduplication on status corrections, full Admin Concept Editing + live Playground Validation, clearing stale `discovery_state` pointers on unpublish/archive, session revocation & identical-password rejection on `change-password`, expired session/token pruning, transaction-scoped PGlite RLS `set_config`, bounded rate-limiter Map, escaped `ILIKE` wildcards, production randomized admin password).
- [x] Fix all 10 Interactive Playground & Accessibility mistakes (`B.1`–`B.10`: `resetEpoch` internal-state remount on Reset/variation switch, Dropdown outside-click dismissal, Modal keyboard `Tab` focus trap, Tooltip hover/blur/Escape dismissal, interactive ancestor breadcrumbs + dynamic sliding 3-page pagination window, `mega-menu-command` 2-column Mega Menu mode + alignment control, exact WCAG 2.1 gamma 2.4 relative luminance formula, WAI-ARIA roving `tabIndex` + `tabpanel` association, custom studio segmented controls/selects/switches, micro-interaction timer cleanup).
- [x] Fix all 10 Frontend / UX mistakes (`A.1`–`A.10`) and execute the complete **SpeakUI** Creative Direction, Navigation & Experience Design Brief:
  - Restricted palette (`#F7F7F2` Warm White default canvas, `#101010` Near Black, `#F5E642` Signal Yellow, `#E8E8E2` / `#A5A59D` / `#333333` neutrals + Dark Studio mode), custom SVG favicon, `SpeakUIWordmark` & `SpeakUILoader`.
  - Five-family motion language (`Drop`, `Shift`, `Reveal`, `Follow`, `Settle`) with `prefers-reduced-motion` & in-app Reduced Motion support.
  - Signature `AuthStudioPage` (`/auth`, `/login`, `/register`, `/forgot-password`) with fast skippable Signal Yellow Drop opening and coordinated multi-layer Sign-Up ↔ Sign-In spatial shift + Password visibility toggle on both modes.
  - Editorial desktop navigation with traveling Signal Yellow active marker + compact fixed mobile bottom navigation bar (`Discover`, `Inventory`, `Calendar`, `Insights`).
  - Asymmetric publication layouts across Landing (`/`), Discovery (`/discover`), Concept Design Journal (`/concept/:slug`), Inventory (`/inventory`), Calendar (`/calendar`), Insights (`/insights`), Settings (`/settings`, `/settings/profile`, `/settings/preferences` without unsaved theme leaks), and Admin Studio (`/admin`).
- **Status:** complete
