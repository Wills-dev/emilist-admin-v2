import { apiClient } from '@/lib/api/apiClient';
import {
  customerSuspensionSchema,
  customerPasswordResetSchema,
  customerMessageSchema,
  customerReactivationSchema,
  type CustomerAccountAction,
  type CustomerAccountPayload,
} from '@/features/customers/schemas/customerAccountActionSchema';
export async function submitCustomerAccountAction(
  id: string,
  action: CustomerAccountAction,
  body: CustomerAccountPayload,
  signal: AbortSignal,
) {
  const payload = (
    action === 'messages'
      ? customerMessageSchema
      : action === 'password-reset'
        ? customerPasswordResetSchema
        : action === 'suspensions'
          ? customerSuspensionSchema
          : customerReactivationSchema
  ).parse(body);
  await apiClient.post<unknown>(
    `/api/admin/customers/${encodeURIComponent(id)}/${action}`,
    payload,
    { signal },
  );
}
