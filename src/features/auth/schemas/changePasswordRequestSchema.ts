import { z } from 'zod';
import { changePasswordSchema } from './changePasswordSchema';
export const changePasswordRequestSchema = z
  .object({
    currentPassword: z.string().min(1).max(1024),
    newPassword: z.string().min(1).max(1024),
    confirmPassword: z.string().min(1).max(1024),
  })
  .superRefine((values, context) => {
    const parsed = changePasswordSchema.safeParse({
      currentPassword: values.currentPassword,
      password: values.newPassword,
      confirmPassword: values.confirmPassword,
    });
    if (!parsed.success)
      for (const issue of parsed.error.issues)
        context.addIssue({
          code: 'custom',
          path: issue.path.map((key) =>
            key === 'password' ? 'newPassword' : key,
          ),
          message: issue.message,
        });
  });
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
