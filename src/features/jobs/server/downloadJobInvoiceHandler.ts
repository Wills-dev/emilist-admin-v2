import 'server-only';
import type { NextRequest } from 'next/server';
import { handleDownloadJobDocument } from './downloadJobDocumentHandler';
export function handleDownloadJobInvoice(
  request: NextRequest,
  token: string | undefined,
  jobId: string,
  invoiceId: string,
) {
  return handleDownloadJobDocument(request, token, jobId, invoiceId, 'invoice');
}
