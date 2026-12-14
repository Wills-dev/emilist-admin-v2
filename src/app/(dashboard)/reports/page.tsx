import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { ReportsPage } from '@/features/reports/components/ReportsPage/ReportsPage';
import { LiveReports } from '@/features/reports/components/LiveReports/LiveReports';
import { ReportsSkeleton } from '@/features/reports/components/ReportsSkeleton/ReportsSkeleton';
export default async function Page() {
  if ((await cookies()).get(SESSION_COOKIE)?.value)
    return (
      <Suspense fallback={<ReportsSkeleton />}>
        <LiveReports />
      </Suspense>
    );
  return <ReportsPage />;
}
