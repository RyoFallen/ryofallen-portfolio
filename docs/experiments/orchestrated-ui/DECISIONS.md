# Orchestrated UI Improvement Plan — `DECISIONS.md`

**Branch:** `experiment/orchestrated-ui`
**Audit Baseline:** Production captures in `docs/experiments/orchestrated-ui/before/` (`vessel-desktop.png`, `ryofallen-desktop.png`, `vessel-mobile.png`, `ryofallen-mobile.png`, `vessel-mobile-full.png`, `ryofallen-mobile-full.png`), `docs/spec.md`, `AGENTS.md`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/pages/index.astro`, `src/pages/projects/[id].astro`, and all components in `src/components/*.astro`.

---

## Hard Constraints Preserved Across All Units

- **Zero copy/content changes:** `src/data/site.ts`, `src/content/projects/*.md`, and all existing UI strings remain untouched and identical across both themes.
- **Plain CSS + vanilla scripts only:** All styling stays in `src/styles/global.css` (no per-component `<style>` fragmentation, no Tailwind/UI framework). No glow (`drop-shadow` / neon `box-shadow`), no glassmorphism (`backdrop-filter`), no official JJK art.
- **Single-screen desktop invariant:** On `>=1024px` wide and `>=600px` tall, `.app` stays locked to `100dvh` with zero page scroll (`scrollHeight === innerHeight`, `scrollWidth === innerWidth`); only internal panels scroll.
- **Dual-theme parity & motion safety:** Every visual change is specified for both `[data-mode="vessel"]` (light) and `[data-mode="ryofallen"]` (dark), respects `prefers-reduced-motion: reduce`, and preserves/improves keyboard navigation (`↑↓` project selection, visible focus rings, theme toggle + `sukuna` shortcut).

---

## 1. Ranked Audit Findings

Ranked by user impact across visual hierarchy, spacing & alignment, typography, consistency, mobile layout, micro-interactions, and accessibility (WCAG contrast verified mathematically against computed theme tokens):

1. **[P0 · Mobile Layout] Projects split pane breaks mobile reading (`<= 760px`), splitting `"SmartRoute"` mid-word (`"SmartRou / te"`) and creating a ~1800px panel with a giant empty left void.**
   `.projects .work` keeps `grid-template-columns: minmax(200px, 38%) 1fr` at 390px width, leaving only ~128px of text width inside `.detail`. Additionally, `.panel-body { flex: 1 }` (`flex-basis: 0%`) overrides `.projects .panel-body { height: 70vh }` inside auto-height mobile flex panels, causing the panel to stretch to the narrow column's full height while leaving empty space beneath the 8 list rows.
2. **[P0 · Mobile Alignment] Mobile SysBar theme toggle floats in the middle-left beside `SYS://BURAK` instead of anchoring to the right edge.**
   `margin-left: auto` lives on `.sys-meter`, which has `.hide-sm` (`display: none` at `<= 760px`). Once telemetry hides on mobile, nothing separates `.sys-id` from `.mode-toggle`.
3. **[P0 · Desktop Hierarchy & Conversion] Flagship project CTAs (`Case study →`, `Repo ↗`), tags, and project `08 Neon Chain` clip abruptly below the fold at 1440×900 with zero scroll affordance.**
   The 4-row vertical `.metrics` table eats ~195px vertically, `Skills` below eats ~220px (shrinking `Projects`), `.list` rows are vertically tall (slicing `"Neon Chain"` across its baseline), and `.detail .links` scrolls completely out of view on `SmartRoute`.
4. **[P1 · Visual Hierarchy] Stacked solid-crimson slabs in Projects (`[Projects]` tab + solid-red `[01 SmartRoute]` row) clash visually and pull attention away from the detail pane.**
   Both `.tab[aria-selected="true"]` and `.item[aria-selected="true"]` use full solid `var(--accent)` fill + heavy `--shadow-2` separated by ~10px, competing with the crimson headline, metrics, and theme toggle.
5. **[P1 · Typography & Visual Defect] Identity vertical kanji (`領域展開`) wraps into two columns directly behind `"ROUTES."` and the bio paragraph.**
   `.identity .vkanji` lacks `white-space: nowrap`, uses oversized `clamp(3rem, 9vh, 5.5rem)` vertically centered at `top: 50%`, and sits at `opacity: .22` in `ryofallen` — visibly wrapping `開` onto a second column across foreground text on desktop and into a 2×2 block behind text on mobile.
6. **[P1 · Visual & Rendering Bug] Portrait (`Profile.img`) shows a severed crosshair reticle floating in mid-air on both desktop and mobile, large empty top void on desktop, and fails to paint in `ryofallen-mobile-full.png`.**
   The SVG reticle `<line>` elements stop at `0..200` / `0..240` inside `preserveAspectRatio="xMidYMax meet"`, terminating short of container edges whenever the viewport aspect ratio differs from 5:6. Astro `<Image>` defaults to `decoding="async"`, causing offscreen full-page captures to render an empty frame.
7. **[P1 · Accessibility & Keyboard Nav] Project list breaks roving-tabindex focus, tabs miss ARIA panel wiring, dark-mode focus rings fail contrast (3.18:1), and dark-mode muted text on hover tint fails WCAG AA (4.33:1).**
   Both `.list` (`tabindex="0"`) and every `<button class="item">` are tabbable (9 Tab stops to reach `"Case study →"`), `↑↓` selection decouples from keyboard focus, tabs lack `aria-controls`/`role="tabpanel"`/`ArrowLeft`/`ArrowRight`, `:focus-visible` uses `#C62828` (3.18:1 on `#1B1617`), and `ryofallen` `--muted` `#8F877D` drops to 4.33:1 on `--tint`.
8. **[P2 · Alignment & Consistency] Top-row panel header hairlines misalign vertically by 6px across the 3 columns, `EXP. 2027` wraps in Experience, SysBar clock jitters without `tabular-nums`, and telemetry groups lack dividers.**
   `.panel-head` has no uniform `min-height` (the pill tabs push the center header ~6px taller than left/right panels); `.arc` allocates only `70px` to `EXP. 2027`; `[data-clock]` lacks `font-variant-numeric: tabular-nums`; `.dot` is baseline- rather than flex-centered.
9. **[P2 · Responsive Balance] Compact desktop (`1024px–1280px`) squeezes the project detail pane to ~215px inner width, and `@media (max-width: 1280px)` accidentally hides Skill descriptions on mobile.**
   `.main` fixed minimums (`270px` / `250px`) and `.projects .work` `minmax(200px, 38%)` starve the detail pane on 1024px screens; `.tech .desc { display: none }` wasn't bounded by `(min-width: 1024px)`, hiding helpful copy on scrolling mobile layouts.
10. **[P2 · Form Clarity, Case-Study Parity & Micro-Interactions] Email input border is nearly invisible in light mode, `GH`/`IN` buttons have mismatched widths, inactive dark-mode segments are too faint, `IBM Plex Sans` lacks weight `600` (causing faux-bold in case studies), `.prose pre` lacks a dark border, and interactive controls lack tactile transitions.**

---

## 2. Parallel Execution & File Ownership Architecture

All CSS stays in `src/styles/global.css`. To allow **up to 3 implementer agents to run safely in parallel** without merge conflicts, work is split into **5 units across 3 waves**, with strictly disjoint `.astro` files and strictly disjoint `global.css` line ranges separated by `>= 9` untouched buffer lines during Wave 2:

```
Wave 1 (Foundation)   :  U1  (SysBar.astro + global.css Sections 2–5, SysBar, Ticker)
                             │
          ┌──────────────────┼──────────────────┐
Wave 2    ▼                  ▼                  ▼    (3 parallel units — worktree-safe)
(3 max)  U2                 U3                 U4
     Projects.astro     Subject.astro      Base.astro
     global.css         Contact.astro      [id].astro
     L243–L329          global.css         global.css
                        L339–L369          L379–L402
     [buffer: L330–L338]      [buffer: L370–L378]
          │                  │                  │
          └──────────────────┼──────────────────┘
                             ▼
Wave 3 (Final Polish) :  U5  (global.css L216–L242 Identity/Readout + L330–L338 Techniques)
```

> **Workspace mode note:**
> - **Isolated git worktrees (recommended):** Run `U1` → then `U2`, `U3`, `U4` in parallel (3 concurrent; zero file/hunk overlap thanks to the 9-line `Techniques` and `Ticker` buffers) → merge Wave 2 → run `U5`.
> - **Single shared working tree (no worktrees):** Because all units edit `src/styles/global.css`, run strictly sequentially in order **`U1 → U2 → U3 → U4 → U5`** to avoid concurrent file-write races.

---

## 3. Chosen Work Units

### `U1` — Shell, SysBar, Tokens & Accessibility Foundation
- **Type:** Frontend/UI
- **Addresses:** F2, F7 (contrast & focus rings), F8 (panel-head datum, clock, SysBar dividers), F9 (1024–1280px grid tracks), F10 (button feedback)
- **Depends on:** None (Wave 1 — runs first)
- **Owned files:**
  - `src/components/SysBar.astro`
  - `src/styles/global.css` — **Sections 2–5, System bar & Ticker ONLY:**
    - Mode mapping (`[data-mode="vessel"]`, `[data-mode="ryofallen"]`, lines 32–74)
    - Base (`:focus-visible`, `.sr`, lines 76–113)
    - Primitives (`.panel-head`, `.btn`, `.btn.ghost`, `.tag`, lines 133–168)
    - Dashboard shell (`.app`, `.main`, `.col`, `@media` shell rules, lines 170–186)
    - System bar (`.sysbar`, `.sys-id`, `.sys-meter`, `.sys-back`, `.dot`, `.mode-toggle`, lines 189–215)
    - Ticker (`.ticker`, lines 370–378)
- **What changes & why:**
  Fixes the broken mobile SysBar toggle placement, aligns all three top-row panel headers onto a single horizontal hairline datum, fixes WCAG AA contrast regressions in `ryofallen` dark mode (`--muted` on hover tint and `:focus-visible` ring), adds the `--panel-bottom` derived token for `U2`'s seamless sticky CTA fade, gives compact `1024–1280px` screens more room for the center column, adds tactile press micro-interactions on buttons, and softens dark ticker stripes for better text legibility.
- **Implementer instructions:**
  1. In `global.css` Section 2: add `--panel-bottom: var(--surface-2);` to `[data-mode="vessel"]` and `--panel-bottom: var(--surface);` to `[data-mode="ryofallen"]`. In `[data-mode="ryofallen"]`, raise `--muted` from `#8F877D` to `#9B9389` (lifts muted text on `--tint` from 4.33:1 to 5.06:1 WCAG AA).
  2. In `global.css` Section 3: update `:focus-visible` to `outline: 2px solid var(--accent-text, var(--accent)); outline-offset: 2px;` (5.13:1 dark / 6.61:1 light); add `clip-path: inset(50%);` to `.sr`.
  3. In `global.css` Section 4: give `.panel-head` `min-height: 40px; padding: .35rem .9rem;` so all panel header hairlines align horizontally across columns. Add `transform` to `.btn` transition and add `.btn:active { transform: translateY(1px) scale(.985); }`, plus `.btn:hover:focus-visible { outline-color: var(--fg); }`. Slightly tighten `.tag` padding to `.15rem .54rem;`.
  4. In `global.css` Section 5: add `@media (min-width: 1024px) and (max-width: 1280px) { .main { grid-template-columns: minmax(236px, .92fr) minmax(0, 2.16fr) minmax(224px, .88fr); } }`. Remove `.projects .panel-body { height: 70vh; }` from the `@media (max-width: 1023px), (height < 600px)` block (owned and replaced cleanly by `U2`).
  5. In `src/components/SysBar.astro`: add class `sys-status` to the status `<span class="sys-status mono muted hide-sm">` (keep exact inner markup and copy).
  6. In `global.css` System bar: add `margin-right: auto;` to `.sys-id` and remove `margin-left: auto;` from `.sys-meter` and `.sys-back` (right-aligns `.mode-toggle` on mobile home and case-study pages while preserving desktop layout). Style `.sys-status` with `display: inline-flex; align-items: center; gap: .4rem;` (remove `margin-right` from `.dot`). Add subtle vertical dividers (`border-left: 1px solid var(--hair); padding-left: 1rem;`) on `.sys-status` and `[data-clock]`, plus `font-variant-numeric: tabular-nums;` on `[data-clock]`. Add `transform` transition and `:active { transform: scale(.94); }` on `.mode-toggle`.
  7. In `global.css` Ticker: lower `[data-mode="ryofallen"] .ticker` diagonal stripe alpha from `.35` to `.22`.
- **Acceptance check:**
  - At `390×844` (both themes, home + `/projects/smartroute`), `.mode-toggle` is flush with the right padding of `.sysbar`, never next to `SYS://BURAK`.
  - At `1440×900` (both themes), the bottom border of `.panel-head` sits at the exact same Y-coordinate (`40px` height) across `Identity`, `Projects`, and `Profile.img`; clock digits do not shift width across seconds; `scrollHeight === innerHeight`.
  - Keyboard Tab focus rings are visibly high-contrast (`>= 5:1`) on every interactive element in both themes; `prefers-reduced-motion: reduce` disables button press transitions.

---

### `U2` — Projects Workspace: Hierarchy, 2×2 Metrics, Sticky CTAs, Mobile Rail & Keyboard/ARIA
- **Type:** Frontend/UI
- **Addresses:** F1, F3, F4, F7 (listbox roving tabindex & ARIA tabs), F8 (`EXP. 2027` width), F9 (`1024–1280px` split), F10 (pane/chevron micro-interactions)
- **Depends on:** `U1` (Wave 2 — parallel with `U3` and `U4` in worktrees; sequential after `U1` in shared workspace)
- **Owned files:**
  - `src/components/Projects.astro`
  - `src/styles/global.css` — **Section 6 `/* Projects: list + detail */` ONLY (lines 243–329):** `.tabs`, `.tab`, `.projects .work`, `.list`, `.item`, `.details`, `.detail`, `.metrics`, `.metric`, `.arc`, plus scoped responsive `@media` rules for `.projects`. Must preserve `.page .metrics` / `.page .metric` (lines 312–322) for case study pages.
- **What changes & why:**
  Fixes the worst desktop and mobile issues simultaneously: collapses the broken mobile split pane into a clean horizontal selector rail over full-width prose, eliminates the red-on-red slab clash in favor of a calm precision-HUD active row + segmented pill tabs, upgrades detail metrics into a compact 2×2 KPI tile grid (reclaiming ~90px), keeps `"Case study →"` / `"Repo ↗"` permanently visible via a seamless sticky bottom bar when content scrolls, tightens list rows so `08 Neon Chain` isn't sliced in half, and implements proper WAI-ARIA roving-tabindex listbox + tabpanel keyboard semantics.
- **Implementer instructions:**
  1. **Tabs & active row hierarchy (`global.css`):** Restyle `.tabs` into a segmented pill track (`background: var(--tint); padding: 2px; border-radius: var(--radius-pill); gap: 2px;`). Style `.tab[aria-selected="true"]` as an elevated surface pill (`background: var(--surface); color: var(--fg); font-weight: 500; box-shadow: 0 1px 2px rgba(20, 30, 55, .12);` in `vessel`; `[data-mode="ryofallen"] .tab[aria-selected="true"]` uses `background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line);`). Restyle `.item[aria-selected="true"]` from solid red to a precision HUD active row: `position: relative; background: var(--accent-tint); color: var(--fg); box-shadow: inset 0 0 0 1px var(--line);` (no heavy drop shadow) with a 3px vertical left indicator bar via `.item[aria-selected="true"]::before { content: ''; position: absolute; left: 4px; top: 8px; bottom: 8px; width: 3px; border-radius: 2px; background: var(--accent); }`; keep `.item[aria-selected="true"] .idx` and trailing chevron in `var(--accent-text, var(--accent))` and `.sub` in `var(--muted)` (do not override with `color: inherit`).
  2. **Desktop list density & laptop split (`global.css`):** Tighten `.list` (`gap: 3px; scroll-padding-block: 8px;`) and `.item` (`padding: .5rem .65rem .5rem .85rem; gap: .55rem;`), set `.item .name` to `font-size: .92rem;` and `.item .idx` to `font-variant-numeric: tabular-nums;`. Add chevron hover/active nudge (`transition: transform .2s var(--ease-soft);`, `translateX(2px)` on `.item:hover` and `.item[aria-selected="true"]`). At `@media (min-width: 1024px) and (max-width: 1280px)`, set `.projects .work { grid-template-columns: minmax(172px, 36%) 1fr; }`.
  3. **2×2 KPI metrics grid (`global.css`):** Style `.detail .metrics` with `display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr)); gap: .45rem; margin: .75rem 0; padding: 0; background: none; border-radius: 0;` and `.detail .metric` as rounded tiles (`grid-column: auto; display: flex; flex-direction: column; gap: .2rem; padding: .55rem .7rem .6rem; border-bottom: none; background: var(--accent-tint); border-radius: var(--radius-ctl); box-shadow: inset 0 0 0 1px var(--hair);`), plus `.detail .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }` so 3-metric projects (Heart Disease Prediction) leave no orphan gap. Keep `.page .metrics` / `.page .metric` rules (lines 312–322) intact and unaffected.
  4. **Sticky CTA footer & micro-transition (`global.css`):** On desktop (`min-width: 761px`), set `.detail:not(.sealed)` to `padding: .95rem 1.2rem 0;` and `.detail .links` to `position: sticky; bottom: 0; z-index: 1; margin: 1rem -1.2rem 0; padding: .85rem 1.2rem 1rem; background: linear-gradient(to bottom, color-mix(in srgb, var(--panel-bottom) 0%, transparent), var(--panel-bottom) 32%);`. Add `@keyframes detail-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }` applied to `.detail:not([hidden])` and `.projects [data-view="arcs"]:not([hidden])` (`animation: detail-in .2s var(--ease-soft);`), preserving `[data-mode="ryofallen"] .details.cut::after` slash.
  5. **Mobile stacking & tablet cap (`global.css`):** Inside Section 6, add:
     - `@media (max-width: 1023px) and (min-width: 761px), (height < 600px) and (min-width: 761px) { .projects .work { flex: none; height: min(70vh, 620px); } }` (caps side-by-side layout on tablets/short screens without stretching the Experience tab).
     - `@media (max-width: 760px)`: stack `.projects .work { grid-template-columns: 1fr; flex: none; height: auto; overflow: visible; }`; turn `.list` into a horizontal scrollable rail (`flex-direction: row; overflow-x: auto; overflow-y: hidden; gap: .4rem; padding: .5rem; border-right: none; border-bottom: 1px solid var(--hair); border-bottom-left-radius: 0; scroll-snap-type: x proximity;`); set `.item` to `flex: 0 0 auto; width: auto; min-width: 156px; max-width: 215px; grid-template-columns: auto 1fr; padding: .5rem .65rem .5rem .8rem; scroll-snap-align: start;` and hide the trailing arrow (`.item > :last-child { display: none; }`); let `.details` and `.detail` flow naturally (`height: auto; overflow: visible; padding: 1rem 1rem 1.15rem;`) with `.detail .links { position: static; margin: 1rem 0 0; padding: 0; background: none; }`.
  6. **Experience column width (`global.css`):** Update `.arc` to `grid-template-columns: 86px 1fr;` so `EXP. 2027` stays on one line.
  7. **WAI-ARIA & keyboard navigation (`src/components/Projects.astro`):**
     - Remove `tabindex="0"` from `.list`; set roving `tabindex={i === 0 ? '0' : '-1'}` on each `.item` button.
     - Add `id="tab-work"` / `aria-controls="panel-work"` and `id="tab-arcs"` / `aria-controls="panel-arcs"` on `.tab` buttons; add `id="panel-work"` `role="tabpanel"` `aria-labelledby="tab-work"` and `id="panel-arcs"` `role="tabpanel"` `aria-labelledby="tab-arcs"` on `[data-view]` panels; add `data-nav-hint` to the `↑↓ navigate` span.
     - Update the `<script>` so `select(i, moveFocus = false)` updates `aria-selected`, roving `tabindex` (`0` on selected, `-1` on others), `hidden` panes, calls `items[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })`, calls `items[i].focus()` when `moveFocus` is `true`, and retriggers `.cut`. Handle `ArrowDown`/`ArrowUp`, `Home`/`End`, and (when `matchMedia('(max-width: 760px)').matches`) `ArrowRight`/`ArrowLeft` on `.list`. Add `ArrowLeft`/`ArrowRight` keyboard switching on `.tabs`, and hide `[data-nav-hint]` whenever `Experience` tab is active.
- **Acceptance check:**
  - At `390×844` (both themes), `SmartRoute` renders on one unbroken line (`SmartRoute`, never `SmartRou / te`), `.list` scrolls horizontally as compact cards above full-width details, and mobile `scrollWidth === innerWidth`.
  - At `1440×900` (both themes), all 8 projects fit cleanly in `.list` without slicing `08 Neon Chain`; on `SmartRoute`, metrics render as a crisp 2×2 KPI grid and `"Case study →"` + `"Repo ↗"` are immediately visible without scrolling.
  - Keyboard: Tab lands on the selected project item (1 Tab stop), `↑`/`↓`/`Home`/`End` move BOTH selection and visible focus ring, next Tab moves directly to `"Case study →"`. Switching to `Experience` hides `↑↓ navigate` and renders `EXP. 2027` on a single line.

---

### `U3` — Subject Portrait Reticle/Decode Fix & Contact Form Polish
- **Type:** Frontend/UI
- **Addresses:** F6, F10 (email border, `GH`/`IN` symmetry, submit feedback)
- **Depends on:** `U1` (Wave 2 — parallel with `U2` and `U4` in worktrees; 9-line buffer from `U2` and `U4` in `global.css`)
- **Owned files:**
  - `src/components/Subject.astro`
  - `src/components/Contact.astro`
  - `src/styles/global.css` — **Section 6 `/* Subject scan */` & `/* Contact */` ONLY (lines 339–369):** `.subject ...`, `@keyframes beam`, `.contact ...`, `.vow ...`, `.icon-btn`
- **What changes & why:**
  Eliminates the floating severed crosshair reticle on both desktop and mobile, fixes the offscreen blank-portrait decode bug seen in `ryofallen-mobile-full.png`, gives the portrait viewfinder subtle optical-instrument depth without glow or cropping, makes the email field unmistakably legible as an input in light mode, equalizes `GH`/`IN` button dimensions, and provides crisp non-textual submit feedback.
- **Implementer instructions:**
  1. In `src/components/Subject.astro`: add `decoding="sync"` to the Astro `<Image>` element (fixes offscreen full-page capture blanks). Extend the `<g class="reticle">` crosshair lines from `y1="0" y2="240"` / `x1="0" x2="200"` to `y1="-400" y2="640"` and `x1="-400" x2="600"` so they run continuously edge-to-edge at any viewport aspect ratio while staying pixel-locked to `(100, 104)` and circle `(100, 108, r=74)`. Add 4 subtle geometric tick marks on the outer circle (at 12, 3, 6, 9 o'clock, length `8` units) inside `<g class="reticle">`. Add a decorative `<span class="rec-dot" aria-hidden="true"></span>` inside the `REC` indicator wrapper (zero copy changes).
  2. In `global.css` `/* Subject scan */`: give `.subject .viewport` a subtle tonal radial backdrop (`background: radial-gradient(circle at 50% 64%, color-mix(in srgb, var(--fg) 5.5%, transparent), color-mix(in srgb, var(--fg) 1.5%, transparent) 72%); box-shadow: inset 0 0 0 1px var(--hair);`) and `[data-mode="ryofallen"] .subject .viewport` a subtle crimson-tinted tonal depth (`radial-gradient(circle at 50% 64%, rgba(198, 40, 40, .10), rgba(11, 11, 12, .25) 72%)` — flat gradient, no glow). Style `.subject .rec` with `display: inline-flex; align-items: center; gap: .35rem;` and `.rec-dot` as a 6px accent circle.
  3. In `global.css` `/* Contact */`: add `border: 1px solid var(--hair); transition: border-color .2s var(--ease-soft), background-color .2s var(--ease-soft);` to `.vow`, strengthening to `border-color: var(--line);` on `.vow:hover` and `border-color: var(--accent-text, var(--accent));` on `.vow:focus-within` (keeping the `:focus-within` outline). Add `.vow.sent { border-color: var(--accent-text, var(--accent)); background: var(--accent-tint); }`.
  4. In `global.css` `/* Contact */`: give `.icon-btn` `min-width: 2.55rem; padding: .6rem .5rem;` so `GH` and `IN` have identical square-ish widths beside `Transmit`.
  5. In `src/components/Contact.astro`: in the submit handler, briefly toggle `.sent` on `.vow` for 800ms when opening `mailto:` so submission gives immediate visual feedback without changing any text.
- **Acceptance check:**
  - In `vessel-desktop`, `ryofallen-desktop`, `vessel-mobile-full`, and `ryofallen-mobile-full`, the portrait renders every time (never blank), and both vertical & horizontal reticle lines reach cleanly to the edges of `.viewport` with zero mid-air cutoff.
  - At `1024×600`, Burak's head and shoulders remain completely uncropped inside `.viewport`.
  - In Contact (both themes), the email field has a crisp visible border at rest, strengthens on hover/focus, and `GH` and `IN` buttons have identical rendered widths (`getBoundingClientRect().width` equal within 1px).

---

### `U4` — Case-Study Page Typography, Code Blocks & Layout Parity
- **Type:** small edit
- **Addresses:** F10 (`IBM Plex Sans` 600 weight, inline style cleanup, `.prose` dark-mode code block contrast & rhythm)
- **Depends on:** `U1` (Wave 2 — parallel with `U2` and `U3` in worktrees; 9-line `Ticker` buffer from `U3` in `global.css`)
- **Owned files:**
  - `src/layouts/Base.astro` (Google Fonts `<link>` weight list only)
  - `src/pages/projects/[id].astro` (remove inline `style="margin-top:1rem"`)
  - `src/styles/global.css` — **Section 7 `/* ── 7. Page layout */` ONLY (lines 379–402):** `.page-shell`, `.page`, `.prose`, `.notfound`
- **What changes & why:**
  Brings case-study pages (`/projects/smartroute`, etc.) to the same visual craft as the upgraded dashboard: eliminates faux-bold synthesis on `<strong>` copy by loading IBM Plex Sans `600`, removes inline styling from `[id].astro`, adds a hairline border so dark-mode code blocks separate cleanly from `--surface`, and sharpens `.prose` heading & link typography.
- **Implementer instructions:**
  1. In `src/layouts/Base.astro`: update the Google Fonts URL from `IBM+Plex+Sans:wght@400;500` to `IBM+Plex+Sans:wght@400;500;600`.
  2. In `src/pages/projects/[id].astro`: remove the inline `style="margin-top:1rem"` attribute from `<div class="tags">`.
  3. In `global.css` Section 7: add `.page .tags { margin-top: 1rem; }`. Add `box-shadow: inset 0 0 0 1px var(--hair);` to `.page .metric` (or via Section 7 override `.page .metric { box-shadow: inset 0 0 0 1px var(--hair); }`) so case-study KPI tiles match the dashboard's updated KPI cards.
  4. In `global.css` Section 7 `.prose`: add `.prose strong { font-weight: 600; color: var(--fg); }`, add `padding-bottom: .35rem; border-bottom: 1px solid var(--hair);` to `.prose h2`, add `border: 1px solid var(--hair);` to `.prose pre`, and add `text-underline-offset: 3px;` to `.prose a`.
- **Acceptance check:**
  - On `/projects/smartroute` (both themes, desktop & mobile), `<strong>` renders true IBM Plex Sans 600, `.tags` retains `1rem` top spacing with zero inline `style` attributes in `[id].astro`, `.prose h2` sections have crisp hairline dividers, and code blocks remain clearly bounded on `ryofallen` dark mode.
  - `astro check` and `npm run build` succeed cleanly.

---

### `U5` — Identity Kanji Collision Fix, Readout Telemetry & Skills Density
- **Type:** Frontend/UI
- **Addresses:** F3 (reclaiming ~55px from `Skills` for `Projects`), F5 (Identity kanji wrap & overlap), F8 (Readout baseline alignment), F9 (restoring mobile Skill descriptions), F10 (dark-mode meter contrast)
- **Depends on:** `U1`, `U2`, `U3` (Wave 3 — edits `global.css` regions adjacent to `U2` and `U3`, so runs cleanly after Wave 2 merges)
- **Owned files:**
  - `src/styles/global.css` — **Section 6 `/* Identity */` (lines 216–231), `/* Readout */` (lines 232–242), and `/* Techniques */` (lines 330–338) ONLY**
- **What changes & why:**
  Fixes the broken 2-column kanji wrap colliding with `"ROUTES."` and the bio copy, sharpens Readout alignment and dark-mode 20-segment legibility, restores Skill descriptions on mobile (accidentally hidden by `@media (max-width: 1280px)`), and compacts desktop `Skills` height by ~55px — handing that vertical space straight back to the `Projects` panel above and balancing the bottom row across all three columns.
- **Implementer instructions:**
  1. **Identity kanji fix (`/* Identity */`):** On `.identity .vkanji`, add `white-space: nowrap; z-index: 0;`, change positioning from `top: 50%; transform: translateY(-50%);` to `top: .15rem; right: -.1rem; transform: none;`, and resize to `font: clamp(2.1rem, 5.6vh, 3.5rem)/1.05 var(--font-kanji);` with `opacity: .055;` in `vessel` and `opacity: .13;` in `[data-mode="ryofallen"]`. Add `.identity .inner > :not(.vkanji) { position: relative; z-index: 1; }` so text always sits cleanly above the watermark. Increase `.identity .cursor` `margin-left` to `.35rem;` so it doesn't crowd `WORK`.
  2. **Readout alignment & meter contrast (`/* Readout */`):** Add `align-items: baseline;` to `.readout .row`, match `.readout dt` / `.readout dd` font size (`font-size: .72rem;`), and add `font-variant-numeric: tabular-nums;` to `.meter-top`. Add `[data-mode="ryofallen"] .segments span { background: color-mix(in srgb, var(--fg) 15%, transparent); }` (keeping `.segments span.on { background: var(--accent); }` below it) so inactive slots in the 20-segment meter are clearly legible in dark mode.
  3. **Skills density & mobile descriptions (`/* Techniques */`):** Change `@media (max-width: 1280px) { .tech .desc { display: none; } }` to `@media (min-width: 1024px) and (max-width: 1280px) { .tech .desc { display: none; } }` so mobile (`<= 1023px`) displays the helpful 1-line skill descriptions. Tighten `.tech` (`padding: .62rem .85rem .72rem; gap: .38rem;`), set `.tech .desc { font-size: .8rem; line-height: 1.38; }` (fits `"Build optimizers. Measure their results."` on 1 line at 1440px), and set `.tech .tags { gap: .28rem; }`.
- **Acceptance check:**
  - At `1440×900` and `390×844` (both themes), `領域展開` stays in a single vertical column at top-right of Identity and NEVER wraps behind `"ROUTES."` or collides illegibly with the bio paragraph.
  - At `1440×900`, the `Skills` panel is visibly more compact (~165–180px vs ~220px before), giving `Projects` ~45–55px more vertical height; at `390×844`, all three Skill descriptions are visible above their tags.
  - In `ryofallen` dark mode, all 20 segments of `PROJECTS SHIPPED 08 / 20` are clearly distinguishable at a glance.

---

## 4. Deliberately Not Done

- **No copy or data edits (`src/data/site.ts`, `src/content/projects/*.md`):** Strictly out of scope per hard constraints; every string remains identical in both themes.
- **No `object-fit: cover` crop on the portrait (`Profile.img`):** Zoom-cropping the bust to fill the tall `1440×900` viewport would clip Burak's forehead or shoulders on shorter landscape desktop viewports (`1024×600`, where `.viewport` becomes wider than 5:6). Extending the crosshair reticle edge-to-edge + adding subtle viewfinder tonal depth solves the visual defect safely across every aspect ratio.
- **No sticky `.sysbar` on the mobile home page:** While `.page-shell .sysbar` is sticky on long case-study articles, making `.sysbar` sticky on the mobile dashboard adds scroll-anchor overlap risks and full-page screenshot duplication quirks; right-aligning `.mode-toggle` fixes the real mobile header bug cleanly.
- **No toning down `.mode-toggle` away from crimson:** The theme toggle triggers the site's signature `Vessel ↔ RyoFallen` transformation; keeping it crimson preserves discoverability once the competing solid-red project list slab and red tab pill are removed in `U2`.
- **No splitting `global.css` into per-component `<style>` blocks:** `AGENTS.md` establishes `src/styles/global.css` as the single stylesheet; preserving that architecture avoids scattering theme tokens and media queries.
- **No glassmorphism (`backdrop-filter`), neon glows, or Contact form backend wiring / project search UI:** Prohibited by spec/constraints or outside pure UI polish scope.
- **No removal of `Sealed` placeholder CSS/markup (`MIN_SLOTS = 6`):** Although 8 real projects currently hide sealed slots, keeping the styling intact preserves backwards compatibility if project count drops.
