import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveMaterialOrders } from '@/features/materials/components/LiveMaterialOrders/LiveMaterialOrders';
import { Suspense } from 'react';
import { MaterialsOrders } from '@/features/materials/components/MaterialsOrders/MaterialsOrders';
import { MaterialOrdersSkeleton } from '@/features/materials/components/MaterialOrdersSkeleton/MaterialOrdersSkeleton';

export default async function Page({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const hasSession = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <Suspense fallback={<MaterialOrdersSkeleton productOrders />}>
      {hasSession ? (
        <LiveMaterialOrders productId={productId} />
      ) : (
        <MaterialsOrders productId={productId} />
      )}
    </Suspense>
  );
}
