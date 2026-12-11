import { z } from 'zod';
// Confirmed return request payload; local limits bound input and request size.
export const orderReturnSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Enter a reason for the return.')
    .max(1000, 'Keep the reason within 1,000 characters.'),
});

export type OrderReturnBody = z.infer<typeof orderReturnSchema>;
