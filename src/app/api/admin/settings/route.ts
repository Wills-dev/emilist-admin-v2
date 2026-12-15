import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetSettings } from '@/features/settings/server/getSettingsHandler';
export async function GET(request: NextRequest) {
  return handleGetSettings(request, request.cookies.get(SESSION_COOKIE)?.value);
}
