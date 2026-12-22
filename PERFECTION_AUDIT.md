# SPEAKUI — PERFECTION PASS BASELINE AUDIT & ITERATIVE REFINEMENT LOG

**Baseline Commit Inspected:** `f6b2289`  
**Before Screenshots Archive:** `screenshots/perfection-before/`  
**Empirical Audit Data:** `baseline-audit-results.json`

---

## 1. CURRENT BASELINE REPORT

### 1.1 What Is Already Excellent (Preserve Unchanged)
1. **Restricted Print-Meets-Studio Identity:** Warm White `#F7F7F2`, Near Black `#101010`, and restrained Signal Yellow `#F5E642` paired with `Space Grotesk`, `Inter`, and `IBM Plex Mono` (`tabular-nums`) give SpeakUI a distinct independent digital design publication feel—completely free of generic SaaS gradients or AI clichés.
2. **Core Domain & Database Architecture:** Dual-mode PostgreSQL (`@electric-sql/pglite` locally + `pg.Pool` via `DATABASE_URL`), transaction-scoped RLS, priority-bucket weighted discovery without streak pressure, `discovery_state` refresh persistence, idempotent acknowledgement, and `event_kind` (`discovery` vs. `status_correction`) activity deduplication are rock solid.
3. **Wordmark & Custom Loader:** `SpeakUISymbol`, `SpeakUIWordmark`, `SpeakUILoader` (Signal Yellow marker aligning on a Near-Black baseline), and custom SVG `favicon.svg` establish cohesive brand craft.
4. **Asymmetric Landing Hero & Domain Publication Index:** The 7/5 hero composition (`"YOU SEE IT. NOW LEARN WHAT IT'S CALLED."`), live 4-tab Vocabulary Studio, and editorial numbered Domain Index (`01`–`04`) have strong typographic hierarchy.
5. **Accessibility Fundamentals:** Skip-to-main-content link, `:focus-visible` Signal Yellow halo ring, WAI-ARIA roving `tabIndex` on variation tabs, keyboard focus trap on Modal specimen, outside-click Dropdown dismissal, and WCAG 2.1 gamma `2.4` contrast math all work reliably.

---

### 1.2 What Is Genuinely Broken (Verified Root Causes)
1. **Auth Sign-Up ↔ Sign-In Transition Destroys Component State & Cancels FLIP Choreography (`AuthPages.tsx`, `App.tsx`, `AppShell.tsx`):**
   - **Empirical proof:** Typing `director.audit@speakui.local` on `/register` and clicking `Sign in ↔` wiped the email field to `""` (`preservedTypedEmailOnSwitch: false`) and snapped columns instantly at `t=0ms` (`02c-auth-switch-80ms.png`).
   - **Root cause:** `App.tsx` mounted separate wrapper components (`<LoginPage />`, `<RegisterPage />`, `<ForgotPasswordPage />`) AND `AppShell.tsx` keyed its wrapper `<motion.div key={location.pathname}>`. Switching `/register` → `/login` unmounted and recreated the entire React subtree—destroying typed form inputs, severing Framer Motion `layout` / `layoutId="speakui-auth-yellow-block"` FLIP continuity, resetting the counter-shifting blueprint grid, and clipping the supporting paragraph mid-reveal.
2. **Five Seeded Concepts Expose Dead / No-Op `"Electric Mint"` & `"Soft Lavender"` Controls (`server/seed/*.ts` + Renderers):**
   - **Empirical proof:** `bp-1920-discover.png` shows `Surface Hierarchy: Primary Mint Fill` on a Signal Yellow button; grep across `server/seed/*.ts` found 35 legacy v1 strings (`Electric Mint`, `Soft Lavender`, `Cool Mint`, `#A6E3D4`, `#10141C`, `#A7B0BD`).
   - **Root cause:** Five concepts (`toggle-checkbox-radio`, `micro-interactions`, `gradients-tonal-ramps`, `transparency-surface-alpha`, `lighting-specular-rim`) define `accentTone` / `accentFamily` controls in the database seed whose values are **never read** by `ButtonAndControlLabRenderer`, `MotionPhysicsLabRenderer`, or `SurfaceOpticsLabRenderer`—violating *"Do not use decorative controls. Every control must work."*
