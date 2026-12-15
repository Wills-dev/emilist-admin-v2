import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleSettingsMutation } from '@/features/settings/server/settingsMutationHandler';
export async function POST(request: NextRequest) {
  return handleSettingsMutation(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    'create-admin',
  );
}
