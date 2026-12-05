'use client';
import { useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { downloadJobDocument } from '@/features/jobs/services/downloadJobDocument';
import {
  jobDocumentFilename,
  type JobDocumentKind,
} from '@/features/jobs/helpers/jobDocumentFilename';
import { ApiError } from '@/lib/api/apiError';
export function useDownloadJobDocument(
  jobId: string,
  documentId: string,
  kind: JobDocumentKind,
) {
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const mutation = useMutation({
    mutationFn: (signal: AbortSignal) =>
      downloadJobDocument(jobId, documentId, kind, signal),
    retry: false,
    onSuccess: (pdf, signal) => {
      if (signal.aborted) return;
      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.download = jobDocumentFilename(kind, documentId);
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
          ? `Sign in again to download this ${kind}.`
          : error instanceof ApiError && error.code === 'forbidden'
            ? `You do not have permission to download this ${kind}.`
            : `Unable to download this ${kind}. Please try again.`,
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
