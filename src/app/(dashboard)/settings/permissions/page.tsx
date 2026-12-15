import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveSettings } from '@/features/settings/components/LiveSettings/LiveSettings';
import { Suspense } from 'react';
import { UserPermissions } from '@/features/settings/components/UserPermissions/UserPermissions';
import { ManagementSkeleton } from '@/components/organisms/ManagementSkeleton/ManagementSkeleton';
export default async function Page() {
  if ((await cookies()).get(SESSION_COOKIE)?.value)
    return (
      <Suspense fallback={<ManagementSkeleton includeMetrics={false} />}>
        <LiveSettings permissions />
      </Suspense>
    );
  return (
    <Suspense fallback={<ManagementSkeleton includeMetrics={false} />}>
      <UserPermissions />
    </Suspense>
  );
}
