import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveMaterialOrderInfo } from '@/features/materials/components/LiveMaterialOrderInfo/LiveMaterialOrderInfo';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getMaterialOrderDetail } from '@/features/materials/fixtures/materialOrderDetailFixtures';
import { MaterialOrderDetails } from '@/features/materials/components/MaterialOrderDetails/MaterialOrderDetails';
import { MaterialOrderSkeleton } from '@/features/materials/components/MaterialOrderSkeleton/MaterialOrderSkeleton';
export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const detail = getMaterialOrderDetail(orderId);
  if (!detail) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <Suspense fallback={<MaterialOrderSkeleton />}>
        <LiveMaterialOrderInfo orderId={orderId} />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<MaterialOrderSkeleton />}>
      <MaterialOrderDetails detail={detail} />
    </Suspense>
  );
}
