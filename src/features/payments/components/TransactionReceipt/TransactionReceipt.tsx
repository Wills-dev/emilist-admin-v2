'use client';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Plus,
  Download,
} from 'lucide-react';
import { CopyValue } from '@/components/molecules/CopyValue/CopyValue';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import {
  paymentDetailPresentation,
  paymentDateLabel,
} from '@/features/payments/helpers/paymentDetailPresentation';
import type { Payment } from '@/features/payments/types/paymentTypes';
export type ReceiptPayment = Payment & {
  currency?: string;
  reference?: string;
  counterpartyHref?: string;
};
export function TransactionReceipt({
  payment,
  onDownload,
  downloading = false,
}: {
  payment: ReceiptPayment;
  onDownload?: () => void;
  downloading?: boolean;
}) {
  const view = paymentDetailPresentation(payment);
  const credit = payment.direction === 'Inflow';
  const DirectionIcon = credit ? ArrowDownRight : ArrowUpRight;
  const Decoration = credit ? Plus : Minus;
  return (
    <article className="overview-enter relative isolate overflow-hidden rounded-2xl bg-white p-3 sm:p-4">
      <h1 className="sr-only">Transaction Details</h1>
      <header className="relative border-b border-dashed border-slate-200 pt-2 pb-4 text-center">
        <Decoration
          aria-hidden="true"
          strokeWidth={4}
          className={`pointer-events-none absolute -top-6 right-10 -z-10 size-24 ${credit ? 'text-emerald-50' : 'text-rose-50'}`}
        />
        <span
          className={`mx-auto flex size-12 items-center justify-center rounded-2xl border-4 ${credit ? 'border-emerald-50 bg-emerald-100 text-emerald-500' : 'border-rose-50 bg-rose-100 text-rose-500'}`}
        >
          <DirectionIcon className="size-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-xs">{view.direction}</p>
        <p className="mt-3 text-xs text-neutral-600">
          {paymentDateLabel(payment)}
        </p>
        <div className="mt-2">
          <StatusBadge tone={view.tone}>{view.badge}</StatusBadge>
        </div>
      </header>
      <section
        aria-label="Transaction amount"
        className="relative border-b border-dashed border-slate-200 py-5 text-center"
      >
        <Decoration
          aria-hidden="true"
          strokeWidth={4}
          className={`pointer-events-none absolute top-4 left-14 -z-10 size-12 ${credit ? 'text-emerald-50' : 'text-rose-50'}`}
        />
        <p className="text-[10px] text-neutral-400">{view.amountLabel}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-[#4c554e]">
          {payment.currency
            ? new Intl.NumberFormat('en-NG', {
                style: 'currency',
                currency: payment.currency,
                maximumFractionDigits: 2,
              }).format(payment.amount)
            : payment.amount.toLocaleString('en-NG')}
        </p>
      </section>
      <dl className="my-3 space-y-5 rounded-lg border border-slate-100 bg-gradient-to-br from-white to-neutral-50 p-3 text-xs">
        {[
          ['Counterparty', payment.counterparty],
          ['Transaction Type', payment.direction],
          ['Status', view.status],
          ['Payment Method', payment.method],
          ['Description', payment.description],
        ].map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3"
          >
            <dt className="text-[#788096]">{label}</dt>
            <dd className="min-w-0 text-right break-words">
              {label === 'Counterparty' && payment.counterpartyHref ? (
                <Link
                  href={payment.counterpartyHref}
                  className="underline hover:text-emerald-600"
                >
                  {value}
                </Link>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3">
          <dt className="text-[#788096]">Transaction ID</dt>
          <dd className="min-w-0 text-right">
            <CopyValue
              value={payment.reference ?? payment.id}
              label="transaction ID"
            />
          </dd>
        </div>
      </dl>
      <footer className="border-t border-dashed border-slate-200 pt-3">
        <button
          type="button"
          disabled={!onDownload || downloading}
          onClick={onDownload}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600 transition-colors duration-200 enabled:hover:bg-neutral-200 disabled:cursor-not-allowed motion-reduce:transition-none"
        >
          <Download className="size-3.5" aria-hidden="true" />
          {downloading ? 'Downloading…' : 'Download PDF'}
        </button>
      </footer>
    </article>
  );
}
