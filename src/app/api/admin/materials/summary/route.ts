import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetMaterialSummary } from '@/features/materials/server/getMaterialSummaryHandler';
export function GET(request: NextRequest) {
  return handleGetMaterialSummary(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
