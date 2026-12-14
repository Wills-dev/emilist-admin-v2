import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetCustomerSales } from '@/features/customers/server/getCustomerDetailsHandler';
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ customerId: string }> },
) {
  const { customerId } = await context.params;
  return handleGetCustomerSales(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    customerId,
  );
}
