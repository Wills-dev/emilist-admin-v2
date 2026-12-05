import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleDownloadJobDocument } from '@/features/jobs/server/downloadJobDocumentHandler';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string; paymentId: string }> },
) {
  const { jobId, paymentId } = await params;
  return handleDownloadJobDocument(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    jobId,
    paymentId,
    'receipt',
  );
}
