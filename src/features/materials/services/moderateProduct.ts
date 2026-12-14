import { apiClient } from '@/lib/api/apiClient';
import type { ProductModerationAction } from '@/features/materials/schemas/productModerationSchema';
export async function moderateProduct(
  id: string,
  action: ProductModerationAction,
  reason?: string,
) {
  await apiClient.post<unknown>(
    `/api/admin/materials/products/${encodeURIComponent(id)}/${action}`,
    action === 'delist' && reason ? { reason } : {},
  );
}
