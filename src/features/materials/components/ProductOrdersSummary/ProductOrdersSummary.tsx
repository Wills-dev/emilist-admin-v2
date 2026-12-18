import {
  ShoppingBag,
  Package,
  Banknote,
  BadgePercent,
  ChartColumn,
} from 'lucide-react';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
import type { readMaterialOrders } from '@/features/materials/helpers/readMaterialOrders';
const cards = [
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag },
  { key: 'totalUnits', label: 'Units Sold', icon: Package },
  { key: 'totalSales', label: 'Total Sales', icon: Banknote },
  { key: 'totalDiscount', label: 'Total Discount', icon: BadgePercent },
  { key: 'averageOrderValue', label: 'Average Order Value', icon: ChartColumn },
] as const;
export function ProductOrdersSummary({
  summary,
}: {
  summary: ReturnType<typeof readMaterialOrders>['summary'];
}) {
  return (
    <section aria-label="Product order summary">
      <SummaryMetrics
        metrics={cards.map(({ key, label, icon }) => ({
          label,
          icon,
          value: summary?.[key]?.toLocaleString('en-NG') ?? '—',
        }))}
      />
    </section>
  );
}
