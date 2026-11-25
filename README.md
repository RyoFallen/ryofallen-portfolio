# RyoFallen Portfolio

Personal portfolio of Burak Berk Yılmaz (RyoFallen): a single-screen dashboard built with Astro and
plain CSS, with a light theme and a RyoFallen dark theme that share identical content.

## Stack

- [Astro](https://astro.build) (static), TypeScript
- Plain CSS with custom properties (no framework)
- Content collections: one Markdown file per project in `src/content/projects/`

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npx astro check  # type and template checks
```

## Structure

- `src/data/site.ts`: profile, skills, experience, ticker
- `src/content/projects/*.md`: projects (frontmatter feeds the dashboard, body is the case study)
- `src/styles/global.css`: design tokens, theme mapping and all styles
- `docs/spec.md`: design spec
