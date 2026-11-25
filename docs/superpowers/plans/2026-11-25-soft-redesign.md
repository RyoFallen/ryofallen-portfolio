# Soft Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. In this repo orchestration is enabled (`AGENTS.md`): each task is one `delegate_task` unit.

**Goal:** Soften the cursed-HUD look (rounded geometry, depth instead of matte, calmer type, smoother motion) and give Vessel mode a cool-grey palette, without changing concept, layout, fonts, content or Fallen colours.

**Architecture:** Pure CSS change concentrated in `src/styles/global.css` (tokens §1–2, primitives §4, panel rules §5–8); markup is touched only if a style hook is missing. `docs/spec.md` §3 is rewritten in parallel so spec and code agree.

**Tech Stack:** Astro 7, plain CSS custom properties (no Tailwind/framework), vanilla scripts.

**Spec:** `docs/superpowers/specs/2026-11-25-soft-redesign-design.md` (approved 2026-11-25). Visual reference: option **B** in `.superpowers/brainstorm/969-1795588584/content/soft-style.html`, palette **2** in `light-palette.html` (same folder).

## Global Constraints

- No glassmorphism / `backdrop-filter`. No glow: no coloured or zero-offset shadows; elevation shadows are neutral (cool grey in Vessel, black in Fallen).
- Fallen colour tokens unchanged: `--bg var(--ink)`, `--fg var(--bone)`, `--muted #8F877D`, `--accent var(--blood-bright)`, `--surface #131011`, `--surface-2 #1B1617`, line/grid values as now.
- Vessel tokens (exact): `--bg #ECEEF2`, `--surface #FBFCFD`, `--surface-2 #F3F5F8`, `--fg #10131A`, `--muted #565C69`, `--accent #B0221F`, `--grid rgba(30,45,80,.06)`, `--line rgba(16,19,26,.14)`; shadows built from `rgba(20,30,55,…)`.
- Fonts stay: Chakra Petch (display), IBM Plex Sans (body), IBM Plex Mono (labels), Yuji Syuku (kanji).
- Desktop ≥1024×600: page is exactly one screen (no document scroll); only panels scroll.
- Text contrast ≥ 4.5:1 (body, labels, metric labels) in both modes.
- `prefers-reduced-motion` respected; concept elements stay (kanji, brush slash, Fallen scanlines, mode-switch markings) but may be softened.

## Review Focus

1. 1024×600 and 1024×601, both modes: document must not scroll; Identity panel content (lede, CV + GitHub buttons) reachable via panel scroll.
2. Fallen mode after the change: shadows must not read as glow on black; panels still separate from the background.
3. Narrow/stacked layout (<1024px, e.g. 375×812): rounded panels must not clip content or create horizontal scroll.
4. Keyboard focus: `:focus-visible` outline must still be visible on rounded buttons/list items (radius must not hide it).
5. Mode switch (Release ▸ / `sukuna`): the transition animation must still run and look intentional over rounded panels; reduced-motion = instant swap.

Each of these is a named verification step in Task 1.

---

### Task 1: Soft styling + Vessel palette (unit type: Frontend → Opus, effort high)

**Files:**
- Modify: `src/styles/global.css` (whole file in scope; key spots: tokens `:19-20`, Vessel mapping `:24-29`, `.mono :66`, `.brackets :80-91`, `.panel :93-104`, `.btn :111-120`, `.tag :123-127`, `.mode-toggle :164-168`, uppercase headings `:181,:213,:224,:281,:287,:337,:343,:344,:354`, metrics `:232-276`, `--ease-cut` usages `:129,:222,:300,:363,:373`)
- Modify (only if a hook is missing): `src/components/*.astro`
- Do not touch: `src/content/**`, `src/data/site.ts`, `docs/**`

**Interfaces:**
- Consumes: existing semantic vars `--bg --fg --muted --accent --surface --surface-2 --line --grid --scan`, mode attribute `[data-mode="vessel"|"fallen"]` on `<html>`.
- Produces: new tokens in `:root` — `--radius-panel` (16–18px), `--radius-ctl` (~12px), `--radius-pill: 999px`, `--ease-soft` (soft ease-out, e.g. `cubic-bezier(.22,.61,.36,1)`), `--shadow-1` / `--shadow-2` (elevation stacks, defined per mode). `--ease-cut` stays defined only for the Fallen slash/markings animations.

