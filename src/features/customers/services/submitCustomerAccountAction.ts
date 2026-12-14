import { apiClient } from '@/lib/api/apiClient';
import {
  customerSuspensionSchema,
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
    action === 'suspensions'
      ? customerSuspensionSchema
      : customerReactivationSchema
  ).parse(body);
  await apiClient.post<unknown>(
    `/api/admin/customers/${encodeURIComponent(id)}/${action}`,
    payload,
    { signal },
  );
}
