import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialOrders } from '@/features/materials/server/getMaterialOrdersHandler';
export function GET(request: NextRequest) {
  return handleGetMaterialOrders(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
