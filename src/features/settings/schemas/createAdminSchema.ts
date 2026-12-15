import { z } from 'zod';
export const createAdminSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter a first name.').max(80),
  lastName: z.string().trim().min(1, 'Enter a last name.').max(80),
  email: z.email('Enter a valid email address.').max(254),
  mobile: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9 ()-]{5,29}$/, 'Enter a valid phone number.'),
  department: z.string().trim().min(1, 'Enter a department.').max(100),
  jobTitle: z.string().trim().min(1, 'Enter a job title.').max(100),
  role: z.literal('admin'),
});
export type CreateAdmin = z.infer<typeof createAdminSchema>;
