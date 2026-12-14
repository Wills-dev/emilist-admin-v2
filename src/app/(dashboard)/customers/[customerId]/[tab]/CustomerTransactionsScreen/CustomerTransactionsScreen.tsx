'use client';
import { LiveCustomerTransactions } from '@/features/customers/components/LiveCustomerTransactions/LiveCustomerTransactions';
import { PaymentActions } from '@/features/payments/components/PaymentActions/PaymentActions';
export function CustomerTransactionsScreen({
  customerId,
}: {
  customerId: string;
}) {
  return (
    <LiveCustomerTransactions
      customerId={customerId}
      renderActions={(row) => <PaymentActions row={row} />}
    />
  );
}
