import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialCollection } from '@/features/materials/server/getMaterialCollectionHandler';
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> },
) {
  const { productId } = await context.params;
  return handleGetMaterialCollection(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    'products',
    productId,
    true,
  );
}
