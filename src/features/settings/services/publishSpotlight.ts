import { apiClient } from '@/lib/api/apiClient';
import {
  publishSpotlightSchema,
  type PublishSpotlight,
} from '@/features/settings/schemas/publishSpotlightSchema';
export async function publishSpotlight(
  values: PublishSpotlight,
  signal: AbortSignal,
) {
  await apiClient.put<unknown>(
    '/api/admin/settings/spotlight',
    publishSpotlightSchema.parse(values),
    { signal },
  );
}
