import { z } from 'zod';
export const customerFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: z.string().trim().max(200).default(''),
  status: z.string().trim().max(100).default(''),
  kyc: z.string().trim().max(100).default(''),
  type: z.string().trim().max(100).default(''),
  profileComplete: z.string().trim().max(100).default(''),
});
export type CustomerFilters = z.infer<typeof customerFiltersSchema>;
