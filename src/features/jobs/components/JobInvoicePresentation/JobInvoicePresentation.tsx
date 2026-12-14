import type { ReactNode } from 'react';
import Link from 'next/link';
import { ReceiptText } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
export function JobInvoicePresentation({
  title,
  number,
  billedTo,
  tag,
  tagHref,
  issued,
  due,
  paidOn,
  subtotal,
  total,
  currency,
  status,
  downloadControl,
}: {
  title: string;
  number?: string;
  billedTo?: string;
  tag?: string;
  tagHref?: string;
  issued: string;
  due: string;
  paidOn?: string;
  subtotal: string;
  total?: string;
  currency?: string;
  status?: string;
  downloadControl?: ReactNode;
}) {
  const normalized = status?.toLowerCase();
  return (
    <article
      aria-label={title}
      className="overview-card min-w-0 space-y-2 rounded-xl border-8 border-neutral-100 bg-neutral-100"
    >
      <div className="space-y-5 rounded-xl bg-white p-4">
        <header className="flex flex-wrap justify-between gap-2">
          <h3 className="text-xs text-neutral-500">{title}</h3>
          <div className="min-w-0 text-right">
            <p className="text-[8px] text-slate-500">Invoice No.</p>
            <p className="mt-1 text-xs font-semibold break-all text-slate-900">
              {number ?? '—'}
            </p>
          </div>
        </header>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[9px] text-slate-500">Billed To:</p>
            <p className="mt-2 text-xs font-medium">{billedTo ?? '—'}</p>
            {tagHref ? (
              <Link
                href={tagHref}
                className="mt-2 inline-block rounded text-[10px] text-indigo-500 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                {tag}
              </Link>
            ) : (
              <p className="mt-2 text-[10px] text-indigo-500">{tag ?? '—'}</p>
            )}
          </div>
          <dl className="text-right text-[8px] text-slate-500">
            <dt>Issued on</dt>
            <dd className="mt-1 text-slate-900">{issued}</dd>
            <dt className="mt-3">Payment Due</dt>
            <dd className="mt-1 text-slate-900">{due}</dd>
          </dl>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-4">
          <div>
            <p className="mb-2 text-[8px] text-slate-500">Status</p>
            <StatusBadge
              tone={
                normalized === 'paid'
                  ? 'success'
                  : normalized === 'overdue'
                    ? 'danger'
                    : normalized === 'pending' || normalized === 'unpaid'
                      ? 'warning'
                      : 'neutral'
              }
            >
              {status ?? '—'}
            </StatusBadge>
          </div>
          <div className="text-right">
            <p className="text-[8px] text-slate-500">
              {paidOn ? 'Date' : 'Due Date'}
            </p>
            <p className="mt-2 text-[9px] font-semibold">{paidOn ?? due}</p>
          </div>
        </div>
        <dl className="space-y-2 rounded-xl bg-white p-4 text-[8px] text-slate-500">
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Subtotal</dt>
            <dd className="text-slate-900">{subtotal}</dd>
          </div>
          {total !== undefined && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Total{currency ? ` (${currency})` : ''}</dt>
              <dd className="text-sm font-bold text-slate-900">{total}</dd>
            </div>
          )}
        </dl>
      </div>
      {downloadControl ?? (
        <button
          type="button"
          disabled
          title="Invoice files and backend downloads are unavailable"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-3 text-[10px] transition-colors duration-200 enabled:hover:bg-neutral-50 disabled:cursor-not-allowed motion-reduce:transition-none"
        >
          <ReceiptText className="size-4 text-neutral-500" />
          Download Invoice
        </button>
      )}
    </article>
  );
}
