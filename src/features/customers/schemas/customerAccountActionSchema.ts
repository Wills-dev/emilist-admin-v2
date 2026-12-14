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
export const customerPasswordResetSchema = z.object({}).strict();
export const customerMessageSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, 'Enter a subject.')
    .max(200, 'Keep the subject within 200 characters.'),
  message: z
    .string()
    .trim()
    .min(1, 'Enter a message.')
    .max(1000, 'Keep the message within 1,000 characters.'),
});
export type CustomerMessage = z.infer<typeof customerMessageSchema>;
export type CustomerAccountAction =
  'suspensions' | 'reactivate' | 'password-reset' | 'messages';
export type CustomerAccountPayload =
  | z.infer<typeof customerSuspensionSchema>
  | z.infer<typeof customerReactivationSchema>
  | z.infer<typeof customerPasswordResetSchema>
  | CustomerMessage;
