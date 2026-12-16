import { z } from 'zod';
export const adminProfileFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  hours: z.coerce.number().int().min(1).optional(),
});
export type AdminProfileFilters = z.infer<typeof adminProfileFiltersSchema>;