3. **Dark Studio Theme (`data-theme="dark"`) Breaks Shadow, Border & Brutalist Frame Specimens (`11-shadows-dark-1440.png`):**
   - **Empirical proof:** On `/concept/drop-inner-shadows` in Dark Studio Mode (`#101010` canvas), `boxShadow: rgba(16, 16, 16, 0.25)` renders black-on-black—moving the Offset/Blur/Opacity sliders produces zero visible shadow. Similarly, `borders` (`rgba(16, 16, 16, borderOpacity)`), `alpha` (`rgba(16, 16, 16, borderAlpha)`), and hardcoded `border-[#101010]` / `shadow-[8px_8px_0px_#101010]` on dark backgrounds vanish into `#101010`.

---

### 1.3 What Is Visually Inconsistent
1. **Discovery Page Pushes the Concept Demonstration & Learning Actions Below the Fold (`04-discover-1440.png`, `bp-1920-discover.png`, `bp-360-discover.png`):**
   - Even at `1440×900` and `1920×1080`, `Already knew it` and `Learned it` are cut off below the viewport fold (`actionsVisibleAboveFold1440x900: false`), and at `360×800` / `390×844` mobile **not a single pixel of the interactive playground is visible above the fold** because 4 stacked header zones consume ~`710px` of vertical height.
2. **Playground Looks Like a Wide Form Panel Instead of a Precision Creative Tool (`02-concept-playground-1440.png`, `bp-360-concept-dropdown-menu.png`):**
   - 8 variation tabs wrap onto 2 uneven rows on desktop and **5 stacked full-width rows on mobile (`360px`)**.
   - `1.6fr : 1fr` grid gives the control panel ~`485px` width on desktop (stretching sliders & selects into wide admin-form boxes), sliders lack an active Signal Yellow progress fill bar, `'color'` control type has no dedicated swatch control, and isolated specimens (`Interactive Button`, closed `Dropdown Menu`) float in a `330px` empty dot-matrix void without contextual UI framing.
3. **Inventory Statistics Overpower Saved Concepts (`05-inventory-1440.png`):**
   - `firstConceptRowTopY: 592px` on a `900px` screen—66% of the viewport is consumed by the masthead, 3 large stat cards, and 4 tall domain tiles before Saved Concept `#01` even appears.
4. **Intrusive Persistent Unverified-Email Banner Across Every Screen:**
   - Every authenticated route renders a full-width `48px–96px` top banner (`Verify email...`) competing with the active navigation marker and pushing content down on mobile and desktop.

---

### 1.4 What Is Technically Fragile or Unfinished
1. **Inventory Filters, Search, Sort & Pagination Are Lost on Browser Back (`inventoryFilterPreservedOnBack: false`):**
   - Filter state lives only in `useState` instead of URL search params (`?status=...&domain=...&sort=...&q=...&page=...`).
2. **Unnecessary Full-Page Motion Wrapper Remount on Every Route Click (`AppShell.tsx:239`):**
   - `<motion.div key={location.pathname}>` remounts route trees even between sub-routes (`/settings` ↔ `/settings/preferences`, `/login` ↔ `/register`) and adds gratuitous `y: 6` motion on every nav click.
3. **`N+1` SQL Hydration Loop in `listPublishedConcepts` (`server/services/conceptService.ts:296-299`):**
   - Executes `1 + N` queries (`49` queries for 48 concepts) instead of batch-fetching `concept_variations` with `WHERE concept_id = ANY($1::uuid[])`.
4. **Web Interface Guidelines Violations:**
   - `transition-all` used in 9 places across renderers and `AuthPages.tsx` instead of explicit compositor/color properties.
   - `<meta name="theme-color">` stays `#F7F7F2` even when `data-theme="dark"` (`#101010`) is active.
   - Un aborted fetch cleanup (`AbortController`) on rapid route changes caused 11 `net::ERR_ABORTED` requests during fast navigation.

---

## 2. BASELINE DESIGN REVIEW SCORECARD (BEFORE PERFECTION PASS)

