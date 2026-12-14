'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import type { ReactNode } from 'react';
import { CustomerDetailsLayout } from '@/features/customers/components/CustomerDetailsLayout/CustomerDetailsLayout';
import { CustomerUserDetails } from '@/features/customers/components/CustomerUserDetails/CustomerUserDetails';
import { CustomerSkeleton } from '@/features/customers/components/CustomerSkeleton/CustomerSkeleton';
import { useGetCustomerDetails } from '@/features/customers/hooks/useGetCustomerDetails/useGetCustomerDetails';
import { readCustomerDetails } from '@/features/customers/helpers/readCustomerDetails';
import { Button } from '@/components/ui/Button/Button';
export function LiveCustomerDetails({
  customerId,
  children,
}: {
  customerId: string;
  children?: ReactNode;
}) {
  const query = useGetCustomerDetails(customerId);
  if (query.isPending) return <CustomerSkeleton />;
  const customer = readCustomerDetails(query.data, customerId) ?? {
    id: customerId,
    fullName: '',
    listName: '',
    email: '',
    username: '',
    joined: '',
  };
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer details." />
      )}
      <CustomerDetailsLayout customer={customer} live>
        {query.isError && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl bg-white p-4"
          >
            <p>Unable to load customer details.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customer details
            </Button>
          </div>
        )}
        {children ?? <CustomerUserDetails customer={customer} />}
      </CustomerDetailsLayout>
    </>
  );
}
