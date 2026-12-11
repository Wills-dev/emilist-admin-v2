import { z } from 'zod';
export const PAYMENT_CURRENCIES = ['NGN', 'GBP', 'USD', 'EUR'] as const;
export const paymentSummaryFiltersSchema = z.object({
  range: z.string().trim().min(1).max(50).optional(),
  currency: z.enum(PAYMENT_CURRENCIES).default('NGN'),
});
export type PaymentSummaryFilters = z.infer<typeof paymentSummaryFiltersSchema>;
