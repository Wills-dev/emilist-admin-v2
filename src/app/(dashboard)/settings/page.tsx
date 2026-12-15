import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { SettingsScreen } from './SettingsScreen/SettingsScreen';
import { SettingsSkeleton } from '@/features/settings/components/SettingsSkeleton/SettingsSkeleton';
import { PlatformConfiguration } from '@/features/settings/components/PlatformConfiguration/PlatformConfiguration';
export default async function Page() {
  if ((await cookies()).get(SESSION_COOKIE)?.value)
    return (
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsScreen />
      </Suspense>
    );
  return <PlatformConfiguration />;
}
