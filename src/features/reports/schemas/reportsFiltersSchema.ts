import { z } from 'zod';
export const reportsFiltersSchema = z
  .object({
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
  })
  .refine(
    ({ startDate, endDate }) =>
      (!startDate && !endDate) ||
      (!!startDate && !!endDate && startDate <= endDate),
    { message: 'Choose a complete, ordered date interval.' },
  );
export type ReportsFilters = z.infer<typeof reportsFiltersSchema>;
