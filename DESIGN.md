# DESIGN.md — SpeakUI Creative Direction & Design System

## 1. Visual World & Brand Character
**Independent Digital Design Publication × Interactive Creative Studio.**
Curious, intelligent, experimental, precise, playful, and approachable. Zero generic SaaS dashboard chrome, zero speech-bubble/microphone clichés, zero rainbow gradients.

## 2. Restricted Color Identity
| Token | Name | Hex | Role |
|-------|------|-----|------|
| `--bg-canvas` | Warm White | `#F7F7F2` | Primary paper-bright architectural canvas |
| `--bg-surface` | Light Gray | `#E8E8E2` | Secondary editorial panels & recessed tracks |
| `--bg-elevated` | Crisp Surface | `#FFFFFF` | Active interactive stages & elevated sheets |
| `--ink-primary` | Near Black | `#101010` | Primary display/body typography & contrast blocks (17.8:1) |
| `--ink-secondary` | Dark Gray | `#333333` | Supporting prose & secondary labels (11.6:1) |
| `--ink-muted` | Neutral Slate Gray | `#595953` | Accessible metadata & captions (6.6:1 AA/AAA) |
| `--border-grid` | Medium Gray | `#A5A59D` | Alignment marks, structural hairlines, index ticks |
| `--signal-yellow` | Signal Yellow | `#F5E642` | Signature discovery marker, active nav indicator, focus accent, key numbers (always paired with `#101010` ink — 15.6:1) |

*(Optional Dark Studio mode in `/settings/preferences` inverts `--bg-canvas` to `#101010`, `--bg-surface` to `#1C1C1A`, `--bg-elevated` to `#333333`, `--ink-primary` to `#F7F7F2`, and preserves `#F5E642` Signal Yellow.)*

## 3. Wordmark & Geometric Symbol (`SpeakUIMark`)
- **Symbol:** Two offset architectural UI brackets/frames (`#101010` structural frame + displaced `#F5E642` Signal Yellow interactive token square) representing visual interface elements translating into crisp design vocabulary.
- **Wordmark:** `Speak` (`Space Grotesk` tight bold) + `UI` (offset bracketed tag with Signal Yellow corner marker). Works across desktop header, mobile bar, `/auth` opening sequence, SVG favicon, and loading states.

## 4. Typography
- **Display:** `Space Grotesk` (`600–700`, tracking `-0.03em`, asymmetric editorial breaks, oversized index numerals `01`, `02`).
- **Body:** `Inter` (`400–600`, `16px`, line-height `1.6`, `60ch–70ch` measure).
- **Technical Metadata & Vocabulary:** `IBM Plex Mono` (`400–600`, `11px–13px` uppercase tracking, `tabular-nums`).

