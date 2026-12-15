import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleExportReports } from '@/features/reports/server/exportReportsHandler';
export async function POST(request: NextRequest) {
  return handleExportReports(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
