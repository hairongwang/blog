import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const bookmarks = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/bookmarks' }),
  schema: z.object({
    title: z.string(),
    url: z.string().url(),
    author: z.string(),
    source: z.string(),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
    note: z.string().optional(),
  }),
});

export const collections = { blog, bookmarks };
