import { readPayments } from './readPayments';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import type { ReceiptPayment } from '@/features/payments/components/TransactionReceipt/TransactionReceipt';
export function readPaymentDetails(body: unknown, id: string) {
  const envelope =
    body !== null && typeof body === 'object'
      ? 'data' in body
        ? body.data
        : undefined
      : undefined;
  const row = readPayments({ data: { transactions: [envelope] } }).rows[0];
  if (!row || row.id !== id) return undefined;
  const status = row.status?.toLowerCase();
  const receipt: ReceiptPayment | undefined =
    row.amount !== undefined &&
    row.date &&
    ['completed', 'successful', 'pending', 'failed'].includes(status ?? '') &&
    ['inflow', 'outflow'].includes(row.direction ?? '')
      ? {
          id: row.id,
          reference: row.transactionId,
          currency: row.currency,
          date: new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
            new Date(row.date),
          ),
          time: new Intl.DateTimeFormat('en-GB', {
            timeStyle: 'medium',
            timeZone: 'UTC',
          }).format(new Date(row.date)),
          counterparty: row.counterparty ?? '—',
          counterpartyHref: row.counterpartyId
            ? CUSTOMER_ROUTES.details(row.counterpartyId)
            : undefined,
          amount: row.amount,
          direction: row.direction === 'inflow' ? 'Inflow' : 'Outflow',
          status:
            status === 'pending'
              ? 'Pending'
              : status === 'failed'
                ? 'Failed'
                : 'Successful',
          description: row.description ?? '—',
          method:
            row.paymentMethod === 'BankTransfer'
              ? 'Bank Transfer'
              : (row.paymentMethod ?? '—'),
        }
      : undefined;
  return { row, receipt };
}
