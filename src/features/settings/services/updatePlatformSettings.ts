import { apiClient } from '@/lib/api/apiClient';
import {
  updatePlatformSettingsSchema,
  type UpdatePlatformSettings,
} from '@/features/settings/schemas/updatePlatformSettingsSchema';
export async function updatePlatformSettings(
  values: UpdatePlatformSettings,
  signal: AbortSignal,
) {
  await apiClient.patch<unknown>(
    '/api/admin/settings/platform',
    updatePlatformSettingsSchema.parse(values),
    { signal },
  );
}
