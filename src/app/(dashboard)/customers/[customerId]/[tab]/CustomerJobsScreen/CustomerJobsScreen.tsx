'use client';
import { LiveCustomerJobs } from '@/features/customers/components/LiveCustomerJobs/LiveCustomerJobs';
import { JobListingActions } from '@/features/jobs/components/JobListingActions/JobListingActions';
import { JOB_ROUTES } from '@/constants/routes';
export function CustomerJobsScreen({ customerId }: { customerId: string }) {
  return (
    <LiveCustomerJobs
      customerId={customerId}
      renderActions={(row) => (
        <JobListingActions
          job={row}
          viewHref={row.id ? JOB_ROUTES.details(row.id) : undefined}
        />
      )}
    />
  );
}
