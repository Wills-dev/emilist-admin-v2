import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import type { SettingsPresentation } from './readSettings';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
export const liveRoleColumns: DataTableColumn<
  SettingsPresentation['roles'][number]
>[] = [
  {
    id: 'date',
    header: 'Date Created',
    className: 'w-26',
    cell: (row) =>
      row.date
        ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
            new Date(row.date),
          )
        : '—',
  },
  {
    id: 'name',
    header: 'Admin name',
    className: 'w-32',
    cell: (row) => row.name ?? '—',
  },
  {
    id: 'email',
    header: 'Email',
    className: 'w-44',
    cell: (row) => (
      <span className="block truncate" title={row.email}>
        {row.email ?? '—'}
      </span>
    ),
  },
  {
    id: 'role',
    header: 'Role name',
    className: 'w-28',
    cell: (row) => row.role ?? '—',
  },
  {
    id: 'department',
    header: 'Department',
    className: 'w-28',
    cell: (row) => row.department ?? '—',
  },
  {
    id: 'title',
    header: 'Job title',
    className: 'w-32',
    cell: (row) => row.jobTitle ?? '—',
  },
  {
    id: 'permissions',
    header: 'Permissions Assigned',
    className: 'w-40',
    cell: (row) =>
      row.permissions ? row.permissions.join(', ') || 'No Permissions' : '—',
  },
  {
    id: 'status',
    header: 'Role Status',
    className: 'w-24',
    cell: (row) =>
      row.status ? (
        <StatusBadge
          tone={
            row.status.toLowerCase() === 'active'
              ? 'success'
              : row.status.toLowerCase() === 'revoked'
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
    className: 'w-16',
    cell: (row) => (
      <RecordActions
        name={row.name ?? row.id ?? 'admin'}
        actions={['View role', 'Edit permissions', 'Revoke access']}
      />
    ),
  },
];
