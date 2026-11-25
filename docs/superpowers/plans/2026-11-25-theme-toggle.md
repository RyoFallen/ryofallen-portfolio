# Light / RyoFallen Theme Toggle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. In this repo orchestration is enabled (`AGENTS.md`): each task is one `delegate_task` unit; Tasks 1 and 2 own disjoint files and run in parallel.

**Goal:** Turn Vessel/Fallen into a light / RyoFallen-dark theme pair with identical copy, an icon toggle, OS-preference default and the existing switch animation.

**Architecture:** Mode value `fallen` is renamed `ryofallen` everywhere; the `.v` / `.f` visibility helper classes keep their names (`.f` = dark-only visual detail). Task 1 owns theme mechanics (head script, switch, toggle, CSS selectors); Task 2 owns copy (data, components, spec).

**Tech Stack:** Astro 7, plain CSS, vanilla `<script>`s, inline SVG.

**Spec:** `docs/superpowers/specs/2026-11-25-theme-toggle-design.md` (approved 2026-11-25).

## Global Constraints

- Mode values: `vessel` (light) and `ryofallen` (dark). Legacy `fallen` (query or `localStorage`) maps to `ryofallen`.
- `localStorage` key stays `rf-mode`; `?mode=vessel|ryofallen|fallen` overrides; no stored value → `matchMedia('(prefers-color-scheme: dark)')` decides.
- Copy is identical in both themes = today's Vessel text. Only allowed theme differences: system-bar name (`SYS://BURAK` / `SYS://RYOFALLEN`), system-bar meter ("Thesis · In progress" / fluctuating energy bar), system-bar status dot text, and purely visual details (vertical kanji, portrait markings, red grid, scanlines, slash). Any dark-only element carrying words must be one of these.
- Colours, fonts, layout and soft geometry unchanged.
- Switch animation unchanged (markings → alert `呪 Containment breach` / `封 Containment restored` → circular reveal from toggle → recede); reduced motion = instant swap.
- No icon library; inline SVG with `currentColor`.

## Review Focus

1. Returning visitor with `rf-mode=fallen` stored, or a shared `?mode=fallen` link → lands in dark (`ryofallen`), no error.
2. First visit with OS dark preference and nothing stored → dark from the first paint (no light flash).
3. Text parity: the rendered HTML contains no words that appear only in one theme beyond the allowed list.
4. Toggle accessibility: Tab reaches it, Enter/Space toggles, `aria-label` + `aria-pressed` update, focus ring visible.
5. Typing `sukuna` inside the contact email input must not switch theme; outside inputs it switches to dark; reduced motion swaps instantly.

---

### Task 1: Theme mechanics + icon toggle (unit type: Frontend → Opus, effort high)

**Files:**
- Modify: `src/layouts/Base.astro` (inline head script `:20-31`)
- Modify: `src/components/ModeSwitch.astro` (type `Mode`, `apply`, `setMode`, toggle wiring, `sukuna`)
- Modify: `src/components/SysBar.astro` (replace text toggle with icon button; `'fallen'` check `:47`; label "Thesis"/"Cursed energy" → "Thesis" only; status "Stable"/"Unsealed" keeps per-theme words — allowed)
- Modify: `src/styles/global.css` (all `[data-mode="fallen"]` → `[data-mode="ryofallen"]`, 9 occurrences; toggle styles)
- Do not touch: `src/data/**`, `src/content/**`, other components, `docs/**`.

**Interfaces:**
- Consumes: nothing new from Task 2. `.v` / `.f` classes keep meaning (`.v` light-only, `.f` dark-only).
- Produces: `<html data-mode="vessel"|"ryofallen">`; `modechange` CustomEvent with `detail: 'vessel'|'ryofallen'`; toggle element keeps `[data-mode-toggle]`.

