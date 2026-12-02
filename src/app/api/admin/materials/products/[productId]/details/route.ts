import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialProducts } from '@/features/materials/server/getMaterialProductsHandler';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  return handleGetMaterialProducts(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    (await params).productId,
  );
}
