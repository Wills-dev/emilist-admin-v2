import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { MaterialsLayout } from '@/features/materials/components/MaterialsLayout/MaterialsLayout';
export default async function Layout({ children }: { children: ReactNode }) {
  const hasSessionCookie = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <MaterialsLayout liveCatalog={hasSessionCookie}>{children}</MaterialsLayout>
  );
}
