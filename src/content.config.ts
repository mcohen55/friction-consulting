import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const cases = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cases' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    section: z.enum(['ai', 'process']),
    kicker: z.string(),
    cardKicker: z.string(),
    summary: z.string(),
    description: z.string(),
    image: z.string(),
    imageAlt: z.string(),
    imagePosition: z.string().optional(),
    featured: z.boolean().default(false),
    glance: z.object({ problem: z.string(), done: z.string(), result: z.string() }),
    doneLabel: z.string().default('What was done'),
    tools: z.array(z.string()),
    takeaway: z.string(),
    demo: z.object({ label: z.string(), url: z.string(), note: z.string() }).optional(),
  }),
});

// Each approved recommendation is one JSON file. The /api/approve function
// commits new files here; the site rebuilds and shows them newest first.
const recommendations = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/recommendations' }),
  schema: z.object({
    text: z.string(),
    name: z.string().optional(),
    jobTitle: z.string().optional(),
    company: z.string().optional(),
    relationship: z.string().optional(),
    linkedin: z.string().optional(),
    date: z.string(),
  }),
});

export const collections = { cases, recommendations };
