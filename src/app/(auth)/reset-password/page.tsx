import { Suspense } from 'react';
import { ResetPasswordFlow } from '@/features/auth/components/ResetPasswordFlow/ResetPasswordFlow';
export const metadata = { referrer: 'no-referrer' as const };
export default function Page() {
  return (
    <Suspense>
      <ResetPasswordFlow />
    </Suspense>
  );
}
