import { z } from 'zod';
const userId = z
  .string()
  .min(1)
  .max(200)
  .refine(
    (value) => !['.', '..'].includes(value) && !/[\s/\\]/.test(value),
    'Choose a valid customer.',
  );
export const publishSpotlightSchema = z.object({
  expertUserId: userId,
  merchantUserId: userId,
});
export type PublishSpotlight = z.infer<typeof publishSpotlightSchema>;
