import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleDownloadJobInvoice } from '@/features/jobs/server/downloadJobInvoiceHandler';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string; invoiceId: string }> },
) {
  const { jobId, invoiceId } = await params;
  return handleDownloadJobInvoice(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    jobId,
    invoiceId,
  );
}
