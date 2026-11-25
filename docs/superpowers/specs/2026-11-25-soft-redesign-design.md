# Soft redesign — design (short)

Date: 2026-11-25 · Status: awaiting approval

## Intent

Burak finds the current look too sharp and harsh: chamfered corners, hard 1px lines and a flat, matte
structure. The light (Vessel) palette also looks dated ("eski kâğıt"). Goal: a smoother, softer look
**without changing the concept** — still a dual-mode cursed-HUD single-screen dashboard, same content,
same layout, same fonts.

## Goals

- Rounded geometry everywhere the chamfers/brackets are now (panels, buttons, tags, metric tiles).
- Depth instead of matte: soft elevation shadows and a faint top-to-bottom tonal gradient on surfaces
  replace most hard 1px borders.
- Calmer type: uppercase mono kept only for small kicker/HUD labels; panel heads, tags and buttons
  use normal case with tighter tracking.
- Smoother motion: replace the abrupt `--ease-cut` on UI transitions with a soft ease-out.
- New Vessel palette ("Soğuk gri", chosen from mockups):
  `--bg #ECEEF2`, surfaces `#FBFCFD → #F3F5F8`, `--fg #10131A`, `--muted #565C69`,
  `--accent #B0221F`, grid `rgba(30,45,80,.06)`, neutral cool shadows `rgba(20,30,55,…)`.

## Non-goals

- Glassmorphism / backdrop blur (explicitly rejected).
- Fallen (dark) palette colours — unchanged. Fallen only receives the new geometry, depth and type rules.
- Fonts (Chakra Petch, IBM Plex, Yuji Syuku stay), layout/grid, content, components' structure.

## Anti-goals (failure even if it "works")

- Glow / coloured halos (spec rule stays: neutral elevation only).
- Losing the HUD identity — it must not read as a generic rounded SaaS app (that was option C).
- Breaking the desktop no-page-scroll rule at ≥1024×600, or contrast below 4.5:1 for text.

## Approaches considered (picked in conversation via mockups)

| Option | What | Verdict |
|---|---|---|
| A · Rounded geometry only | radius + pill tags, colours and flat surfaces unchanged | Fixes corners, leaves the "matte/hard" feel |
| **B · Rounded geometry + depth** | radius, soft shadows + tonal surfaces, calmer type, HUD font kept | **Picked** — fixes both complaints, keeps concept |
| C · Full soft re-skin | B + rounded font (Sora), pills, bigger radii | Rejected — loses HUD feel |

Palette options for Vessel: neutral white, **cool grey (picked)**, warm stone.
Reference mockups: `.superpowers/brainstorm/*/content/soft-style.html`, `light-palette.html`.

## Decided how

- All changes live in `src/styles/global.css` (tokens in §1–2, primitives in §4, then panel rules).
  Component markup changes only where a style hook is missing.
- Remove `clip-path` chamfers on `.panel`/`.btn` and the `.panel::before` notch line; replace with
  `border-radius` (~16–18px panels, ~12px buttons/tiles, pill tags).
- `.brackets` corner marks: soften or drop where they read as hard edges (builder's call per use).
- Update `docs/spec.md` §3 "Visual language" to the new rules (soft geometry, neutral elevation, new
  Vessel tokens) so spec and code agree.

## Left to the builder

- Exact radii, shadow stacks and easing curve values (match the mockup B feel).
- Whether Fallen scanlines / slash animation / mode-switch markings need tuning to sit well with the
  rounded shapes (keep them — they are concept — but they may be softened).
- Mobile/stacked layout radii and spacing.
