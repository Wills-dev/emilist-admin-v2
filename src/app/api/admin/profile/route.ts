import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetAdminProfile } from '@/features/profile/server/getAdminProfileHandler';
export async function GET(request: NextRequest) {
  return handleGetAdminProfile(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
