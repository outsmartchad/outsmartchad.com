import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    /** Exact publication date in YYYY-MM-DD format (no timezone drift). */
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use exact YYYY-MM-DD date format'),
    /** Optional updated date in YYYY-MM-DD format. */
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    summary: z.string(),
    /** Primary quiet category tag shown in homepage & archive tables. */
    category: z.string(),
    tags: z.array(z.string()).default([]),
    epigraph: z.string().optional(),
    epigraphSource: z.string().optional(),
    plateCaption: z.string().optional(),
    featured: z.boolean().default(false),
    pinned: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };
