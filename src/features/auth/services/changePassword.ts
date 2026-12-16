import { apiClient } from '@/lib/api/apiClient';
import type { ChangePasswordRequest } from '@/features/auth/schemas/changePasswordRequestSchema';
export async function changePassword(
  values: ChangePasswordRequest,
  signal: AbortSignal,
) {
  await apiClient.patch<unknown>('/api/admin-auth/change-password', values, {
    signal,
  });
}
