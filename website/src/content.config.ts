import { file, glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';

import {
  ccAuthorSchema,
  ccPostSchema,
  ccProjectSchema,
  ccTechnologySchema,
} from './types/cc';

const authors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './content/authors' }),
  schema: ccAuthorSchema,
});

const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '**/*.{md,mdx}' }),
  schema: ccPostSchema,
});

const technologies = defineCollection({
  loader: file('./content/technologies.json'),
  schema: ccTechnologySchema,
});

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ccProjectSchema,
});

export const collections = { authors, posts, technologies, projects };
