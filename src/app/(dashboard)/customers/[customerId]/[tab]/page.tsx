import { CustomerTransactionsScreen } from './CustomerTransactionsScreen/CustomerTransactionsScreen';
import { LiveCustomerSubscriptions } from '@/features/customers/components/LiveCustomerSubscriptions/LiveCustomerSubscriptions';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { CUSTOMERS } from '@/features/customers/fixtures/customerFixtures';
import { LiveCustomerDetails } from '@/features/customers/components/LiveCustomerDetails/LiveCustomerDetails';
import { CustomerListingsScreen } from './CustomerListingsScreen/CustomerListingsScreen';
import { CustomerOrdersTable } from '@/features/customers/components/CustomerOrdersTable/CustomerOrdersTable';
import { LiveCustomerJobs } from '@/features/customers/components/LiveCustomerJobs/LiveCustomerJobs';
import { LiveCustomerServices } from '@/features/customers/components/LiveCustomerServices/LiveCustomerServices';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CUSTOMER_TAB_PATHS } from '@/constants/routes';
import { CustomerServices } from '@/features/customers/components/CustomerServices/CustomerServices';
import { CustomerSubscriptions } from '@/features/customers/components/CustomerSubscriptions/CustomerSubscriptions';
import {
  CustomerActivitySection,
  type CustomerActivityKind,
} from '@/features/customers/components/CustomerActivitySection/CustomerActivitySection';
import { CustomerTabSkeleton } from '@/features/customers/components/CustomerTabSkeleton/CustomerTabSkeleton';
export default async function Page({
  params,
}: {
  params: Promise<{ customerId: string; tab: string }>;
}) {
  const { customerId, tab } = await params;
  const key = Object.entries(CUSTOMER_TAB_PATHS).find(
    ([, path]) => path === tab,
  )?.[0];
  if (!key || key === 'details') notFound();
  if (key === 'services') {
    if (CUSTOMERS.some((customer) => customer.id === customerId))
      return <CustomerServices customerId={customerId} />;
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <LiveCustomerServices customerId={customerId} />
      </LiveCustomerDetails>
    );
  }
  if (
    key === 'jobs' &&
    !CUSTOMERS.some((customer) => customer.id === customerId)
  ) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <LiveCustomerJobs customerId={customerId} />
      </LiveCustomerDetails>
    );
  }
  if (
    key === 'listedItems' &&
    !CUSTOMERS.some((customer) => customer.id === customerId)
  ) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <CustomerListingsScreen customerId={customerId} />
      </LiveCustomerDetails>
    );
  }
  if (
    (key === 'orders' || key === 'sales') &&
    !CUSTOMERS.some((customer) => customer.id === customerId)
  ) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <CustomerOrdersTable customerId={customerId} kind={key} />
      </LiveCustomerDetails>
    );
  }
  if (
    key === 'transactions' &&
    !CUSTOMERS.some((customer) => customer.id === customerId)
  ) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <CustomerTransactionsScreen customerId={customerId} />
      </LiveCustomerDetails>
    );
  }
  if (
    key === 'subscriptions' &&
    !CUSTOMERS.some((customer) => customer.id === customerId)
  ) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveCustomerDetails customerId={customerId}>
        <LiveCustomerSubscriptions customerId={customerId} />
      </LiveCustomerDetails>
    );
  }
  if (key === 'subscriptions')
    return (
      <Suspense fallback={<CustomerTabSkeleton tab={tab} />}>
        <CustomerSubscriptions customerId={customerId} />
      </Suspense>
    );
  return (
    <Suspense fallback={<CustomerTabSkeleton tab={tab} />}>
      <CustomerActivitySection
        customerId={customerId}
        kind={key as CustomerActivityKind}
      />
    </Suspense>
  );
}
