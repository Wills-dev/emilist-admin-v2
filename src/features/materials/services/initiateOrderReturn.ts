import { apiClient } from '@/lib/api/apiClient';
import type { OrderReturnBody } from '@/features/materials/schemas/orderReturnSchema';
export async function initiateOrderReturn(
  orderId: string,
  body: OrderReturnBody,
  signal?: AbortSignal,
) {
  await apiClient.post<unknown>(
    `/api/admin/materials/orders/${encodeURIComponent(orderId)}/returns`,
    body,
    { signal },
  );
}
