import { z } from 'zod';

export const materialSummaryFiltersSchema = z
  .object({
    range: z.enum(['7d', '30d', '90d', '12m']).default('30d'),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
  })
  .refine(
    ({ startDate, endDate }) =>
      (!startDate && !endDate) ||
      (!!startDate && !!endDate && startDate <= endDate),
    { message: 'Choose a complete, ordered date interval.' },
  )
  .transform(({ range, startDate, endDate }) =>
    startDate && endDate ? { startDate, endDate } : { range },
  );
export type MaterialSummaryFilters = z.output<
  typeof materialSummaryFiltersSchema
>;
