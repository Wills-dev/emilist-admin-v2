import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm/ChangePasswordForm';
export default async function Page() {
  return (
    <ChangePasswordForm live={!!(await cookies()).get(SESSION_COOKIE)?.value} />
  );
}