## 5. Five-Family Motion Language (`src/lib/motion.ts`)
- **A. Drop:** Gravity acceleration followed by controlled settle (`y: -96 -> 0`, crisp deceleration, minimal rebound) for opening Signal Yellow marker and discovery numerals.
- **B. Shift:** Multi-layer coordinated horizontal/vertical rearrangement (`cubic-bezier(0.23, 1, 0.32, 1)` & critically damped springs) with counter-moving `0.35×` background alignment grid.
- **C. Reveal:** `clip-path: inset(...)` masked typography and specimen unveils.
- **D. Follow:** Spring-smoothed pointer-responsive alignment crosshairs, hero interactive tokens, and magnetic accents.
- **E. Settle:** Restrained `160ms–260ms` exponential ease-out (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`) and `:active` `scale(0.97)` press feedback.

## 6. Step 3 — Authentication Composition Exploration (3 Evaluated Directions)

| Direction | Composition & Choreography | Pros / Cons | Verdict |
|-----------|----------------------------|-------------|---------|
| **Option 1: Split Curtain Columns** | 50/50 vertical black-and-white split curtain that swaps left/right halves. | Bold contrast, but heavy black wall feels rigid and compresses mobile hierarchy. | Rejected |
| **Option 2: Floating Center Monolith** | Centered architectural sheet over an interactive cursor grid with tab switch. | Clean usability, but too close to conventional SaaS centered login cards; weak spatial shift. | Rejected |
| **Option 3: Asymmetric Studio Blueprint (Selected)** | Warm white `#F7F7F2` blueprint grid with alignment crosshairs; Signal Yellow UI-bracket block **Drops** from top, **Reveals** `SpeakUI` wordmark, and opens into an asymmetric two-region studio (`7fr` editorial vocabulary poster ↔ `5fr` architectural underlined form). Switching Sign-Up ↔ Sign-In **Shifts** form and typography across opposite sides while counter-shifting the background grid (`-28px` vs `+28px`) and arcing the Signal Yellow anchor marker to its new corner! | Memorable opening (<1.1s + Skip), genuine 4-layer parallax depth without 3D bloat, effortless vertical mobile stack. | **Selected** |

## 7. Destination Worlds
Each destination is its own world, so that with the navigation and logo hidden the pages still read as distinct places. `AppShell` sets `data-world` from the route, and `src/styles/index.css` re-points the colour tokens for that world. A nested `data-theme="light"` resets the tokens so live specimens always render in their true colours.

| Route | World | Ground | Signature | Motion family |
|-------|-------|--------|-----------|---------------|
| `/discover` | **The Translation** | Signal Yellow stage (both themes) | The user's plain description, then an arrow, then the interface term, the live specimen and a vocabulary meter with one bar per concept | Drop |
| `/explore` | **Night Gallery** | `#101010` in both themes | Plain-language search rehangs a wall of paper-matted specimen plates. Browsing never records progress | Follow |
| `/practice` | **The Prompt Book** | Paper with an ink margin for the speakers | They describe it, you answer “That’s called ___”: the term drops into the blank and a curtain opens on the live specimen. The round ends as a script, with the lines to look at again marked in words as well as yellow | Drop, Reveal |
| `/paths`, `/paths/:id` | **The Route Map** | Paper | Lines leaving one trunk, a square for every lesson (yellow learned, ink already knew, hollow ahead). One path is walked downwards, each stop saying why it comes next, with a live specimen only at the next one | Reveal |
| `/inventory` | **Personal Lexicon** | Paper | A dictionary of the words the user now speaks: A–Z letter sections, headwords, an A–Z thumb index, and specimen drawers with status correction | Reveal |
| `/calendar` | **Almanac** | Stone `#E8E8E2` | A page-a-day leaf that tears away on day change, beside a month grid whose day tiles stack like a skyline (yellow learned, ink already knew) | Shift |
| `/concept/*`, `/inventory/:slug` | **Drafting Table** | Paper with the `--blueprint-line` measurement grid | A title block (field, level, time, revision, plain intent) above the interactive bench, then notes, the AI prompt and key terms | Settle |
| `/` (landing) | **Words in the Air** | Paper, then a yellow and an ink panel rising in 3D | A scroll-driven WebGL ride (three.js + React Three Fiber) past 11 drawn interface objects that take their real concept names, then 48 tokens (one per concept) re-forming into the four families, the vocabulary meter and finally the SpeakUI mark | Follow (camera), Drop (today's card) |
| `/insights`, `/auth` | Unchanged by brief | — | Insights only gained count-up numbers and a typewriter intro | — |

### The code bench (`src/components/learn/CodeBench.tsx`)
Under every lesson: the recipe from `src/recipes/<slug>.html` in an ink editor beside a running preview. It stays shut until the lesson has named the idea, because the code would give the name away; "Go straight to the code" opens it for anyone in a hurry.
- The preview frame has `sandbox="allow-scripts"` and a policy that blocks the network. Never add `allow-same-origin`: the learner's own edits run in it.
- The editor is a plain labelled textarea. Tab leaves it. Edits are kept per lesson in this browser until Reset.
- A recipe is at most 120 lines of plain HTML, CSS and JavaScript that works pasted into any page (the preview and Copy wrap its script in a block, so two recipes never share a name); `recipeProblems` in `scripts/lesson-files.ts` holds the rules.

### Loading
Each lesson is its own file, fetched by `useLesson` for the page that teaches it, or by `LessonPlate` once the plate nears the screen. Pages other than the landing are fetched on demand. A file that cannot be fetched shows a reload notice (`ChunkBoundary`), never a blank page.

### Landing scene rules (`src/components/landing/`)
- Drawn, not rendered: `MeshBasicMaterial` in palette colours only, a stone side wall for thickness, 1px ink outlines; no lighting, so no gradients and exact brand colours (`flat` canvas, no tone mapping).
- Every label is a real concept title from `/api/explore`; without the catalogue the scene plays unlabelled. The HTML sections carry all content; the canvas and its labels are `aria-hidden`.
- Scroll drives the timeline from measured section positions, damped in the frame loop; the scroll itself is never hijacked.
- Reduced motion or no WebGL: a still hero frame (or none) and flat sections with the domain list, a 2D meter and the mark.
- Budgets: `dpr` capped at 1.5, one instanced mesh for the 48 tokens, shared geometry cache disposed on unmount, three.js loaded only on `/` as its own chunk.

### Moving between worlds (`src/components/layout/WorldTransition.tsx`)
Changing world shows the destination's title card (e.g. "Explore · The night gallery" on ink) from the new page's first paint; its tiles then flip away in 3D in a wave from where you clicked (about 0.9s). It never blocks input (`pointer-events: none`), runs on back/forward too, and is skipped under reduced motion. The Calendar leaf turns over its binding the same way.
