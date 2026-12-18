import { z } from 'zod';
export const overviewFiltersSchema = z.object({
  range: z.string().trim().max(100).default(''),
});
