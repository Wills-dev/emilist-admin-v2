'use client';
import { CreditCard } from 'lucide-react';
import { PaymentSummary } from '@/features/payments/components/PaymentSummary/PaymentSummary';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { PAYMENT_COUNT } from '@/features/payments/fixtures/paymentFixtures';
import { paymentColumns } from '@/features/payments/helpers/paymentColumns';
import { usePaymentsTable } from '@/features/payments/hooks/usePaymentsTable/usePaymentsTable';
export function PaymentsPage() {
  const table = usePaymentsTable();
  return (
    <div className="space-y-4">
      <h1 className="sr-only">Payments</h1>
      <PaymentSummary />
      <TableToolbar
        label="Transaction count"
        icon={CreditCard}
        count={PAYMENT_COUNT}
        search={table.search}
        status={table.status}
        statuses={['Pending', 'Successful', 'Failed']}
        onSearch={table.setSearch}
        onStatus={table.setStatus}
      />
      <DataTable
        caption="Payments"
        rows={table.rows}
        columns={paymentColumns}
        rowKey={(row) => row.id}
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
