import { z } from 'zod';
import { PAYMENT_CURRENCIES } from './paymentSummaryFilters';
const basePaymentFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  search: z.string().trim().max(200).default(''),
  status: z.string().trim().max(100).default(''),
  type: z.string().trim().max(100).default(''),
  paymentMethod: z.string().trim().max(100).default(''),
  serviceType: z.string().trim().max(100).default(''),
  currency: z.enum(PAYMENT_CURRENCIES).optional(),
  startDate: z.iso.date().optional(),
  endDate: z.iso.date().optional(),
});
export const paymentFiltersSchema = basePaymentFiltersSchema.refine(
  ({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate,
  { message: 'Choose an ordered date interval.' },
);
export type PaymentFilters = z.infer<typeof paymentFiltersSchema>;

export const withdrawalFiltersSchema = basePaymentFiltersSchema
  .pick({
    page: true,
    limit: true,
    search: true,
    status: true,
    currency: true,
    startDate: true,
    endDate: true,
  })
  .refine(
    ({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate,
    { message: 'Choose an ordered date interval.' },
  );
