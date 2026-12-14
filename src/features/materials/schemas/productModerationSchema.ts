import { z } from 'zod';
export const productModerationSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(1000, 'Keep the reason under 1,000 characters.')
    .optional(),
});
export type ProductModerationAction = 'list' | 'delist';
