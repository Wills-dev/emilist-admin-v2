import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleProductModeration } from '@/features/materials/server/productModerationHandler';
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> },
) {
  const { productId } = await context.params;
  return handleProductModeration(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    productId,
    'delist',
  );
}
