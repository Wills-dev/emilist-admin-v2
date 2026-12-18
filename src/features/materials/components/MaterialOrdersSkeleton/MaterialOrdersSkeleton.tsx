import { MaterialSummarySkeleton } from '@/features/materials/components/MaterialSummarySkeleton/MaterialSummarySkeleton';
import { MaterialsTableSkeleton } from '@/features/materials/components/MaterialsTableSkeleton/MaterialsTableSkeleton';
export function MaterialOrdersSkeleton({
  tableOnly = false,
  productOrders = false,
}: {
  tableOnly?: boolean;
  productOrders?: boolean;
}) {
  return (
    <div className="space-y-4">
      {productOrders && (
        <MaterialSummarySkeleton label="Loading product order summary" />
      )}
      <MaterialsTableSkeleton variant="orders" tableOnly={tableOnly} />
    </div>
  );
}
