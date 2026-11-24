# CODEX POLISH & ARCHITECTURE FIX — RAY SHA (ray-sha.com)

## 1. ROUTE CONSOLIDATION & IMMEDIATE BUG FIXES (DO THIS FIRST)
1. **Eliminate the `/personal-index` vs `/off-track` duplicate:**
   - Make `/off-track` the single canonical light-mode (`#F6F5F0`) page for Everyday Life.
   - Set `/personal-index` to redirect cleanly to `/off-track` (do NOT maintain two identical 12-screen pages).
2. **Fix all text clipping, typos, and spacing bugs:**
   - Fix `Golden Chrysanthemuns` → `Golden Chrysanthemums` on the Chinese Paintings page.
   - Fix `Indey` → `Index` on the About page bottom links.
   - Fix `Wemadeuna language` → `We made up a language.` on Notes (check font loading/kerning and remove negative letter-spacing on body/card headings).
   - Fix all clipped/overlapping uppercase captions on `/off-track` (`GROUP GATHERS ONSTAGE AFTERWARD.`, `TOGETHER DURING THE SUMMER PROGRAM.`, `A BRIDGE ALONG THE WAY.`, `A RIDE AFTER DARK.`). Give every caption its own dedicated `margin-top: 8px` block below the image—never absolutely position captions where they can collide with adjacent images.
   - Fix broken word-wrapping in the `Events & activities` table (`wrap-up`, `X Factor`).

---

## 2. HOME (`/`), WORK (`/work`), AND PROJECT PAGES (`/work/[slug]`)

### Home (`/`) — Sharper Scale Contrast & Light/Dark Rhythm
- **Keep** the clean hero portrait, `SHANGHAI 31.23° N` HUD badge, 4-card `Things in motion` hover-swap grid, 4-row `Work & life` mouse-follower list, and 5-card fanned deck.
- **Upgrade the Typography Scale:** Increase section headers (`THINGS IN MOTION`, `WORK & LIFE`, `EVERYDAY FRAMES`) to bold mixed display (`Barlow Condensed` uppercase + `Instrument Serif` italic, `clamp(3rem, 7vw, 6.5rem)`, `line-height: 0.92`). Keep all headings 100% `--ink-primary`.
- **Enforce Light ↔ Dark Alternation:**
  - Hero: Light (`#F6F5F0`)
  - `Things in motion` (4-col `HoverSwapCard`) + `Work & life` (full-row `--accent` hover flood + `CursorFollowerCard`): Dark (`#0A0B0A`)
  - 5-Card Fanned Deck: Light (`#F6F5F0`)
  - Bounded `CursorPhotoTrail` (`Everyday frames`) + Curved-Top Footer: Dark (`#0A0B0A`)

### Work (`/work`) — Keep It Tight & Lando-Grade
- **Keep** the top `SELECTED WORK` header, `03 / 14 / 26` stat strip, and `Research & engineering` telemetry table (ensure full-row `--accent` `#74B49B` background flood with `#0A0B0A` inverted text on hover + `CursorFollowerCard`).
- **Tighten `Campus & community`:**
  - Replace the sprawling vertical stack with a clean **2-column architectural split** (`School TV & Portrait` + `ASB President` + `E# Environmental Club` + `Students for a Greener Future`).
  - **Collapse `Events & activities` and `Debate, economics & other work` by default** inside crisp `1px` hairline accordion rows that flood `--accent` on hover. When expanded, render a clean 2-column CSS grid (`grid-template-columns: 200px 1fr`, `gap: 12px 24px`) so event titles and descriptions never wrap awkwardly.
  - Trim the SEMT/Debate gallery preview from 12 tiny thumbnails to **4 curated highlights** (Defense speaking shot + team shot) with a clean lightbox for the rest.

