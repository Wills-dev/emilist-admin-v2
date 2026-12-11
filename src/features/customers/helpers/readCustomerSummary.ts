import {
  UsersRound,
  ShieldCheck,
  UserRoundX,
  Award,
  Store,
} from 'lucide-react';
const CARDS = [
  { key: 'activeCustomers', label: 'Active Customers', icon: UsersRound },
  { key: 'pendingKyc', label: 'Pending KYC', icon: ShieldCheck },
  { key: 'inactiveCustomers', label: 'Inactive Customers', icon: UserRoundX },
  { key: 'experts', label: 'Experts', icon: Award },
  { key: 'merchants', label: 'Merchants', icon: Store },
] as const;
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}
// Presentation mapping only: successful unfamiliar JSON is never rejected.
export function readCustomerSummary(body: unknown) {
  const data = record(record(body)?.data);
  return {
    totalCustomers: count(data?.totalCustomers),
    cards: CARDS.map(({ key, ...card }) => ({
      ...card,
      value: count(data?.[key])?.toLocaleString('en-NG') ?? '—',
    })),
  };
}
