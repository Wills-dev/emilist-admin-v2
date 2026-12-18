import { Suspense } from 'react';
import { ResetPasswordFlow } from '@/features/auth/components/ResetPasswordFlow/ResetPasswordFlow';
export const metadata = { referrer: 'no-referrer' as const };
export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense>
      <ResetPasswordFlow linkToken={(await params).token} />
    </Suspense>
  );
}
