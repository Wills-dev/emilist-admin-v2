import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleInitiateOrderReturn } from '@/features/materials/server/initiateOrderReturnHandler';
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;
  return handleInitiateOrderReturn(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    orderId,
  );
}
