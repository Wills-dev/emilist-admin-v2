import { z } from 'zod';
export const customerJobsFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: z.string().trim().max(200).default(''),
  status: z.string().trim().max(100).default(''),
});
export type CustomerJobsFilters = z.infer<typeof customerJobsFiltersSchema>;
