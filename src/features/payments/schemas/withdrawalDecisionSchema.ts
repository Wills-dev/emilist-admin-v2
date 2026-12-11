import { z } from 'zod';
export const withdrawalDecisionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Enter a reason.')
    .max(1000, 'Keep the reason under 1,000 characters.'),
});
export type WithdrawalDecision = 'approve' | 'decline';
