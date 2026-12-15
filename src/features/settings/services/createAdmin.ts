import { apiClient } from '@/lib/api/apiClient';
import {
  createAdminSchema,
  type CreateAdmin,
} from '@/features/settings/schemas/createAdminSchema';
export async function createAdmin(values: CreateAdmin, signal: AbortSignal) {
  await apiClient.post<unknown>(
    '/api/admin/create-admin',
    createAdminSchema.parse(values),
    { signal },
  );
}
