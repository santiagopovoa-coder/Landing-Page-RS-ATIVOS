import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIAS } from './lib/categorias';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string().max(200),
    categoria: z.enum(CATEGORIAS),
    data: z.coerce.date(),
    autor: z.string().default('RS ATIVOS'),
    rascunho: z.boolean().default(false),
  }),
});

export const collections = { insights };
