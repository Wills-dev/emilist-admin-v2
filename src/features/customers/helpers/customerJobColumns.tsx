import Link from 'next/link';
import { JOB_ROUTES } from '@/constants/routes';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import type { CustomerJobRow } from './readCustomerJobs';
export const customerJobColumns: readonly DataTableColumn<CustomerJobRow>[] = [
  {
    id: 'date',
    header: 'Date Created',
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
    header: 'Job ID',
    className: 'w-28',
    cell: (row) => (
      <span className="block truncate" title={row.id}>
        {row.id ?? '—'}
      </span>
    ),
  },
  {
    id: 'title',
    header: 'Job Title',
    className: 'w-52',
    cell: (row) =>
      row.id ? (
        <Link
          href={JOB_ROUTES.details(row.id)}
          className="rounded text-slate-950 underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {row.title ?? 'View job'}
        </Link>
      ) : (
        (row.title ?? '—')
      ),
  },
  {
    id: 'role',
    header: 'Job Role',
    cell: (row) => <span className="capitalize">{row.role ?? '—'}</span>,
  },
  {
    id: 'duration',
    header: 'Job Duration',
    cell: (row) => row.duration ?? '—',
  },
  {
    id: 'budget',
    header: 'Job Budget',
    className: 'w-32',
    cell: (row) =>
      row.budget === undefined
        ? '—'
        : row.currency && /^[A-Z]{3}$/.test(row.currency)
          ? new Intl.NumberFormat('en-NG', {
              style: 'currency',
              currency: row.currency,
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            }).format(row.budget)
          : row.budget.toLocaleString('en-NG'),
  },
  {
    id: 'status',
    header: 'Job Status',
    className: 'w-24',
    cell: (row) =>
      row.status ? (
        <StatusBadge
          tone={
            ['active', 'listed', 'completed'].includes(row.status.toLowerCase())
              ? 'success'
              : ['pending', 'paused', 'overdue'].includes(
                    row.status.toLowerCase(),
                  )
                ? 'warning'
                : ['cancelled', 'canceled'].includes(row.status.toLowerCase())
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
    cell: (row) => (
      <RecordActions
        name={row.title ?? row.id ?? 'job'}
        actions={[]}
        viewHref={row.id ? JOB_ROUTES.details(row.id) : undefined}
        viewLabel="View Job"
        notice="Job details"
      />
    ),
  },
];
