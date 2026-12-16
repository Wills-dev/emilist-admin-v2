import { LiveAdminProfile } from '@/features/profile/components/LiveAdminProfile/LiveAdminProfile';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { ProfileInviteAction } from './ProfileInviteAction/ProfileInviteAction';
import { Suspense } from 'react';
import { ProfilePage } from '@/features/profile/components/ProfilePage/ProfilePage';
import { ProfileSkeleton } from '@/features/profile/components/ProfileSkeleton/ProfileSkeleton';
import { InviteAdminDialog } from '@/features/settings/components/InviteAdminDialog/InviteAdminDialog';
export default async function Page() {
  const live = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      {live ? (
        <LiveAdminProfile inviteAction={<ProfileInviteAction />} />
      ) : (
        <ProfilePage inviteAction={<InviteAdminDialog />} />
      )}
    </Suspense>
  );
}
