import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { DashboardOverview } from '@/features/dashboard/components/DashboardOverview/DashboardOverview';
import { LiveDashboardOverview } from '@/features/dashboard/components/LiveDashboardOverview/LiveDashboardOverview';
export default async function DashboardPage() {
  return (await cookies()).get(SESSION_COOKIE)?.value ? (
    <LiveDashboardOverview />
  ) : (
    <DashboardOverview />
  );
}
