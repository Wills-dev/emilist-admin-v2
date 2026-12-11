import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveCustomerDetails } from '@/features/customers/components/LiveCustomerDetails/LiveCustomerDetails';
import { CustomerUserDetails } from '@/features/customers/components/CustomerUserDetails/CustomerUserDetails';
import { CUSTOMERS } from '@/features/customers/fixtures/customerFixtures';
export default async function Page({
  params,
}: {
  params: Promise<{ customerId: string }>;
}) {
  const { customerId } = await params;
  const customer = CUSTOMERS.find((item) => item.id === customerId);
  if (!customer) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return <LiveCustomerDetails customerId={customerId} />;
  }
  return <CustomerUserDetails customer={customer} />;
}
