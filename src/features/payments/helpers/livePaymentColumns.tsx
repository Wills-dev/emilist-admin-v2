'use client';
import Link from 'next/link';
import { PaymentActions } from '@/features/payments/components/PaymentActions/PaymentActions';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import type { LivePayment } from './readPayments';
function datePart(value: string | undefined, time = false) {
  return value
    ? new Intl.DateTimeFormat(
        'en-GB',
        time
          ? { timeStyle: 'medium', timeZone: 'UTC' }
          : { dateStyle: 'short', timeZone: 'UTC' },
      ).format(new Date(value))
    : '—';
}
function price(row: LivePayment) {
  if (row.amount === undefined) return '—';
  return row.currency && /^[A-Z]{3}$/.test(row.currency)
    ? new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: row.currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(row.amount)
    : row.amount.toLocaleString('en-NG');
}
export const livePaymentColumns: readonly DataTableColumn<LivePayment>[] = [
  {
    id: 'date',
    header: 'Txn Date',
    className: 'w-24',
    cell: (row) => datePart(row.date),
  },
  {
    id: 'time',
    header: 'Txn Time (UTC)',
    className: 'w-24',
    cell: (row) => datePart(row.date, true),
  },
  {
    id: 'id',
    header: 'Transaction ID',
    className: 'w-36',
    cell: (row) => (
      <span className="block truncate" title={row.transactionId ?? row.id}>
        {row.transactionId ?? row.id ?? '—'}
      </span>
    ),
  },
  {
    id: 'counterparty',
    header: 'Counterparty',
    className: 'w-32',
    cell: (row) =>
      row.counterpartyId && row.counterparty ? (
        <Link
          href={CUSTOMER_ROUTES.details(row.counterpartyId)}
          className="block truncate rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
          title={row.counterparty}
        >
          {row.counterparty}
        </Link>
      ) : (
        <span className="block truncate" title={row.counterparty}>
          {row.counterparty ?? '—'}
        </span>
      ),
  },
  {
    id: 'direction',
    header: 'Transaction Type',
    className: 'w-28',
    cell: (row) => {
      const inflow = row.direction === 'inflow';
      const known = inflow || row.direction === 'outflow';
      const Icon = inflow ? ArrowDownRight : ArrowUpRight;
      return (
        <span className="flex items-center gap-2">
          {known && (
            <Icon
              aria-hidden="true"
              className={`size-5 shrink-0 rounded p-1 ${inflow ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'}`}
            />
          )}
          <span className="capitalize">{row.direction ?? row.type ?? '—'}</span>
        </span>
      );
    },
  },
  {
    id: 'description',
    header: 'Description',
    className: 'w-40',
    cell: (row) => (
      <span className="block truncate" title={row.description}>
        {row.description ?? '—'}
      </span>
    ),
  },
  {
    id: 'amount',
    header: 'Txn Amount',
    className: 'w-28',
    cell: (row) => (
      <span className="whitespace-nowrap text-slate-950">{price(row)}</span>
    ),
  },
  {
    id: 'method',
    header: 'Payment Method',
    className: 'w-28',
    cell: (row) =>
      row.paymentMethod === 'BankTransfer'
        ? 'Bank Transfer'
        : (row.paymentMethod ?? '—'),
  },
  {
    id: 'status',
    header: 'Status',
    className: 'w-24',
    cell: (row) =>
      row.status ? (
        <StatusBadge
          tone={
            ['completed', 'successful'].includes(row.status.toLowerCase())
              ? 'success'
              : row.status.toLowerCase() === 'pending'
                ? 'warning'
                : ['failed', 'cancelled', 'canceled'].includes(
                      row.status.toLowerCase(),
                    )
                  ? 'danger'
                  : 'neutral'
          }
        >
          <span className="capitalize">{row.status}</span>
        </StatusBadge>
      ) : (
        '—'
      ),
  },
  {
    id: 'actions',
    header: '',
    className: 'w-20',
    cell: (row) => <PaymentActions row={row} />,
  },
];

export const liveWithdrawalColumns: readonly DataTableColumn<LivePayment>[] = [
  ...livePaymentColumns
    .filter(
      (column) => !['direction', 'description', 'actions'].includes(column.id),
    )
    .map((column) =>
      column.id === 'counterparty'
        ? { ...column, header: 'Bank / Account Holder', className: 'w-52' }
        : column,
    ),
  {
    id: 'requester',
    header: 'Requested By',
    className: 'w-32',
    cell: (row) =>
      row.senderId && row.senderName ? (
        <Link
          href={CUSTOMER_ROUTES.details(row.senderId)}
          className="block truncate rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
          title={row.senderName}
        >
          {row.senderName}
        </Link>
      ) : (
        (row.senderName ?? '—')
      ),
  },
  ...(['balanceBefore', 'balanceAfter'] as const).map((key) => ({
    id: key,
    header: key === 'balanceBefore' ? 'Balance Before' : 'Balance After',
    className: 'w-32',
    cell: (row: LivePayment) => price({ ...row, amount: row[key] }),
  })),
  {
    id: 'actions',
    header: '',
    className: 'w-20',
    cell: (row) => <PaymentActions row={row} withdrawal />,
  },
];
