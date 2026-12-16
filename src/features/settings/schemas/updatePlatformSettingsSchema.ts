import { z } from 'zod';
const amount = z.number().finite().nonnegative();
export const updatePlatformSettingsSchema = z
  .object({
    vat: amount.max(100).optional(),
    platformCommissionPercent: amount.max(100).optional(),
    withdrawalCurrency: z.enum(['NGN', 'GBP', 'USD', 'EUR']).optional(),
    minimumWithdrawalAmount: amount.optional(),
    maximumWithdrawalAmount: amount.optional(),
    minimumDepositAmount: amount.optional(),
    costPerClick: amount.optional(),
    costPerDay: amount.optional(),
    certificateVerificationPrice: amount.optional(),
    userVerificationPrice: amount.optional(),
    businessVerificationPrice: amount.optional(),
    email: z.email('Enter a valid support email.').max(254).optional(),
  })
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: 'Change at least one field.',
  })
  .refine(
    (value) =>
      value.minimumWithdrawalAmount === undefined ||
      value.maximumWithdrawalAmount === undefined ||
      value.maximumWithdrawalAmount >= value.minimumWithdrawalAmount,
    {
      path: ['maximumWithdrawalAmount'],
      message: 'Maximum withdrawal must be at least the minimum.',
    },
  );
export type UpdatePlatformSettings = z.infer<
  typeof updatePlatformSettingsSchema
>;
