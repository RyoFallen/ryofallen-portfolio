# Light / RyoFallen dark theme — design (short)

Date: 2026-11-25 · Status: approved by Burak 2026-11-25

## Intent

The two modes stop being "same facts, different lore labels". They become an ordinary light/dark
theme pair with **identical content**. The dark theme is named **RyoFallen** and keeps the visual
personality; the light theme keeps its current look. Recruiters see the same text whichever theme
they land on.

## Goals

- One set of copy: every label is today's Vessel text, in both themes. All Fallen-only copy goes
  (`f` values in `src/data/site.ts`, `f=` props on `<L>`, Fallen ticker, Fallen readout values,
  "Cursed fingers", "Seal vow", "Infinite Search", etc.).
- Themes: light = `vessel` (cool grey, unchanged). Dark = **`ryofallen`** (today's Fallen colours,
  unchanged) — rename the mode value `fallen` → `ryofallen` in code, CSS selectors and docs.
- Dark-only visual details stay: red grid, scanlines (behind panels), vertical kanji, `SYS://RYOFALLEN`
  in the system bar (light shows `SYS://BURAK`), the fluctuating energy bar (light shows
  "Thesis · In progress"), slash animation on project select.
- Toggle: replace the "Release ▸ / Contain ▸" text button with an icon button — moon in light,
  sun in dark — with `aria-label` ("Switch to dark theme" / "Switch to light theme") and
  `aria-pressed`.
- Animation unchanged: markings trace in → alert (`呪 Containment breach` / `封 Containment restored`)
  → circular reveal from the button → markings recede. Reduced motion: instant swap.
- First visit follows `prefers-color-scheme`; an explicit choice is stored (`localStorage rf-mode`)
  and wins afterwards. `?mode=vessel|ryofallen` still overrides; typing `sukuna` still switches to dark.

## Non-goals

- No colour, layout, font or soft-geometry changes (the soft redesign stays as approved).
- No new content.

## Anti-goals

- Any text that differs between themes (beyond the system-bar name/meter listed above).
- A flash of the wrong theme on load (theme must still be resolved in the inline `<head>` script).
- Breaking old links/state: `?mode=fallen` and a stored `fallen` must map to `ryofallen`.

## Approaches considered

| Option | What | Verdict |
|---|---|---|
| a · Plain dark mode | drop all Sukuna flavour, easter egg and alert | Rejected — loses the RyoFallen identity |
| **b · Same content, dark keeps visual flavour** | identical copy, dark theme keeps texture/kanji/alert, named RyoFallen | **Picked** |
| c · Keep lore labels | only swap the button for an icon | Rejected — contradicts "same content" |

(An earlier idea — Vessel = profile, Fallen = projects only — was dropped by Burak in favour of this.)

## Decided how

- `src/components/L.astro` can be removed or reduced to plain text; components render the Vessel
  string directly. `site.ts` keeps its exported names; `{ v, f }` objects may collapse to strings
  (builder's call, keep shapes consistent across all importers).
- Mode switch logic in `src/components/ModeSwitch.astro`, head script in `src/layouts/Base.astro`,
  toggle in `src/components/SysBar.astro`; CSS mode selectors in `src/styles/global.css`.
- Icons: inline SVG (sun / moon), `currentColor`, no icon library.
- Update `docs/spec.md` §1 (core concept), §2 panel table (single label column) and §3 mode names.

## Left to the builder

- Exact icon drawing and button size (must stay within the 46px system bar, visible focus ring).
- Whether the visibility helper classes keep the names `.v` / `.f` or get renamed (e.g. `.rf`) —
  consistent everywhere.
