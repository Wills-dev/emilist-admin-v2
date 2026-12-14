import { z } from 'zod';
export const customerSuspensionSchema = z.object({
  type: z.enum(['temporary', 'permanent']),
  reason: z.string().trim().min(1, 'Select a reason.').max(100),
  context: z.string().trim().min(1, 'Enter supporting context.').max(1000),
  expiresAt: z.iso.datetime().optional(),
});
export const customerReactivationSchema = z.object({
  reason: z.string().trim().min(1, 'Enter a reason.').max(1000),
});
export type CustomerAccountAction = 'suspensions' | 'reactivate';
export type CustomerAccountPayload =
  | z.infer<typeof customerSuspensionSchema>
  | z.infer<typeof customerReactivationSchema>;
