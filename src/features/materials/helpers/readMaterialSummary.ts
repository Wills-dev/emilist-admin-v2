import { Package, PackagePlus, Truck, RotateCcw, CircleX } from 'lucide-react';

const definitions = [
  {
    key: 'activeListings',
    label: 'Total Active Listings',
    icon: Package,
    lowerIsBetter: false,
  },
  {
    key: 'newOrders',
    label: 'New Orders',
    icon: PackagePlus,
    lowerIsBetter: false,
  },
  {
    key: 'deliveriesInProgress',
    label: 'Deliveries in Progress',
    icon: Truck,
    lowerIsBetter: false,
  },
  {
    key: 'returnedOrders',
    label: 'Returned Orders',
    icon: RotateCcw,
    lowerIsBetter: true,
  },
  {
    key: 'cancelledOrders',
    label: 'Cancelled Orders',
    icon: CircleX,
    lowerIsBetter: true,
  },
] as const;
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
// Presentation mapping only: unknown response fields never reject the request.
export function readMaterialSummary(body: unknown) {
  const data = record(record(body)?.data);
  const changes = record(data?.changes);
  return definitions.map(({ key, label, icon, lowerIsBetter }) => {
    const total = data?.[key];
    const percentage = record(changes?.[key])?.percentageChange;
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
    return {
      label,
      icon,
      value:
        typeof total === 'number' && Number.isSafeInteger(total) && total >= 0
          ? total.toLocaleString('en-NG')
          : '—',
      change:
        change === undefined ? undefined : `${change > 0 ? '+' : ''}${change}%`,
      direction,
      improvement:
        change === undefined || change === 0
          ? null
          : lowerIsBetter
            ? change < 0
            : change > 0,
    };
  });
}