- [ ] **Step 1: Head script.** Resolve mode in order: `?mode` (accept `vessel`, `ryofallen`, `fallen`→`ryofallen`) → `localStorage rf-mode` (same mapping) → `prefers-color-scheme: dark` → `vessel`. Default attribute in markup stays `data-mode="vessel"`.
- [ ] **Step 2: ModeSwitch.** `type Mode = 'vessel' | 'ryofallen'`; `apply()` sets `aria-pressed` (true in dark) and `aria-label` `"Switch to dark theme"` / `"Switch to light theme"`; animation sequence and timings untouched; `sukuna` → `setMode('ryofallen')`, still ignored inside `input, textarea`.
- [ ] **Step 3: Toggle.** In SysBar replace `<L v="Release ▸" f="Contain ▸" />` with a square icon button (fits the 46px bar, `border-radius: var(--radius-ctl)`) containing two inline SVGs: moon with class `v`, sun with class `f`; keep `data-mode-toggle`, `type="button"`. Remove the `L` import if unused.
- [ ] **Step 4: CSS.** Rename the 9 `fallen` selectors; style the icon button (accent background as today's toggle, `--on-accent` icon colour, visible `:focus-visible`).
- [ ] **Step 5: Verify build.** `npx astro check` → 0 errors; `npm run build` succeeds; `grep -rn "fallen" src/layouts src/components/ModeSwitch.astro src/components/SysBar.astro src/styles` → only the legacy-mapping lines in Base.astro.
- [ ] **Step 6: Verify Review Focus 1, 2, 4, 5** in the dev server (`npx astro dev status`; reuse a running server): (1) set `localStorage.rf-mode='fallen'`, reload → `data-mode="ryofallen"`; open `/?mode=fallen` → dark; (2) clear storage, emulate `prefers-color-scheme: dark`, reload → first paint dark (inspect attribute before any module script runs, e.g. via screenshot/trace); (4) Tab to toggle, press Enter and Space → theme flips, `aria-label`/`aria-pressed` change, ring visible; (5) type `sukuna` in the email input → no switch; type it on the page → dark; emulate reduced motion → instant swap. Save screenshots of the toggle in both themes to `.superpowers/shots/toggle-*.png`.

### Task 2: Single copy + spec (unit type: Content/small edits → Sonnet, effort medium)

**Files:**
- Modify: `src/data/site.ts` (drop every `f` value; collapse `{ v, f }` to plain strings and `ticker` to one array; keep exported names)
- Modify or delete: `src/components/L.astro` (delete if no longer used)
- Modify: `src/components/Contact.astro`, `Identity.astro`, `Projects.astro`, `Readout.astro`, `Subject.astro`, `Techniques.astro`, `Ticker.astro`, `src/pages/404.astro`, `src/pages/projects/[id].astro`
- Modify: `docs/spec.md` §1 (core concept → "same content, light theme + RyoFallen dark theme"; toggle = sun/moon icon; OS default), §2 panel table (one label column), §3 mode names (`ryofallen`)
- Do not touch: `src/components/SysBar.astro`, `ModeSwitch.astro`, `src/layouts/**`, `src/styles/**` (Task 1).

**Interfaces:**
- Consumes: `.v` / `.f` classes (unchanged names); Task 1's `modechange` event detail `'vessel'|'ryofallen'` (Ticker/Projects scripts that read the mode must compare against `'ryofallen'`).
- Produces: `site.ts` exports `profile`, `techniques`, `arcs`, `ticker`, `FINGER_TOTAL`, `MIN_SLOTS` with string fields (e.g. `profile.role: string`, `ticker: string[]`). `SysBar.astro` reads only `profile.name`, `profile.handle`, `profile.thesisStatus` — keep those three unchanged.

- [ ] **Step 1: Data.** In `site.ts` keep only the Vessel text for every field; readout entries become `{ k, v, accent? }`; techniques `{ kanji, name, desc, tags }`; arcs `{ year, title, text }`; `ticker: string[]` (today's `ticker.v`).
- [ ] **Step 2: Components.** Render the single string everywhere; remove word-carrying `class="f"` spans and `f=` props (panel heads "Binding vow", "Subject readout", "Subject_00", "Cursed techniques", "領域展開 // Domain", Fallen headline/role/status, "Sync 100% · …", Fallen ticker track, project kicker `Finger_…`, labels "Inspect finger", "Cursed fingers", "Arcs", "Seal vow", "Scroll of deeds", 404 Fallen text). Keep purely visual dark-only elements (vertical kanji, portrait markings, slash). Any mode comparison in component scripts uses `'ryofallen'`.
- [ ] **Step 3: Spec.** Update `docs/spec.md` §1–§3 as listed in Files.
- [ ] **Step 4: Verify.** `npx astro check` → 0 errors (if errors come only from SysBar/ModeSwitch/Base while Task 1 is mid-flight, re-run once later; never edit those files); `npm run build` succeeds; `grep -rni "cursed finger\|binding vow\|seal vow\|subject readout\|inspect finger\|scroll of deeds\|infinite search\|f=\"" src` → no hits; `grep -rn "'fallen'\|\"fallen\"" src/components src/pages src/data` → no hits.
- [ ] **Step 5: Verify Review Focus 3.** Build, then in `dist/index.html` list every element with class `f` and confirm each is in the allowed list of Global Constraints (no other words).

### Close (orchestrator)

- [ ] Review both units; run `npx astro check` and `npm run build` yourself; check the seam (`.v`/`.f`, `modechange` detail, `site.ts` fields read by SysBar).
- [ ] Final review on the orchestrator model per `ROUTING.md` against Global Constraints + Review Focus.
- [ ] Report unit → model → verdict with toggle screenshots.
