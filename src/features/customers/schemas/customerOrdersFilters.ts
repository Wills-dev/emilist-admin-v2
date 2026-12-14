import { customerJobsFiltersSchema } from './customerJobsFilters';
export const customerOrdersFiltersSchema = customerJobsFiltersSchema.omit({
  search: true,
});
export type CustomerOrdersFilters = import('zod').z.infer<
  typeof customerOrdersFiltersSchema
>;