- [ ] **Step 1: Baseline screenshots.** Start `npx astro dev --background`; capture `/` at 1440×900, 1024×600, 375×812 in both modes (`?mode=vessel`, `?mode=fallen`) and `/projects/smartroute` at 1440×900. Keep them for comparison.
- [ ] **Step 2: Tokens.** Replace the Vessel mapping with the exact Global-Constraints values; add the new `:root` tokens; define `--shadow-1/2` per mode (Vessel: cool-grey stack + `inset 0 1px 0 rgba(255,255,255,.8)` top highlight; Fallen: black stack + `inset 0 0 0 1px rgba(237,230,214,.06)` hairline + faint top highlight).
- [ ] **Step 3: Primitives.** `.panel`: remove `clip-path` and `.panel::before` notch; `border-radius: var(--radius-panel)`, `overflow: hidden`, `box-shadow: var(--shadow-1)`, background `linear-gradient(180deg, var(--surface), var(--surface-2))`. `.btn`/`.mode-toggle`: remove `clip-path`, `border-radius: var(--radius-ctl)`, normal case, letter-spacing ≤ .03em. `.tag`: pill, filled with a faint `--fg` tint instead of an inset outline, normal case. `.brackets`: shorten/soften or drop per use (Identity, Subject) — builder's call, no hard 2px corner marks left.
- [ ] **Step 4: Lines → depth.** Replace hard `box-shadow: inset 0 0 0 1px var(--line)` and dividing borders with spacing/shadow or a lighter `--line` where a divider is still needed (panel heads, list items, techniques columns). Metric tiles (`.metric`, `.page .metric`): rounded `--radius-ctl` tiles with a faint accent tint background (as mockup B), no inset outline.
- [ ] **Step 5: Type + motion.** Uppercase only on `.mono` kicker/HUD labels and the Identity `h1`; panel heads, item names, detail/arc/tech headings, prose headings, tags, buttons → normal case. Switch UI transitions to `--ease-soft`; keep `--ease-cut` for Fallen slash + markings only.
- [ ] **Step 6: Verify build.** Run `npx astro check` → `0 errors`; `npm run build` → `9 page(s) built`. Run `grep -n "clip-path" src/styles/global.css` → only the mode-switch markings/overlay remain (no `.panel`, `.btn`, `.mode-toggle`).
- [ ] **Step 7: Verify contrast.** Run this from the repo root and confirm every ratio ≥ 4.5:

```bash
node -e "const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const r=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return((x+.05)/(y+.05)).toFixed(2)};for(const[a,b]of[['#10131A','#ECEEF2'],['#10131A','#F3F5F8'],['#565C69','#F3F5F8'],['#565C69','#ECEEF2'],['#B0221F','#FBFCFD'],['#B0221F','#F3F5F8'],['#FFFFFF','#B0221F']])console.log(a,b,r(a,b))"
```
- [ ] **Step 8: Verify Review Focus.** In the dev server, both modes: (1) at 1024×600 and 1024×601 `document.documentElement.scrollHeight <= innerHeight` and the Identity CV/GitHub buttons are reachable by scrolling the panel; (2) Fallen panels separate from the background with no coloured halo; (3) at 375×812 no horizontal scroll (`scrollWidth <= innerWidth`); (4) Tab through the project list and buttons — focus ring visible; (5) toggle mode via button and by typing `sukuna` — animation runs; with reduced motion emulated it swaps instantly. Capture the same screenshots as Step 1 and report before/after paths.
- [ ] **Step 9: Stop the dev server** (`npx astro dev stop`). No commit (repo has no git yet).

### Task 2: Spec §3 update (unit type: Docs → Sonnet, effort medium) — runs in parallel with Task 1

**Files:**
- Modify: `docs/spec.md` §3 "Visual language" and the Vessel row in §1's table ("Look"); nothing else.

**Interfaces:**
- Consumes: the design doc and the Global Constraints above (token values verbatim).
- Produces: nothing other tasks read.

- [ ] **Step 1:** Rewrite §3: tokens list gains the Vessel cool-grey set (keep raw `--ink --blood --blood-bright --bone --ash`, note `--blood` is no longer the Vessel accent); Primitives → rounded panels (`--radius-panel`), pill tags, elevation shadows, tonal surfaces, 32px grid kept; replace the "machine = sharp … Flat colors only, no neon glow" rule with: "machine = precise (mono kickers, HUD grid, tabular numbers), curse = organic (brush kanji, ink, slash). Soft geometry and neutral elevation; no glow, no glassmorphism."
- [ ] **Step 2:** §1 table, Vessel "Look": "Blueprint / spec sheet: cool grey paper, faint ink grid, soft rounded panels".
- [ ] **Step 3: Verify.** `grep -n "Flat colors only\|chamfer\|bone paper" docs/spec.md` → no hits; diff touches only §1 Look cell and §3.

### Close (orchestrator)

- [ ] Review both units against the spec; run `npx astro check` and `npm run build` yourself.
- [ ] Final cross-unit review on the orchestrator model per `ROUTING.md` (spec ↔ CSS agree, Review Focus items, screenshots).
- [ ] Report unit → model → verdict to Burak with before/after screenshots.
