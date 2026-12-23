import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    caption: z.string(),
    stack: z.array(z.string()),
    live: z.url().optional(),
    code: z.url().optional(),
  }),
});

export const collections = { projects };
