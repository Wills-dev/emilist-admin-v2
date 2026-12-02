import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveMaterialProductInfo } from '@/features/materials/components/LiveMaterialProductInfo/LiveMaterialProductInfo';
import { getMaterialListingDetail } from '@/features/materials/fixtures/materialOrderDetailFixtures';
import { MaterialListingDetails } from '@/features/materials/components/MaterialListingDetails/MaterialListingDetails';
import { MaterialOrderSkeleton } from '@/features/materials/components/MaterialOrderSkeleton/MaterialOrderSkeleton';
export default async function Page({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const detail = getMaterialListingDetail(productId);
  if (!detail) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return <LiveMaterialProductInfo productId={productId} />;
  }
  return (
    <Suspense
      fallback={<MaterialOrderSkeleton label="Loading listing details" />}
    >
      <MaterialListingDetails detail={detail} />
    </Suspense>
  );
}
