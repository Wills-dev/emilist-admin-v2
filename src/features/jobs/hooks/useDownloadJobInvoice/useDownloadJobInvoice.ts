'use client';
import { useDownloadJobDocument } from '@/features/jobs/hooks/useDownloadJobDocument/useDownloadJobDocument';
export function useDownloadJobInvoice(jobId: string, invoiceId: string) {
  return useDownloadJobDocument(jobId, invoiceId, 'invoice');
}