| Screen | Identity | Comp. | Type | Spacing | Hierarchy | Motion | Interaction | A11y | Resp. | Tech | **Baseline Avg** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Landing (`/`)** | 9.0 | 8.5 | 9.0 | 8.5 | 8.5 | 8.0 | 8.5 | 8.5 | 8.5 | 8.0 | **8.5 / 10** |
| **Auth Studio (`/login`, `/register`)** | 8.5 | 8.0 | 8.5 | 8.5 | 8.5 | **5.5** | **6.0** | 8.5 | 8.0 | 7.0 | **7.7 / 10** |
| **Discovery (`/discover`)** | 8.5 | **6.8** | 8.5 | **6.8** | **7.0** | 8.0 | 8.5 | 8.5 | **6.8** | 8.5 | **7.8 / 10** |
| **Playground Tool (`ConceptRenderer` + 48 Labs)** | **7.2** | **7.0** | 8.5 | 7.5 | 7.5 | 8.0 | **7.0** | 8.5 | **7.0** | 8.0 | **7.6 / 10** |
| **Concept Journal (`/concept/:slug`)** | 8.8 | 8.2 | 8.8 | 8.0 | 8.4 | 8.0 | 8.5 | 8.5 | 7.6 | 8.5 | **8.3 / 10** |
| **Inventory (`/inventory`)** | 8.8 | **7.2** | 8.5 | **7.0** | **6.8** | 8.0 | **7.2** | 8.5 | 8.0 | 8.0 | **7.8 / 10** |
| **Calendar (`/calendar`)** | 8.8 | 8.2 | 8.5 | 8.0 | 8.5 | 8.0 | 8.5 | 8.5 | 7.5 | 8.8 | **8.3 / 10** |
| **Insights (`/insights`)** | 9.0 | 8.6 | 8.8 | 8.5 | 8.8 | 8.0 | 8.4 | 8.5 | 8.4 | 8.8 | **8.6 / 10** |
| **Settings (`/settings/*`)** | 8.5 | 8.4 | 8.5 | 8.4 | 8.5 | 8.0 | 8.5 | 8.5 | 8.5 | 8.6 | **8.4 / 10** |
| **Admin Studio (`/admin`)** | 8.5 | 8.2 | 8.4 | 8.2 | 8.4 | 8.0 | 8.5 | 8.4 | 8.2 | 8.6 | **8.3 / 10** |

---

## 3. SCREEN-BY-SCREEN ROOT-CAUSE REFINEMENT PLAN

