import { z } from 'astro/zod';

export const ccTechnologySchema = z.object({
  id: z.string(),
  icon: z.string(),
});

export type CCTechnology = z.infer<typeof ccTechnologySchema>;
