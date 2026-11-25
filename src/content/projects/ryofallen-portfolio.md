---
order: 5
name: RyoFallen Portfolio
year: "2026"
labelVessel: Web
status: wip
summary: This site. A single-screen dashboard portfolio built with Astro and plain CSS, with a light theme and a RyoFallen dark theme that share identical content.
points:
  - Static Astro site with content collections; each project is one Markdown file with a typed schema
  - Desktop layout fits exactly one screen; panels scroll internally, mobile stacks normally
  - Light / dark theme resolved before first paint, following the OS preference, with an animated switch
  - Accessibility checked against WCAG contrast (4.5:1 for text), keyboard navigation and reduced motion
tags: [Astro, TypeScript, CSS, Zod]
repo: https://github.com/RyoFallen/ryofallen-portfolio
---

## The problem

I wanted a portfolio that a recruiter can scan in under a minute, without it looking like a template.
Everything important (who I am, what I build, the numbers behind my projects) had to fit on one
screen.

## Approach

- **Astro, no UI framework.** The site is static HTML with a few small vanilla scripts (project list,
  theme switch, clock), so it loads fast and has almost no JavaScript.
- **Content collections.** Each project is a Markdown file validated by a Zod schema. The frontmatter
  feeds the dashboard; the body becomes the case-study page. Headline metrics are a typed field, so the
  numbers on the dashboard come from the same source as the case study.
- **One-screen layout.** On desktop the page is exactly `100dvh` and never scrolls; only panels do.
  Below 1024×600 the same HTML stacks into a normal scrolling page.
- **Two themes, one copy.** A light theme and a dark "RyoFallen" theme share all text. The theme is set
  by an inline script before first paint (stored choice, then OS preference), so there is no flash.
  The switch uses the View Transitions API with a circular reveal; reduced motion swaps instantly.
- **Design tokens.** Colours, radii, shadows and easing are CSS custom properties, mapped per theme in
  one place.

## Quality checks

- Text contrast of at least 4.5:1 in both themes, verified for every text token.
- Keyboard navigation (arrow keys in the project list, visible focus rings).
- No document scroll at 1024×600; no horizontal scroll on mobile.

## Stack

Astro, TypeScript, plain CSS, Zod (content schema), Astro `<Image>` for responsive WebP.
