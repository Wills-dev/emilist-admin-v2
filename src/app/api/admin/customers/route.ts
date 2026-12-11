import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetCustomers } from '@/features/customers/server/getCustomersHandler';
export function GET(request: NextRequest) {
  return handleGetCustomers(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
