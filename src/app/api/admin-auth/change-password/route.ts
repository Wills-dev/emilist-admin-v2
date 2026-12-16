import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleChangePassword } from '@/features/auth/server/changePasswordHandler';
export async function PATCH(request: NextRequest) {
  return handleChangePassword(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
