# Orchestrated UI experiment: result

Branch `experiment/orchestrated-ui` (not merged). Decisions and rationale: `DECISIONS.md`.
Screenshots: `before/` and `after/` (vessel and ryofallen, 1440x900 and 390x844; mobile also full page). Script: `shoot.mjs`.

| Unit | Scope | Review rounds | Verdict |
|---|---|---|---|
| U1 | Shell, sysbar, tokens, focus contrast | 1 | accepted |
| U2 | Projects: mobile rail, metric tiles, sticky links, roving keyboard focus, ARIA tabs | 1 | accepted (7 implementer deviations approved) |
| U3 | Portrait reticle and decode fix, contact field states | 1 | fix: dark radial backdrop read as glow, side ticks off-centre (both fixed) |
| U4 | Case-study typography (Plex Sans 600, h2 rules, pre border) | 1 | accepted |
| U5 | Identity kanji column, readout alignment, compact skills | 1 | accepted (kanji gutter deviation approved) |

Final checks: `npm run build` ok, `npx astro check` 0 errors / 0 warnings; desktop 1440x900 scrollHeight 900 in both themes; keyboard suite (project list arrows/Home/End, tabs, focus rings) passes; theme toggle reachable by Tab and switches with Enter, with and without reduced motion.

Still open (from the design lead's final review):
- Finding 3, partly: SmartRoute detail still scrolls internally below the links at 1440x900; skills panel saved 18px, not the predicted 45-55px.
- Finding 6, partly: empty headroom above the portrait at 1440x900 (kept on purpose to avoid cropping at 1024x600).
- Finding 9, partly: at 1024-1280px the narrower left column makes the Identity panel scroll internally more (1024x768: 133px), pushing the CV/GitHub buttons below its fold.
- Kanji size steps at the 1280px breakpoint; between ~1281 and 1310px on tall screens it can graze "OPTIMIZES" by a few pixels.
