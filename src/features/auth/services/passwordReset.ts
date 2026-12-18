import { ApiError } from '@/lib/api/apiError';
import { apiClient } from '@/lib/api/apiClient';
import type {
  PasswordResetAction,
  PasswordResetPayload,
} from '@/features/auth/schemas/passwordResetSchemas';
export async function passwordReset(
  action: PasswordResetAction,
  payload: PasswordResetPayload,
  signal: AbortSignal,
) {
  try {
    const response = await apiClient.post<{
      phase?: 'verify' | 'password' | 'complete';
      flowId?: string;
    }>(`/api/admin-auth/password-reset/${action}`, payload, { signal });
    return response.data;
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      ['network', 'timeout', 'server', 'cancelled'].includes(error.code)
    )
      throw error;
    const message =
      error.status === 429
        ? 'Too many attempts. Wait before trying again.'
        : error.status === 409
          ? 'This recovery may have changed in another tab, or the password was rejected. Reopen your reset link and use a password you have not used recently.'
          : [401, 404, 410].includes(error.status ?? 0)
            ? 'The reset link or authorization is invalid or expired. Request a new link.'
            : action === 'complete'
              ? 'Unable to reset the password. Meet all requirements and do not reuse your last five passwords.'
              : action === 'verify-authenticator'
                ? 'Unable to verify. Enter the current code from your authenticator app.'
                : 'Unable to complete recovery. Check the fields and try again.';
    throw new ApiError(message, error.code, error.status);
  }
}
