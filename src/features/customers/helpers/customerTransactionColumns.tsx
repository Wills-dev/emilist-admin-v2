import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import type { CustomerTransactionRow } from './readCustomerTransactions';
export function getCustomerTransactionColumns(
  renderActions?: (row: CustomerTransactionRow) => ReactNode,
): DataTableColumn<CustomerTransactionRow>[] {
  return [
    {
      id: 'date',
      header: 'Transaction Date',
      className: 'w-24',
      cell: (row) =>
        row.date
          ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
              new Date(row.date),
            )
          : '—',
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
      className: 'w-40',
      cell: (row) => (
        <span className="block truncate" title={row.counterparty}>
          {row.counterparty ?? '—'}
        </span>
      ),
    },
    {
      id: 'type',
      header: 'Transaction Type',
      className: 'w-32',
      cell: (row) => {
        const inflow = row.direction === 'inflow';
        const known = inflow || row.direction === 'outflow';
        const Icon = inflow ? ArrowDownRight : ArrowUpRight;
        return (
          <span className="flex items-center gap-2">
            {known && (
              <Icon
                aria-hidden="true"
                className={`size-6 shrink-0 rounded p-1 ${inflow ? 'bg-emerald-100 text-emerald-500' : 'bg-rose-100 text-rose-400'}`}
              />
            )}
            <span className="capitalize">
              {row.direction ?? row.type ?? '—'}
            </span>
          </span>
        );
      },
    },
    {
      id: 'amount',
      header: 'Amount',
      className: 'w-28',
      cell: (row) =>
        row.amount === undefined ? (
          '—'
        ) : (
          <strong className="whitespace-nowrap text-slate-700">
            {row.currency && /^[A-Z]{3}$/.test(row.currency)
              ? new Intl.NumberFormat('en-NG', {
                  style: 'currency',
                  currency: row.currency,
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                }).format(row.amount)
              : row.amount.toLocaleString('en-NG')}
          </strong>
        ),
    },
    {
      id: 'method',
      header: 'Payment Method',
      className: 'w-32',
      cell: (row) =>
        row.paymentMethod === 'BankTransfer'
          ? 'Bank Transfer'
          : (row.paymentMethod ?? '—'),
    },
    {
      id: 'status',
      header: 'Payment Status',
      className: 'w-28',
      cell: (row) =>
        row.status ? (
          <StatusBadge
            tone={
              row.status.toLowerCase() === 'completed'
                ? 'success'
                : row.status.toLowerCase() === 'pending'
                  ? 'warning'
                  : ['failed', 'canceled', 'cancelled'].includes(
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
      header: 'Actions',
      className: 'w-16',
      cell: (row) => renderActions?.(row) ?? '—',
    },
  ];
}
