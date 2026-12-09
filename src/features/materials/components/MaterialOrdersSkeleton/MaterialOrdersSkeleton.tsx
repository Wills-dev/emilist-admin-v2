import { MaterialsTableSkeleton } from '@/features/materials/components/MaterialsTableSkeleton/MaterialsTableSkeleton';
export function MaterialOrdersSkeleton({
  tableOnly = false,
}: {
  tableOnly?: boolean;
}) {
  return <MaterialsTableSkeleton variant="orders" tableOnly={tableOnly} />;
}
