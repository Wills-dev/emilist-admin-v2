import Link from 'next/link';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import type { LiveCustomer } from './readCustomers';
function text(value?: string) {
  return (
    <span className="block truncate" title={value}>
      {value ?? '—'}
    </span>
  );
}
function identity(row: LiveCustomer, value?: string) {
  return row.id && value ? (
    <Link
      href={CUSTOMER_ROUTES.details(row.id)}
      className="block truncate rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
      title={value}
    >
      {value}
    </Link>
  ) : (
    text(value)
  );
}
export const liveCustomerColumns: readonly DataTableColumn<LiveCustomer>[] = [
  {
    id: 'date',
    header: 'Date Joined',
    className: 'w-24',
    cell: (row) =>
      row.date
        ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
            new Date(row.date),
          )
        : '—',
  },
  {
    id: 'name',
    header: 'Full Name',
    className: 'w-32',
    cell: (row) => identity(row, row.name),
  },
  {
    id: 'username',
    header: 'Username / User ID',
    className: 'w-28',
    cell: (row) => identity(row, row.username ?? row.uniqueId),
  },
  {
    id: 'email',
    header: 'Email Address',
    className: 'w-40',
    cell: (row) => text(row.email),
  },
  {
    id: 'phone',
    header: 'Phone No',
    className: 'w-32',
    cell: (row) => text(row.phone),
  },
  {
    id: 'address',
    header: 'Home Address',
    className: 'w-44',
    cell: (row) => text(row.address),
  },
  {
    id: 'profile',
    header: 'User Profile',
    className: 'w-24',
    cell: (row) =>
      row.complete === undefined
        ? '—'
        : row.complete
          ? 'Complete'
          : 'Incomplete',
  },
  {
    id: 'status',
    header: 'Status',
    className: 'w-24',
    cell: (row) =>
      row.status ? (
        <StatusBadge
          tone={
            row.status.toLowerCase() === 'active'
              ? 'success'
              : row.status.toLowerCase() === 'suspended'
                ? 'danger'
                : 'neutral'
          }
        >
          {row.status}
        </StatusBadge>
      ) : (
        '—'
      ),
  },
  {
    id: 'actions',
    header: 'Actions',
    className: 'w-28',
    cell: (row) => (
      <RecordActions
        name={row.name ?? row.uniqueId ?? 'customer'}
        actions={[]}
        viewHref={row.id ? CUSTOMER_ROUTES.details(row.id) : undefined}
        notice="Customer details"
      />
    ),
  },
];
