'use client';
import { useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { downloadJobInvoice } from '@/features/jobs/services/downloadJobInvoice';
import { invoiceDownloadFilename } from '@/features/jobs/helpers/invoiceDownloadFilename';
import { ApiError } from '@/lib/api/apiError';
export function useDownloadJobInvoice(jobId: string, invoiceId: string) {
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const mutation = useMutation({
    mutationFn: (signal: AbortSignal) =>
      downloadJobInvoice(jobId, invoiceId, signal),
    retry: false,
    onSuccess: (pdf, signal) => {
      if (signal.aborted) return;
      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.download = invoiceDownloadFilename(invoiceId);
      try {
        document.body.append(link);
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    },
    onError: (error, signal) => {
      if (
        signal.aborted ||
        (error instanceof ApiError && error.code === 'cancelled')
      )
        return;
      toast.error(
        error instanceof ApiError && error.code === 'unauthorized'
          ? 'Sign in again to download this invoice.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to download this invoice.'
            : 'Unable to download this invoice. Please try again.',
      );
    },
    onSettled: () => {
      active.current = null;
    },
  });
  function download() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    mutation.mutate(controller.signal);
  }
  return { download, isPending: mutation.isPending };
}
