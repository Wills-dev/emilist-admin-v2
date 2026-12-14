import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleCustomerAccountAction } from '@/features/customers/server/customerAccountActionHandler';
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ customerId: string }> },
) {
  const { customerId } = await context.params;
  return handleCustomerAccountAction(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    customerId,
    'password-reset',
  );
}
