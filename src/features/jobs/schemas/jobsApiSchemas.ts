import { z } from 'zod';

export const jobsFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: z.string().max(200).default(''),
  status: z.string().max(100).default(''),
});

export type JobsFilters = z.infer<typeof jobsFiltersSchema>;

export const jobApplicantsFiltersSchema = jobsFiltersSchema.omit({
  search: true,
});
export type JobApplicantsFilters = z.infer<typeof jobApplicantsFiltersSchema>;
