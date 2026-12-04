import { z } from 'astro/zod';

const nameSchema = z.object({
  hiragana: z.string(),
  kanji: z.string().optional(),
  romaji: z.string().optional(),
});

export const ccAuthorSchema = z.object({
  firstname: nameSchema,
  lastname: nameSchema,
  url: z.url(),
});

export type CCAuthor = z.infer<typeof ccAuthorSchema>;
