'use client';
import { CustomerSummary } from '@/features/customers/components/CustomerSummary/CustomerSummary';
import type { Customer } from '@/features/customers/types/customerTypes';
import { useGetCustomerSummary } from '@/features/customers/hooks/useGetCustomerSummary/useGetCustomerSummary';
import { readCustomerSummary } from '@/features/customers/helpers/readCustomerSummary';
import { useFixtureTable } from '@/hooks/useFixtureTable/useFixtureTable';
import { customerColumns } from '@/features/customers/helpers/customerColumns';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
export function CustomersList({
  customers,
}: {
  customers: readonly Customer[];
}) {
  const summaryQuery = useGetCustomerSummary();
  const summary = readCustomerSummary(summaryQuery.data);
  const table = useFixtureTable({
    rows: customers,
    pageSize: 9,
    searchText: (row) =>
      `${row.fullName} ${row.listName} ${row.username} ${row.email} ${row.id}`,
    rowStatus: (row) => row.status,
  });
  return (
    <div className="space-y-4">
      <h1 className="sr-only">Customers</h1>
      <CustomerSummary query={summaryQuery} />
      <TableToolbar
        label="Customer count"
        count={summary.totalCustomers ?? '—'}
        search={table.search}
        status={table.status}
        statuses={['Active', 'Inactive', 'Suspended']}
        onSearch={table.setSearch}
        onStatus={table.setStatus}
        action={
          <button
            type="button"
            disabled
            title="Customer creation requires backend integration"
            className="h-9 rounded-lg bg-green-500 px-3 text-xs font-medium text-white disabled:cursor-not-allowed"
          >
            + Create new customer
          </button>
        }
      />
      <DataTable
        rows={table.rows}
        columns={customerColumns}
        rowKey={(row) => row.id}
        caption="Customers"
      />
      <Pagination
        page={table.page}
        pages={table.pages}
        count={table.count}
        onPageChange={table.setPage}
      />
    </div>
  );
}
