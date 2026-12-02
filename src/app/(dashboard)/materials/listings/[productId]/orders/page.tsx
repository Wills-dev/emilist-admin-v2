import { Suspense } from 'react';
import { MaterialsOrders } from '@/features/materials/components/MaterialsOrders/MaterialsOrders';
import { ManagementSkeleton } from '@/components/organisms/ManagementSkeleton/ManagementSkeleton';

export default async function Page({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return (
    <Suspense fallback={<ManagementSkeleton includeMetrics={false} />}>
      <MaterialsOrders productId={productId} />
    </Suspense>
  );
}
