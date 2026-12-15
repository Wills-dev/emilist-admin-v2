import { apiClient } from '@/lib/api/apiClient';
import {
  updateSubscriptionPlansSchema,
  type UpdateSubscriptionPlans,
} from '@/features/settings/schemas/updateSubscriptionPlansSchema';
export async function updateSubscriptionPlans(
  values: UpdateSubscriptionPlans,
  signal: AbortSignal,
) {
  await apiClient.patch<unknown>(
    '/api/admin/settings/subscriptions',
    updateSubscriptionPlansSchema.parse(values),
    { signal },
  );
}
