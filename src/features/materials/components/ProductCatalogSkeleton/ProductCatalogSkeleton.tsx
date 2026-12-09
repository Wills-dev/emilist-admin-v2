import { MaterialsTableSkeleton } from '@/features/materials/components/MaterialsTableSkeleton/MaterialsTableSkeleton';
export function ProductCatalogSkeleton({
  tableOnly = false,
}: {
  tableOnly?: boolean;
}) {
  return <MaterialsTableSkeleton tableOnly={tableOnly} />;
}
