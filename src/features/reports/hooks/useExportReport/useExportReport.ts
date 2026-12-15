'use client';
import { useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { exportReport } from '@/features/reports/services/exportReport';
import type { ReportExportRequest } from '@/features/reports/schemas/reportExportRequestSchema';
export function useExportReport() {
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const mutation = useMutation({
    mutationFn: ({
      values,
      signal,
    }: {
      values: ReportExportRequest;
      signal: AbortSignal;
    }) => exportReport(values, signal),
    retry: false,
  });
  async function download(values: ReportExportRequest) {
    if (active.current) return false;
    const controller = new AbortController();
    active.current = controller;
    try {
      const file = await mutation.mutateAsync({
        values,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return false;
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${values.report}-${values.startDate}-${values.endDate}.${values.format}`;
      try {
        document.body.append(link);
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      toast.success('Report download ready.');
      return true;
    } catch {
      return false;
    } finally {
      active.current = null;
    }
  }
  return {
    download,
    pending: mutation.isPending,
    error: mutation.error
      ? 'Unable to download this report. Please try again.'
      : undefined,
  };
}
