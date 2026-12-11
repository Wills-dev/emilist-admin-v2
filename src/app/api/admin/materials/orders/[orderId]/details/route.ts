import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialCollection } from '@/features/materials/server/getMaterialCollectionHandler';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;
  return handleGetMaterialCollection(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    'orders',
    orderId,
  );
}
