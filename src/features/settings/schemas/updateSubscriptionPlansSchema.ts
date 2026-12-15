import { z } from 'zod';
export const updateSubscriptionPlansSchema = z
  .object({
    plans: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(100),
          price: z.number().finite().nonnegative(),
          isActive: z.boolean(),
        }),
      )
      .min(1)
      .max(100),
  })
  .refine(
    ({ plans }) =>
      new Set(plans.map((plan) => plan.name)).size === plans.length,
    { path: ['plans'], message: 'Each plan must appear only once.' },
  );
export type UpdateSubscriptionPlans = z.infer<
  typeof updateSubscriptionPlansSchema
>;
