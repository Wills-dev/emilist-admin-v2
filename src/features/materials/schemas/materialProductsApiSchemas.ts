import { z } from 'zod';

const filterText = z.string().trim().max(200).default('');
export const materialProductsFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: filterText,
  status: filterText.transform((value) => (value === 'all' ? '' : value)),
  category: filterText,
  merchantId: z
    .union([z.literal(''), z.string().regex(/^[a-fA-F0-9]{24}$/)])
    .default(''),
});

export type MaterialProductsFilters = z.infer<
  typeof materialProductsFiltersSchema
>;