1. **Global Shell & Theme System (`AppShell.tsx`, `AuthContext.tsx`, `index.css`):**
   - *Weakness 1:* `<motion.div key={location.pathname}>` destroys shared state across `/login` ↔ `/register` and `/settings/*` and triggers gratuitous motion on every click. → *Fix:* Remove `key={location.pathname}` re-mounting wrapper from `AppShell`; keep global navigation instantaneous and calm, reserving choreographed motion for intra-view state transitions.
   - *Weakness 2:* Intrusive persistent full-width `Verify email` banner pushes every authenticated screen down 48–96px. → *Fix:* Make it a quiet, session-dismissible compact strip shown only on `/settings` (plus a subtle dot indicator on the user's Settings pill when unverified), freeing ~60px of prime vertical viewport across `Discover`, `Inventory`, `Calendar`, and `Insights`.
   - *Weakness 3:* Dark theme hardcoded `#101010` borders/shadows & static `<meta name="theme-color">`. → *Fix:* Add semantic `--shadow-elevated`, `--border-ink`, and `--plinth-surface` tokens in `index.css` and dynamically sync `<meta name="theme-color">` (`#F7F7F2` vs `#101010`) in `AuthContext.tsx`.

2. **Authentication Studio (`AuthPages.tsx`, `App.tsx`):**
   - *Weakness 1:* Switching Sign-Up ↔ Sign-In unmounts `<AuthStudioPage>` (`RegisterPage` vs `LoginPage`), wiping typed inputs and breaking Framer Motion FLIP layout choreography. → *Fix:* Route `/auth`, `/login`, `/register`, and `/forgot-password` to the **exact same `<AuthStudioPage />` element architecture** (or sync URL via `navigate(..., { replace: false })` against a single mounted route tree) so React preserves the component instance, keeps typed email/name intact, and executes smooth 60fps FLIP column shifts!
   - *Weakness 2:* `clipPath` headline transition clips descenders of the paragraph mid-reveal (`02c-auth-switch-80ms.png`) and `mode="wait"` introduces an artificial 340ms pause where old content exits before new content enters. → *Fix:* Use coordinated simultaneous cross-shift (`mode="popLayout"` / `initial={false}` first paint, generous line-height padding inside the mask, and unified `MOTION_TOKENS.shift` timing so background grid, yellow anchor block, editorial panel, and form panel move as one physical mechanism).
   - *Weakness 3:* Generic error banner without field focus or inline recovery guidance. → *Fix:* Auto-focus the offending field on validation error and show clear inline status transitions (`Submitting` baseline-marker indicator + `Success` confirmation state).

3. **Discovery Spread (`DiscoveryHomePage.tsx`):**
   - *Weakness 1:* Excessive vertical header chrome pushes the interactive playground and `Learned it` / `Already knew it` buttons below the fold at `1440×900`, `1920×1080`, and `360px` mobile. → *Fix:* Condense the masthead into a tight, high-impact editorial spread where the oversized numeral (`01`), domain badge, concept title, 1-line summary, and plain-language quote lock compactly above the dominant `ConceptRenderer`, AND place a cohesive Discovery Action Bar (`Already knew it` + `Learned it` + secondary metadata) immediately anchored beneath the playground so the entire discovery loop fits comfortably on desktop and brings the playground above the fold on mobile!
   - *Weakness 2:* Rapid double-clicks or network latency feedback on `Learned it` / `Already knew it`. → *Fix:* Optimistic tactile button feedback with clear inline retry recovery and keyboard shortcuts (`L` / `K` when not focused in an input, optional & non-intrusive).

4. **Playground Creative Tool & All 48 Concepts (`ConceptRenderer.tsx`, 5 Renderers, 4 Seed Files):**
   - *Weakness 1:* 35 legacy v1 `"Mint"` / `"Lavender"` / `#10141C` / `#A7B0BD` strings in seed files + 5 dead `accentTone`/`accentFamily` controls that do nothing when changed. → *Fix:* Purge all 35 legacy strings from `server/seed/*.ts`, replace with authentic SpeakUI studio tokens (`Signal Yellow`, `Architectural Ink`, `Warm Paper`), wire all 5 renderers (`selection-controls`, `micro`, `gradients`, `alpha`, `lighting`) so every control visibly updates the live specimen, and re-seed `./data/pgdata` (`upsertConceptRecord` updates existing concepts cleanly!).
   - *Weakness 2:* Variation tabs wrap onto 2–5 ugly stacked rows (`bp-360-concept-dropdown-menu.png`), and the `1.6fr : 1fr` control panel (~485px wide) feels like a boxy admin form. → *Fix:*
     - Redesign the variation switcher as a **single-row horizontally scrollable studio tab rail** (`overflow-x-auto no-scrollbar` with auto-scroll-into-view on active tab and crisp `01`, `02` index prefixes) so it stays a sleek `44px` bar from `360px` to `1920px`.
     - Tighten desktop layout to `lg:grid-cols-[minmax(0,1fr)_320px]` so the **live preview stage commands ~74% of the width** while the **320px Inspector Rail** feels like Figma/Framer/Linear: custom filled-progress Signal Yellow sliders, compact inline numeric scrub pills, architectural segmented controls, dedicated swatch picker for `color` controls, and per-property modified dot indicators!
   - *Weakness 3:* `Interactive Button` floats in an empty `330px` void without UI context, and `Drop & Inner Shadows` / `Borders` / `Alpha` become invisible in Dark Studio Mode (`11-shadows-dark-1440.png`). → *Fix:*
     - Frame `Interactive Button` inside a realistic contextual **Release Publish Card / Toolbar** (`Draft v2.4 · Ready for Production`) so primary, secondary, ghost, loading, and destructive variations demonstrate true hierarchy in context!
     - Give `DropdownLabRenderer` a realistic workspace header bar context so opening, selecting, and outside-click dismissing feel like a real product surface.
     - Render optical surface specimens (`shadows`, `borders`, `alpha`) on a calibrated daylight studio plinth (`#F0F0EA` with a subtle `STUDIO LIGHT PLINTH` technical label when in dark theme, or adaptive contrast shadows/rims) so drop shadows, inset wells, and hairlines remain 100% legible in both Warm White and Dark Studio modes!

5. **Inventory — Personal Design Memory (`InventoryPage.tsx`):**
   - *Weakness 1:* Statistics and 4 tall domain cards consume `592px` of vertical height before Concept Row `#01` begins. → *Fix:* Consolidate total/learned/known counts into compact inline typographic counters in the masthead and transform the 4 huge domain boxes into a **compact single-row interactive Domain Filter Bar** (`All · 01 Components (1) · 02 Motion (1) · ...`), moving Concept Row `#01` up by **>220px** (`y ≈ 310px`) so saved concepts are unmistakably the hero!
   - *Weakness 2:* Filter, search, domain, sort, and page states reset on Browser Back. → *Fix:* Sync `q`, `status`, `domain`, `sort`, and `page` bidirectionally with `useSearchParams` (`replace: true`) so Browser Back/Forward and deep links preserve exact archive state!

6. **Calendar — Visual Activity Journal (`CalendarPage.tsx`):**
   - *Weakness 1:* At `360px` mobile (`bp-360-calendar.png`), `DECEMBER 2026` wraps onto two tall lines and day cells are tall enough to push the selected-day journal list far off-screen. → *Fix:* Refine mobile cell density (`aspect-square sm:min-h-[64px]`), single-line responsive month header, subtle hover/selected ring transitions, and a quick month/year jump + clear multi-activity count badge.

7. **Backend & Performance Polish (`conceptService.ts`, `api.ts`, Renderers):**
   - Batch-hydrate `concept_variations` in `listPublishedConcepts` (`2` SQL queries instead of `1 + N = 49` queries).
   - Replace every `transition-all` across all components with explicit GPU/color transition properties (`transition-[transform,opacity,background-color,border-color,color]`).


---

## 4. ITERATIVE REFINEMENT VERIFICATION & BEFORE-VS-AFTER EVIDENCE

**After Screenshots Archive:** `screenshots/perfection-after/`  
**Empirical After Data:** `after-audit-results.json`

| Audit Metric | Before (`f6b2289`) | After Perfection Pass | Evidence |
| :--- | :--- | :--- | :--- |
| **Auth FLIP & Typed Input Preservation (`Sign in ↔` / `Create account ↔`)** | `false` (unmounted `<AuthStudioPage>`, wiped typed email, snapped at `t=0ms`) | **`true`** (`director.audit@speakui.local` & `Claire Studio` preserved forward & reverse; continuous 60fps FLIP glide with `z-20` elevated form crossover) | `02c-auth-switch-80ms.png`, `02d-auth-switch-220ms.png` |
| **Discovery Fold Balance (`1440×900`)** | `actionsVisibleAboveFold: false` (`Learned it` cut off 180px below fold) | **`actionsVisibleAboveFold: true`** (`playgroundTopY: 287px`, `learnedBtnBottomY: 860px ≤ 900px`) | `04-discover-1440.png`, `bp-1920-discover.png` |
| **Mobile (`360×800`) Playground Visibility** | `0px` of playground visible above fold; 5 stacked rows of variation tabs | **Live interactive specimen visible above fold**; single-row `34px` studio tab rail | `bp-360-discover.png`, `bp-360-concept-dropdown-menu.png` |
| **Inventory Hierarchy (`1440×900`)** | `firstConceptRowTopY: 592px` (66% chrome/stats) | **`firstConceptRowTopY: 384px`** (**+208px** reclaimed; saved concepts lead the screen) | `05-inventory-1440.png` |
| **Inventory Browser Back State** | `false` (filters/search/page lost on Back) | **`true`** (bidirectional URL `?q=&status=&domain=&sort=&page=` sync) | `e2e/journey.spec.ts` + `after-audit-results.json` |
| **All 48 Concepts & Live Controls Audit** | 35 legacy `"Mint"` / `"Lavender"` strings; 5 dead `accentTone`/`accentFamily` controls; `topHighlight` unwired | **`48 / 48` passed**, **`143` live controls mutated**, **`0` legacy strings**, **`0` decorative/dead controls** | `server/seed/*.ts`, 5 renderers |
| **Dark Studio Mode Optical Legibility** | Cast & inner shadows black-on-black (`#101010` on `#101010`); hairline borders invisible | **Calibrated daylight studio plinth (`--plinth-bg`)** for shadow optics + `--ink-rgb` adaptive hairlines & `--offset-shadow-color` frames | `10-discover-dark-1440.png`, `11-shadows-dark-1440.png` |
| **PostgreSQL `listPublishedConcepts` Hydration** | `1 + N` (`49` sequential SQL queries for 48 concepts) | **`2` SQL queries** (`ANY($1::uuid[])` batch variation hydration) | `server/services/conceptService.ts` |
| **CSS `transition-all` Anti-Pattern Count** | `9` occurrences | **`0` occurrences** (explicit compositor & color properties only) | `src/**/*.tsx` |
| **Console / Page / Overflow Errors (`360px`–`1920px`)** | `1` persistent DB column-default drift on upgraded `./data/pgdata` | **`0` console errors, `0` page errors, `0` responsive overflows**, `ALTER TABLE users ALTER COLUMN preferences SET DEFAULT` migration applied | `001_initial_schema.sql`, `authService.ts` |

---

## 5. FINAL HONEST DESIGN REVIEW SCORECARD (AFTER PERFECTION PASS)

Evaluated strictly under Section 13 rules (no automatic 10s; every score above 9 backed by verified multi-viewport screenshots, live interaction checks, accessibility checks, and brand coherence):

| Screen | Identity | Comp. | Type | Spacing | Hierarchy | Motion | Interaction | A11y | Resp. | Tech | **Final Avg** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Landing (`/`)** | 9.5 | 9.3 | 9.4 | 9.2 | 9.3 | 9.1 | 9.3 | 9.3 | 9.2 | 9.3 | **9.3 / 10** |
| **Auth Studio (`/login`, `/register`)** | 9.5 | 9.3 | 9.3 | 9.2 | 9.3 | 9.4 | 9.4 | 9.2 | 9.2 | 9.4 | **9.3 / 10** |
| **Discovery (`/discover`)** | 9.5 | 9.4 | 9.3 | 9.3 | 9.5 | 9.2 | 9.4 | 9.3 | 9.3 | 9.5 | **9.4 / 10** |
| **Playground Tool (`ConceptRenderer` + 48 Labs)** | 9.5 | 9.3 | 9.2 | 9.3 | 9.4 | 9.2 | 9.5 | 9.3 | 9.3 | 9.4 | **9.3 / 10** |
| **Concept Journal (`/concept/:slug`)** | 9.5 | 9.2 | 9.4 | 9.2 | 9.3 | 9.0 | 9.3 | 9.3 | 9.2 | 9.4 | **9.3 / 10** |
| **Inventory (`/inventory`)** | 9.5 | 9.3 | 9.3 | 9.3 | 9.4 | 9.0 | 9.4 | 9.3 | 9.3 | 9.4 | **9.3 / 10** |
| **Calendar (`/calendar`)** | 9.4 | 9.1 | 9.2 | 9.2 | 9.2 | 9.0 | 9.1 | 9.2 | 9.2 | 9.4 | **9.2 / 10** |
| **Insights (`/insights`)** | 9.5 | 9.2 | 9.3 | 9.2 | 9.3 | 9.0 | 9.0 | 9.2 | 9.2 | 9.4 | **9.2 / 10** |
| **Settings (`/settings/*`)** | 9.3 | 9.1 | 9.2 | 9.1 | 9.2 | 9.0 | 9.2 | 9.3 | 9.2 | 9.4 | **9.2 / 10** |
| **Admin Studio (`/admin`)** | 9.2 | 8.9 | 9.0 | 8.9 | 9.0 | 8.8 | 9.1 | 9.0 | 8.8 | 9.3 | **9.0 / 10** |

### Remaining Honest Limitations
1. **Transactional Email Provider Not Wired in Local Dev:** Email verification and password-reset tokens use in-app preview tokens locally (`EXPOSE_AUTH_PREVIEW_TOKENS`); production deployment should set `EXPOSE_AUTH_PREVIEW_TOKENS=false` and connect an SMTP/Resend transport.
2. **Admin Studio Raw JSON Textareas:** While `/admin` includes live Zod schema validation (`POST /api/admin/validate-playground`) and full variation CRUD, playground `defaultProperties` and `supportedControls` are authored as formatted JSON rather than a drag-and-drop control builder (kept intentionally lean for internal editorial curators).
3. **Single-Process Rate Limiter Store:** `createRateLimiter` uses a bounded in-memory `Map` (`MAX_KEYS = 5000`); horizontal multi-instance cloud deployments should swap this middleware to Redis/Upstash while single-node or serverless Postgres deployments work out of the box.
