import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { MaterialsOrders } from '@/features/materials/components/MaterialsOrders/MaterialsOrders';
import { LiveMaterialOrders } from '@/features/materials/components/LiveMaterialOrders/LiveMaterialOrders';
import { MaterialOrdersSkeleton } from '@/features/materials/components/MaterialOrdersSkeleton/MaterialOrdersSkeleton';
export default async function Page() {
  const hasSessionCookie = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <Suspense fallback={<MaterialOrdersSkeleton />}>
      {hasSessionCookie ? <LiveMaterialOrders /> : <MaterialsOrders />}
    </Suspense>
  );
}
