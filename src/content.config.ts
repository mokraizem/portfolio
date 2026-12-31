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
    scene: z.enum(['house', 'market', 'saleroom', 'van', 'pulse', 'bowl', 'window']),
    sceneAlt: z.string(),
    // Buttons that do the same as the mouse. `call` is a method of the scene.
    actions: z.array(z.object({ label: z.string(), call: z.string() })),
    // Mohammed's own part in the project, in his words.
    mine: z.string().optional(),
  }),
});

export const collections = { projects };
