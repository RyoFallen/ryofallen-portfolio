import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each project = one Markdown file in src/content/projects.
// Frontmatter feeds the dashboard; the Markdown body is the case-study page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    year: z.string(),
    labelVessel: z.string(), // e.g. "Thesis"
    status: z.enum(['live', 'wip', 'archived']).default('live'),
    summary: z.string(),
    points: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    // Optional headline numbers (0-4), e.g. { value: "22.6%", label: "cheaper than baseline" }.
    // Facts: identical in both modes.
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).max(4).default([]),
    repo: z.url().optional(),
    live: z.url().optional(),
  }),
});

export const collections = { projects };
