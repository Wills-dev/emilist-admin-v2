'use client';
import { useCurrentUserStore } from '@/features/auth/hooks/useCurrentUserStore/useCurrentUserStore';
import { InviteAdminDialog } from '@/features/settings/components/InviteAdminDialog/InviteAdminDialog';
export function ProfileInviteAction() {
  const allowed = useCurrentUserStore(
    (state) => state.user?.role === 'superAdmin',
  );
  return <InviteAdminDialog live allowed={allowed} />;
}
