import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { CustomerDetailsLayout } from '@/features/customers/components/CustomerDetailsLayout/CustomerDetailsLayout';
import { CUSTOMERS } from '@/features/customers/fixtures/customerFixtures';
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ customerId: string }>;
}) {
  const { customerId } = await params;
  const customer = CUSTOMERS.find((item) => item.id === customerId);
  if (!customer) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return <>{children}</>;
  }
  return (
    <CustomerDetailsLayout customer={customer}>
      {children}
    </CustomerDetailsLayout>
  );
}
