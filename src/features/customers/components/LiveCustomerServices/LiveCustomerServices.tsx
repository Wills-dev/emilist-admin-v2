'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { useGetCustomerServices } from '@/features/customers/hooks/useGetCustomerServices/useGetCustomerServices';
import { readCustomerServices } from '@/features/customers/helpers/readCustomerServices';
import { CustomerTabSkeleton } from '@/features/customers/components/CustomerTabSkeleton/CustomerTabSkeleton';
import { Button } from '@/components/ui/Button/Button';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { DetailField } from '@/components/molecules/DetailField/DetailField';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { RemoteImageGallery } from '@/components/organisms/RemoteImageGallery/RemoteImageGallery';
export function LiveCustomerServices({ customerId }: { customerId: string }) {
  const query = useGetCustomerServices(customerId);
  const data = readCustomerServices(query.data, customerId);
  const [selected, setSelected] = useState<string>();
  const service =
    data.services.find((item) => item.id === selected) ?? data.services[0];
  if (query.isPending) return <CustomerTabSkeleton tab="services" />;
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer services." />
      )}
      <section aria-label="Services" className="space-y-4">
        {query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Unable to load customer services.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customer services
            </Button>
          </div>
        ) : null}
        {service ? (
          <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]">
            <div className="min-w-0 overflow-hidden rounded-2xl bg-white">
              <div
                role="group"
                aria-label="Service categories"
                className="flex flex-wrap gap-2 border-b border-slate-100 p-4"
              >
                {data.services.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === service.id}
                    onClick={() => setSelected(item.id)}
                    className={`rounded-xl px-3 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${item.id === service.id ? 'bg-emerald-50 text-emerald-600' : 'bg-neutral-50 text-neutral-500'}`}
                  >
                    {item.categories.join(', ') || item.name || 'Service'}
                  </button>
                ))}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                    <UserRound aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-slate-950">
                      {service.name ?? 'Business name unavailable'}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                      {service.location || 'Location unavailable'}
                    </p>
                    {service.price && (
                      <p className="mt-2 text-xs text-slate-500">
                        starts from{' '}
                        <strong className="text-emerald-600">
                          {service.price} {service.rateUnit}
                        </strong>
                      </p>
                    )}
                  </div>
                  <StatusBadge tone={service.verified ? 'success' : 'neutral'}>
                    {service.verified ? 'Verified' : 'Not verified'}
                  </StatusBadge>
                </div>
                {service.description && (
                  <p className="rounded-xl border border-slate-100 bg-neutral-50 p-3 text-xs leading-5 whitespace-pre-line text-neutral-500">
                    {service.description}
                  </p>
                )}
                {service.bio && (
                  <div className="rounded-xl bg-neutral-50 p-3 text-xs leading-5 text-neutral-500">
                    <h3 className="mb-2 font-medium text-slate-700">Bio</h3>
                    <p className="whitespace-pre-line">{service.bio}</p>
                  </div>
                )}
                <dl className="grid gap-3 sm:grid-cols-2">
                  {service.metrics.map(([label, value]) => (
                    <DetailField key={label} label={label ?? ''}>
                      {value ?? '—'}
                    </DetailField>
                  ))}
                </dl>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {service.fields.map(([label, value]) => (
                    <DetailField key={label} label={label ?? ''}>
                      {value ?? '—'}
                    </DetailField>
                  ))}
                </dl>
                <RemoteImageGallery
                  key={service.id}
                  name={service.name ?? 'Service'}
                  images={service.images}
                  label="Service"
                  attachmentsNotice=""
                />
              </div>
            </div>
            <aside className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              {service.evidence.map((item) => (
                <section
                  key={item.label}
                  aria-label={item.label}
                  className="rounded-2xl bg-white p-4"
                >
                  <h3 className="text-center text-sm font-medium text-slate-950">
                    {item.label}
                  </h3>
                  {item.records.length ? (
                    <div className="mt-4 space-y-4">
                      {item.records.map((credential) => (
                        <div
                          key={credential.id}
                          className="space-y-3 border-t border-slate-100 pt-3"
                        >
                          <dl className="space-y-3 text-xs">
                            {credential.fields.map(([label, value]) => (
                              <div
                                key={label}
                                className="flex flex-wrap justify-between gap-2"
                              >
                                <dt className="text-slate-500">{label}</dt>
                                <dd className="min-w-0 break-words whitespace-pre-line">
                                  {value || '—'}
                                </dd>
                              </div>
                            ))}
                          </dl>
                          {credential.images.length > 0 && (
                            <RemoteImageGallery
                              name="Certificate"
                              label="Certificate"
                              images={credential.images}
                              attachmentsNotice=""
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-center text-xs text-slate-500">
                      {item.empty
                        ? `No ${item.label.toLowerCase()} supplied.`
                        : `${item.label} information unavailable.`}
                    </p>
                  )}
                </section>
              ))}
            </aside>
          </div>
        ) : !query.isError ? (
          <div className="rounded-2xl bg-white p-4">
            <EmptyState
              title={
                data.mapped
                  ? 'No services yet'
                  : 'Service information unavailable'
              }
              description={
                data.mapped
                  ? 'No service profiles were returned for this customer.'
                  : 'Service information is not available to display yet.'
              }
            />
          </div>
        ) : null}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating customer services…
          </p>
        )}
      </section>
    </>
  );
}
