import {
  Wallet,
  Banknote,
  Clock,
  CircleX,
  ChartNoAxesCombined,
} from 'lucide-react';
import { PAYMENT_CURRENCIES } from '@/features/payments/schemas/paymentSummaryFilters';
const DEFINITIONS = [
  { key: 'totalEscrowBalance', label: 'Total Escrow Balance', icon: Wallet },
  { key: 'totalUserBalance', label: 'Total User Balance', icon: Banknote },
  { key: 'pendingWithdrawals', label: 'Pending Withdrawals', icon: Clock },
  { key: 'failedTransactions', label: 'Failed Transactions', icon: CircleX },
  {
    key: 'grossTransactionVolume',
    label: 'Gross Transaction Volume',
    icon: ChartNoAxesCombined,
  },
] as const;
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function amount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}
function quantity(value: unknown, label: string) {
  const total = count(value);
  return total === undefined
    ? undefined
    : `${total.toLocaleString('en-NG')} ${label}${total === 1 ? '' : 's'}`;
}
// Presentation mapping only; missing or unfamiliar fields do not reject successful JSON.
export function readPaymentSummary(body: unknown) {
  const data = record(record(body)?.data);
  const currency = PAYMENT_CURRENCIES.find((value) => value === data?.currency);
  const money = (value: unknown) => {
    const total = amount(value);
    return total === undefined
      ? '—'
      : currency
        ? new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          }).format(total)
        : total.toLocaleString('en-NG');
  };
  return DEFINITIONS.map(({ key, label, icon }) => {
    const card = record(data?.[key]);
    const percentage = card?.change;
    const change =
      typeof percentage === 'number' && Number.isFinite(percentage)
        ? percentage
        : undefined;
    const direction: 'up' | 'down' | 'flat' | undefined =
      change === undefined
        ? undefined
        : change > 0
          ? 'up'
          : change < 0
            ? 'down'
            : 'flat';
    const failed = key === 'failedTransactions';
    let note: string | undefined;
    switch (key) {
      case 'totalEscrowBalance':
        note = quantity(card?.activeRecords, 'active record');
        break;
      case 'totalUserBalance':
        note = quantity(card?.wallets, 'wallet');
        break;
      case 'pendingWithdrawals':
        note = quantity(card?.requests, 'pending request');
        break;
      case 'failedTransactions':
        note =
          amount(card?.value) === undefined
            ? undefined
            : `Value: ${money(card?.value)}`;
        break;
      case 'grossTransactionVolume':
        note = quantity(card?.count, 'transaction');
        break;
    }
    return {
      label,
      icon,
      value: failed
        ? (count(card?.count)?.toLocaleString('en-NG') ?? '—')
        : money(card?.amount),
      note,
      change:
        change === undefined ? undefined : `${change > 0 ? '+' : ''}${change}%`,
      direction,
      improvement:
        change === undefined || change === 0
          ? null
          : failed || key === 'pendingWithdrawals'
            ? change < 0
            : change > 0,
    };
  });
}
