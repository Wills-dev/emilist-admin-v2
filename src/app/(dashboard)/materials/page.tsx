import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveProductCatalog } from '@/features/materials/components/LiveProductCatalog/LiveProductCatalog';
import { ProductCatalog } from '@/features/materials/components/ProductCatalog/ProductCatalog';
import { ProductCatalogSkeleton } from '@/features/materials/components/ProductCatalogSkeleton/ProductCatalogSkeleton';
export default async function Page() {
  const hasSessionCookie = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      {hasSessionCookie ? <LiveProductCatalog /> : <ProductCatalog />}
    </Suspense>
  );
}
