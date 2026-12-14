import { customerJobsFiltersSchema } from './customerJobsFilters';
export const customerSubscriptionsFiltersSchema =
  customerJobsFiltersSchema.pick({ page: true, limit: true });
export type CustomerSubscriptionsFilters = import('zod').z.infer<
  typeof customerSubscriptionsFiltersSchema
>;
