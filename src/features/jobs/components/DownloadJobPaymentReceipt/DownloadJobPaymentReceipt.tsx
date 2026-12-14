'use client';
import { Printer, LoaderCircle } from 'lucide-react';
import { useDownloadJobDocument } from '@/features/jobs/hooks/useDownloadJobDocument/useDownloadJobDocument';
export function DownloadJobPaymentReceipt({
  jobId,
  paymentId,
  label,
}: {
  jobId: string;
  paymentId: string;
  label: string;
}) {
  const { download, isPending } = useDownloadJobDocument(
    jobId,
    paymentId,
    'receipt',
  );
  const Icon = isPending ? LoaderCircle : Printer;
  return (
    <button
      type="button"
      aria-label={
        isPending
          ? `Downloading receipt for ${label}`
          : `Download receipt for ${label}`
      }
      title="Download receipt PDF"
      disabled={isPending}
      aria-busy={isPending}
      onClick={download}
      className="rounded p-2 text-slate-500 transition-colors duration-200 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
    >
      <Icon
        aria-hidden="true"
        className={`size-4 ${isPending ? 'motion-safe:animate-spin' : ''}`}
      />
      <span className="sr-only">
        {isPending ? 'Downloading…' : 'Download Receipt'}
      </span>
    </button>
  );
}
