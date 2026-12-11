import { z } from 'zod';
export const materialOrdersFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: z.string().trim().max(200).default(''),
  deliveryStatus: z.string().trim().max(100).default(''),
  paymentStatus: z.string().trim().max(100).default(''),
});
export type MaterialOrdersFilters = z.infer<typeof materialOrdersFiltersSchema>;

export const materialOrderDetailsFiltersSchema = materialOrdersFiltersSchema
  .pick({ page: true, limit: true, search: true })
  .extend({ productId: z.string().trim().max(200).default('') });
export type MaterialOrderDetailsFilters = z.infer<
  typeof materialOrderDetailsFiltersSchema
>;
