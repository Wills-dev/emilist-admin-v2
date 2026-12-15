'use client';
import { EditSubscriptionPlans } from '@/features/settings/components/EditSubscriptionPlans/EditSubscriptionPlans';
import { InviteAdminDialog } from '@/features/settings/components/InviteAdminDialog/InviteAdminDialog';
import { useGetSettings } from '@/features/settings/hooks/useGetSettings/useGetSettings';
import { ManagementSkeleton } from '@/components/organisms/ManagementSkeleton/ManagementSkeleton';
import { SettingsSkeleton } from '@/features/settings/components/SettingsSkeleton/SettingsSkeleton';
import { SettingsSection } from '@/features/settings/components/SettingsSection/SettingsSection';
import { liveRoleColumns } from '@/features/settings/helpers/liveRoleColumns';
import { readSettings } from '@/features/settings/helpers/readSettings';
import { LivePlatformFields } from '@/features/settings/components/LivePlatformFields/LivePlatformFields';
import { LiveSpotlightSettings } from '@/features/settings/components/LiveSpotlightSettings/LiveSpotlightSettings';
import { SubscriptionPlans } from '@/components/organisms/SubscriptionPlans/SubscriptionPlans';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { PageError } from '@/components/molecules/PageError/PageError';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { Button } from '@/components/ui/Button/Button';
export function LiveSettings({
  permissions = false,
  canEditSubscriptions = false,
}: {
  permissions?: boolean;
  canEditSubscriptions?: boolean;
}) {
  const { query, filters, setSearch, invalidFilters } = useGetSettings();
  const data = readSettings(query.data);
  if (query.isPending && !invalidFilters)
    return permissions ? (
      <ManagementSkeleton includeMetrics={false} />
    ) : (
      <SettingsSkeleton />
    );
  return (
    <>
      {query.isError && <PageError message="Unable to load settings." />}
      <div className="space-y-4">
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-lg bg-white p-4">
            <p>Settings search is invalid.</p>
            <Button onClick={() => setSearch('')}>Reset settings search</Button>
          </div>
        ) : permissions ? (
          <>
            <h2 className="sr-only">User Permissions</h2>
            <TableToolbar
              label="Admin roles"
              count={data.roles.length}
              search={filters.search}
              onSearch={setSearch}
              hideStatusFilter
              status="all"
              statuses={[]}
              onStatus={() => {}}
              action={<InviteAdminDialog live allowed={canEditSubscriptions} />}
            />
            <DataTable
              caption="Admin roles"
              rows={data.roles}
              columns={liveRoleColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No admin roles match your search.'
                  : 'Admin role information is not available to display yet.'
              }
            />
          </>
        ) : (
          <>
            <h2 className="sr-only">Platform Configuration</h2>
            <SettingsSection
              title="Platform Settings"
              description="Manage platform rules, roles, staff access and security policies"
              action={
                <Button disabled className="h-8 text-xs">
                  Edit
                </Button>
              }
            >
              <LivePlatformFields platform={data.platform} />
            </SettingsSection>
            <SettingsSection
              title="Subscription Settings"
              description="Update subscription plan prices, add and remove tiers"
              action={
                <EditSubscriptionPlans
                  plans={data.plans}
                  allowed={canEditSubscriptions}
                />
              }
            >
              {data.plans.length ? (
                <SubscriptionPlans plans={data.plans} fixture={false} />
              ) : (
                <p className="py-6 text-center text-xs text-slate-500">
                  No subscription plans available.
                </p>
              )}
            </SettingsSection>
            <LiveSpotlightSettings
              data={data}
              allowed={canEditSubscriptions}
              search={filters.search}
              onSearch={setSearch}
            />
          </>
        )}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating settings…
          </p>
        )}
      </div>
    </>
  );
}
