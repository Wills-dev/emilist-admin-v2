import { z } from 'zod';
import { customerJobsFiltersSchema } from './customerJobsFilters';
export const customerTransactionsFiltersSchema =
  customerJobsFiltersSchema.extend({
    type: z.string().trim().max(100).default(''),
  });
export type CustomerTransactionsFilters = z.infer<
  typeof customerTransactionsFiltersSchema
>;
