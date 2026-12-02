import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialProducts } from '@/features/materials/server/getMaterialProductsHandler';

export function GET(request: NextRequest) {
  return handleGetMaterialProducts(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
