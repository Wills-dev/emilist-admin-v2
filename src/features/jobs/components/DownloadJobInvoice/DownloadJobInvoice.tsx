'use client';
import { ReceiptText, LoaderCircle } from 'lucide-react';
import { useDownloadJobInvoice } from '@/features/jobs/hooks/useDownloadJobInvoice/useDownloadJobInvoice';
export function DownloadJobInvoice({
  jobId,
  invoiceId,
}: {
  jobId: string;
  invoiceId: string;
}) {
  const { download, isPending } = useDownloadJobInvoice(jobId, invoiceId);
  const Icon = isPending ? LoaderCircle : ReceiptText;
  return (
    <button
      type="button"
      onClick={download}
      disabled={isPending}
      aria-busy={isPending}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-3 text-[10px] transition-colors duration-200 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
    >
      <Icon
        aria-hidden="true"
        className={`size-4 text-neutral-500 ${isPending ? 'motion-safe:animate-spin' : ''}`}
      />
      {isPending ? 'Downloading…' : 'Download Invoice'}
    </button>
  );
}
