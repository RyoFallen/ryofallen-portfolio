# RyoFallen Portfolio

Sukuna-themed "cursed HUD" portfolio. Single-screen dashboard, dual mode (Vessel / Fallen).
Spec: `docs/spec.md`. Approved design prototype: `prototype/style-tile-v3-dashboard.html`.

## Where things live

- `src/styles/global.css`: all styling. Tokens + theme mapping at the top (`[data-mode="vessel"|"ryofallen"]`).
- `src/data/site.ts`: profile, skills, experience, ticker text (everything except projects).
- `src/content/projects/*.md`: one file per project; frontmatter feeds the dashboard, body = case study page.
- `src/components/ModeSwitch.astro`: theme switch animation (light ↔ RyoFallen dark) + `sukuna` shortcut. Elements with `[data-mode-toggle]` trigger it.

## Conventions

- Plain CSS, no Tailwind, no UI framework. Small vanilla `<script>`s inside components.
- Copy is identical in both themes; render strings directly. `.v` / `.f` classes only for the system-bar name/meter/status and purely visual dark-only details.
- Original art only. No official JJK assets or character likeness.
- Soft geometry + neutral elevation, no glow, no glassmorphism. Respect `prefers-reduced-motion`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

<!-- orchestrate:start -->
Orchestration is enabled for this project: for any non-trivial multi-step task, follow the `orchestrate` skill. Trivial single-file edits are done directly.
<!-- orchestrate:end -->