### Project Pages (`/work/[slug]`) — Tighter Sequences
- **Kirigami Robot (`/work/kirigami`):** Keep the strong top spec bar (`PROJECT 01 | ITERATIONS 04 | MATERIAL | ROLE`) and sticky split-screen. Combine the Conrad Challenge & GENIUS Olympiad photos at the bottom into a crisp **2×2 hairline grid** (instead of 5 full-width stacked images) to cut vertical scroll in half.
- **Pesticide Field Research (`/work/pesticide-dispersion`):** Keep the 5-step sequence; ensure `STEP 02` and `STEP 05` numbering renders cleanly (fix any `82`/`85` font glyph misread by using tabular numerals `font-variant-numeric: tabular-nums` in `JetBrains Mono`).
- **Portable Sensor Array (`/work/sensor-array`):** Trim the repetitive CoreS3 hand close-ups down to **3 distinct, high-impact frames**:
  - `STEP 01`: Wide car-roof setup beside rice plots.
  - `STEP 02`: Clear enclosure & wiring detail.
  - `STEP 03`: Live CoreS3 telemetry screen (`PM2.5`, `VOC`, `CO2`, `GPS`).

---

## 3. OFF TRACK (`/off-track`), CHINESE PAINTINGS, NOTES & ABOUT

### Off Track (`/off-track`) — True Light-Mode Editorial Drift
- Use `--light-canvas` (`#F6F5F0`) exclusively.
- Add a giant `14vw` mixed-type `OFF TRACK` bleed header at the top.
- **Curate & Tightly Sequence** (cut vertical height by 40%):
  - Pair related shots side-by-side (`grid-cols-12`, asymmetric `7/5` or `6/6` pairs) instead of stacking single photos vertically:
    - *Rides:* Dusk river glare + Bridge view (2-up).
    - *Kitchen:* Raw pastries tray + Oven glow (2-up).
    - *Music:* Erhu at music stand + close-up (2-up).
    - *Onstage & Tennis:* Co-host onstage + Stage group photo (2-up); Daytime tennis court + Night rally (2-up).
    - *YYGS:* Yale dusk friends + Sterling library ceiling + Gallery (3-up asymmetric).

### Chinese Paintings (`/off-track/paintings`) — Museum Monograph Layout
- Switch this page to **Light Gallery (`#F6F5F0`)** so the rice paper (`xuan` paper) blends naturally instead of sitting in harsh black boxes.
- Display the wide landscape scroll (`Ancient Woods among Verdant Ridges`) full-width at the top, followed by clean **2-column museum plates** with generous whitespace (`gap: 48px`) and quiet `11px` mono captions underneath.

### Notes (`/notes`) — Strict 2-Column Notebook (No Oversized Selfies)
- Enforce a strict `2-column` hairline grid (`1px solid var(--border-hairline)`).
- **Fix the 4-friend selfie:** Constrain all inline photos inside `/notes` to `max-height: 280px; width: 100%; object-fit: cover; object-position: 50% 30%` so no photo ever breaks the 2-column rhythm.

### About (`/about`) — Eliminate the Empty Left Void
- Use a **50/50 sticky split-screen** where the **left column (`position: sticky; top: 96px`) stays pinned** while scrolling through the right-side photo stack—eliminating the empty black void completely.
- **Upgrade the 3 right-side portraits:**
  1. **Formal / Poised:** Onstage co-hosting photo (or auditorium camera shot).
  2. **Candid / Warm:** Looking into the glowing oven with family (swap out the wide-mouth Marvell selfie).
  3. **Outdoor:** Bike helmet portrait cropped tightly (`aspect-ratio: 4/3`, `object-position: 50% 20%`).

---

## 4. FINAL QA VERIFICATION GATE
Before finishing, verify and report:
- [ ] `/personal-index` cleanly redirects to `/off-track` (zero duplicate pages).
- [ ] Zero clipped/overlapping captions, zero typos (`Chrysanthemums`, `Index`, `We made up a language.`).
- [ ] `About` left column stays sticky with zero empty black void.
- [ ] `Notes` friend photo constrained (`max-height: 280px`) inside the 2-column hairline grid.
- [ ] `Work` accordions collapsed by default with clean 2-column wrapping when opened.
- [ ] Desktop (`1440px`) and Mobile (`390px`) verified with zero horizontal overflow