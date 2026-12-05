import { z } from 'astro/zod';
import { reference } from 'astro:content';

export const ccPostSchema = z.object({
  public: z.boolean(),
  author: reference('authors'),
  title: z.string(),
  description: z.string(),
  category: z.enum(['announcement', 'release', 'other']),
  tags: z.array(z.string()).optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date().optional(),
});

export type CCPost = z.infer<typeof ccPostSchema>;
