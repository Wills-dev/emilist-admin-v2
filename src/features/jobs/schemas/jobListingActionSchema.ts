import { z } from 'zod';
export const jobListingActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('approve_listing') }),
  z.object({
    action: z.literal('remove_listing'),
    reason: z
      .string()
      .trim()
      .min(1, 'Enter a reason.')
      .max(1000, 'Keep the reason under 1,000 characters.'),
  }),
]);
export type JobListingActionRequest = z.infer<typeof jobListingActionSchema>;
export type JobListingAction = JobListingActionRequest['action'];
