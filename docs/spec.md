# RyoFallen Portfolio — Spec (v2)

Personal portfolio for Burak (RyoFallen). Theme: Ryoumen Sukuna / "the Fallen" (堕天),
expressed as a **cursed HUD**: a technical dashboard interface that a curse breaks into.
The site has a light theme and a dark theme named **RyoFallen**, with identical content.
Original art only, inspired by Jujutsu Kaisen. No official art, logos, or character likeness.

Approved prototype: `prototype/style-tile-v3-dashboard.html` (v1 and v2 kept for reference).

## 1. Core concept: Light + RyoFallen dark theme

| | Light theme (`vessel`) | RyoFallen dark theme (`ryofallen`) |
|---|---|---|
| Look | Blueprint / spec sheet: cool grey paper, faint ink grid, soft rounded panels | Cursed HUD: black, red grid, scanlines, hazard stripes |
| Extras | `SYS://BURAK`, "Thesis · In progress" meter | `SYS://RYOFALLEN`, "Thesis · In progress" meter, vertical kanji, portrait scan beam, slash on project select |
| Copy | Identical | Identical |

**Same content, two themes.** The copy is one set of plain text ("Projects", "Skills", "Contact")
shown identically in both themes; only styling and purely visual details change.

**Toggle:** a sun/moon icon button in the system bar (moon in light, sun in dark; `aria-label`
"Switch to dark theme" / "Switch to light theme", `aria-pressed`), or type `sukuna` (outside inputs)
to switch to dark. **Default:** the first visit follows `prefers-color-scheme`; an explicit choice is
stored in `localStorage` (`rf-mode`) and wins afterwards. `?mode=vessel|ryofallen` overrides
(legacy `fallen` maps to `ryofallen`). The inline `<head>` script sets the mode before paint.

**Switch sequence (~1.3s):** angular markings trace in from the edges → central alert
(`呪 CONTAINMENT BREACH` / `封 CONTAINMENT RESTORED`) → circular reveal from the button
(View Transitions API) → markings recede. Reduced motion: instant swap.

## 2. Layout: single-screen dashboard

Desktop (≥1024px wide and ≥600px tall): the page is exactly `100dvh`, never scrolls.
Only panels scroll internally.

```
┌ System bar: SYS://ID · meter · status · clock · theme toggle ─────────┐
├ Identity (hero)   ┬ Projects | Experience (tabs)  ┬ Subject scan        ┤
│                   │  list (scroll) │ detail (scroll)│ (portrait)         │
├ Readout + 20-seg  ┼ Skills (3)                     ┼ Contact             ┤
└ Ticker (status messages) ─────────────────────────────────────────────┘
```

Below that size: panels stack and the page scrolls normally (same HTML).

| Panel | Content (both themes) | Dark-only visual detail |
|---|---|---|
| System bar | `SYS://BURAK` (light) / `SYS://RYOFALLEN` (dark), status | none ("Thesis · In progress" in both themes) |
| Identity | "Burak / Optimizes routes.", CV + GitHub, vertical 領域展開 kanji (faint in light, stronger red in dark) | none |
| Readout | Spec sheet, projects shipped n/20 | none |
| Projects | `PRJ_01 · Thesis` | Slash on selection |
| Experience tab | Experience timeline | none |
| Skills | Optimization / Machine learning / Backend & mobile, kanji 解 / 捌 / 反 beside each title | none |
| Subject scan | Illustrated portrait (same in both themes) | Scan beam |
| Contact | Transmit | none |
| 404 | "Page not found" | none |

**Projects:** list + detail pane on the home screen. Each project can also have a
full case-study page (`/projects/<slug>`), which uses normal scrolling.
Unfilled slots show as `Sealed`.

## 3. Visual language

- **Tokens:** raw palette `--ink #0B0B0C`, `--blood #8E1B1B`, `--blood-bright #C62828`, `--bone #EDE6D6`, `--ash #6B6660`.
  Themes map semantic vars (`--bg --fg --muted --accent --surface --surface-2 --line --grid`):
  - **RyoFallen (`ryofallen`):** `--bg` ink, `--fg` bone, `--muted #8F877D`, `--accent` blood-bright,
    `--surface #131011`, `--surface-2 #1B1617`.
  - **Light (`vessel`, cool grey):** `--bg #ECEEF2`, `--surface #FBFCFD`, `--surface-2 #F3F5F8`, `--fg #10131A`,
    `--muted #565C69`, `--accent #B0221F`, `--grid rgba(30,45,80,.06)`, `--line rgba(16,19,26,.14)`.
    `--blood` is no longer the light-theme accent.
  - Derived per mode: `--panel-bg`, `--hair`, `--tint`, `--accent-tint`, `--metric-ink`, `--on-accent`,
    `--accent-text` (small red text; RyoFallen `#EF5350` because blood-bright is < 4.5:1 on near-black).
  - Shape/motion tokens: `--radius-panel` (16–18px), `--radius-ctl` (~12px), `--radius-pill` (999px),
    `--ease-soft` (soft ease-out), `--shadow-1` / `--shadow-2` (elevation, per mode).
- **Type:** Chakra Petch (display), IBM Plex Sans (body), IBM Plex Mono (data/labels),
  Yuji Syuku (kanji only).
- **Primitives:** rounded `.panel` (`--radius-panel`) with elevation shadows and a faint tonal
  surface gradient, rounded buttons (`--radius-ctl`), pill tags, softened `.brackets` corner
  marks, 32px grid background, scanlines (RyoFallen). Uppercase mono is kept for small kicker/HUD
  labels only; other text uses normal case (exceptions: the Identity headline and the
  containment alert stay uppercase). RyoFallen scanlines sit behind the panels, never over text.
- **Rule:** machine = precise (mono kickers, HUD grid, tabular numbers), curse = organic (brush
  kanji, ink, slash). Soft geometry and neutral elevation; no glow, no glassmorphism.

## 4. Tech

- **Astro** (static), TypeScript, plain CSS with custom properties (no Tailwind)
- **Content collections:** `src/content/projects/*.md`. Frontmatter: `order`, `name`, `year`,
  `labelVessel`, `status`, `summary`, `points[]`, `tags[]`, `repo?`, `live?`.
  Markdown body = case study page.
- **Interactivity:** small vanilla scripts in components (theme switch, project list, ticker, clock).
  No UI framework.
- **Contact:** Web3Forms / Formspree, `mailto:` fallback
- **Hosting:** Vercel or Netlify (static)
- **Quality bar:** Lighthouse ≥ 95; keyboard navigable (↑↓ in project list); reduced-motion respected.

## 5. Visual assets

- Portrait: illustrated (ink/manga style) from Burak's photo with GPT image via Codex; one clean image,
  same in both themes, no face markings. Source `src/assets/portrait.png` (Astro `<Image>` → WebP).
- Textures / wordmark: **ChatGPT** (transparent PNGs).
- Raw files in `assets-raw/`; optimized via Astro `<Image>`.

## 6. Out of scope (v1)

Blog, CMS, i18n (TR/EN later), 3D/WebGL, sound.

## 7. Open questions

- [ ] Domain Expansion name (currently "Infinite Routes")
- [ ] Remaining projects / experience entries (university placeholder)
- [ ] Domain name (ryofallen.dev?)
- [ ] CV PDF, LinkedIn URL, email
