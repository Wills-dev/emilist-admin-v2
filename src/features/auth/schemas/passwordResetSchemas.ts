import { z } from 'zod';
import { emailSchema, newPasswordSchema, otpSchema } from './authSchemas';
export const resetTokenSchema = z
  .string()
  .min(1)
  .max(3500)
  .regex(/^[^\s/\\]+$/)
  .refine((value) => !['.', '..'].includes(value));
export const passwordResetSchemas = {
  request: z.object({ email: emailSchema }),
  validate: z.object({ token: resetTokenSchema.optional() }),
  'verify-authenticator': z.object({ code: otpSchema, flowId: z.uuid() }),
  complete: newPasswordSchema.and(
    z.object({
      flowId: z.uuid(),
      password: z.string().max(1024),
      confirmPassword: z.string().max(1024),
    }),
  ),
};
export type PasswordResetAction = keyof typeof passwordResetSchemas;
export type PasswordResetPayload =
  | { email: string }
  | { token?: string }
  | { code: string; flowId: string }
  | { password: string; confirmPassword: string; flowId: string };
