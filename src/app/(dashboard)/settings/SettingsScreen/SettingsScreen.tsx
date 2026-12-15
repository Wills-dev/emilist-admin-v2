'use client';
import { useCurrentUserStore } from '@/features/auth/hooks/useCurrentUserStore/useCurrentUserStore';
import { LiveSettings } from '@/features/settings/components/LiveSettings/LiveSettings';
export function SettingsScreen({
  permissions = false,
}: {
  permissions?: boolean;
}) {
  const allowed = useCurrentUserStore(
    (state) => state.user?.role === 'superAdmin',
  );
  return (
    <LiveSettings permissions={permissions} canEditSubscriptions={allowed} />
  );
}
