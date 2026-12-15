'use client';
import { EditSubscriptionPlans } from '@/features/settings/components/EditSubscriptionPlans/EditSubscriptionPlans';
import { useGetSettings } from '@/features/settings/hooks/useGetSettings/useGetSettings';
import { ManagementSkeleton } from '@/components/organisms/ManagementSkeleton/ManagementSkeleton';
import { SettingsSkeleton } from '@/features/settings/components/SettingsSkeleton/SettingsSkeleton';
import { SettingsSection } from '@/features/settings/components/SettingsSection/SettingsSection';
import { liveRoleColumns } from '@/features/settings/helpers/liveRoleColumns';
import { readSettings } from '@/features/settings/helpers/readSettings';
import { LivePlatformFields } from '@/features/settings/components/LivePlatformFields/LivePlatformFields';
import { LiveSpotlightCandidates } from '@/features/settings/components/LiveSpotlightCandidates/LiveSpotlightCandidates';
import { SubscriptionPlans } from '@/components/organisms/SubscriptionPlans/SubscriptionPlans';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { PageError } from '@/components/molecules/PageError/PageError';
import { SearchInput } from '@/components/molecules/SearchInput/SearchInput';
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
  const search = (
    <SearchInput
      label={permissions ? 'Search admin roles' : 'Search spotlight candidates'}
      value={filters.search}
      onSearch={setSearch}
      placeholder="Search name, ID, username"
      className="w-full sm:w-52"
    />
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
              action={<Button disabled>Invite Admin</Button>}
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
            <SettingsSection
              title="Spotlight Customers of the Week"
              description="Select the best service providers and merchants on the platform"
              action={
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  {search}
                  <Button disabled className="h-9 text-xs">
                    Publish
                  </Button>
                </div>
              }
            >
              <LiveSpotlightCandidates data={data} />
            </SettingsSection>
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
