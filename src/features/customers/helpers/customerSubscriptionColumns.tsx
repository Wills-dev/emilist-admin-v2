import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { Printer } from 'lucide-react';
import type { CustomerSubscriptionRow } from './readCustomerSubscriptions';
export const customerSubscriptionColumns: DataTableColumn<CustomerSubscriptionRow>[] =
  [
    {
      id: 'date',
      header: 'Subscription Date',
      cell: (row) =>
        row.date
          ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
              new Date(row.date),
            )
          : '—',
    },
    {
      id: 'amount',
      header: 'Plan Price',
      className: 'w-28',
      cell: (row) => row.priceLabel,
    },
    {
      id: 'description',
      header: 'Description',
      className: 'w-48',
      cell: (row) => (row.name ? `${row.name} Plan` : '—'),
    },
    // No receipt item or payment-date contract was supplied with the empty receipts array.
    { id: 'receipt', header: 'Receipt', className: 'w-44', cell: () => '—' },
    {
      id: 'status',
      header: 'Status',
      cell: (row) =>
        row.status ? (
          <StatusBadge
            tone={
              row.status.toLowerCase() === 'active'
                ? 'success'
                : ['pending', 'trialing'].includes(row.status.toLowerCase())
                  ? 'warning'
                  : ['cancelled', 'canceled', 'expired'].includes(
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
    { id: 'paid', header: 'Date Paid', cell: () => '—' },
    {
      id: 'print',
      header: 'Print',
      className: 'w-14',
      cell: () => (
        <button
          type="button"
          disabled
          aria-label="Print receipt unavailable"
          className="text-slate-400 transition-colors duration-200 motion-reduce:transition-none"
        >
          <Printer className="size-4" />
        </button>
      ),
    },
  ];
