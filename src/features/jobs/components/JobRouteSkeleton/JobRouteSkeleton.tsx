'use client';
import { usePathname } from 'next/navigation';
import { JobTabSkeleton } from '@/features/jobs/components/JobTabSkeleton/JobTabSkeleton';
export function JobRouteSkeleton() {
  const segment = usePathname().split('/').at(-1);
  const tab =
    segment === 'applicants' || segment === 'invoices' || segment === 'payments'
      ? segment
      : 'details';
  return <JobTabSkeleton tab={tab} />;
}
