import Link from 'next/link';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import type { SettingsPresentation } from '@/features/settings/helpers/readSettings';
export function LiveSpotlightCandidates({
  data,
  selected,
  onSelect,
  disabled = false,
}: {
  data: SettingsPresentation;
  selected?: { expertUserId: string; merchantUserId: string };
  onSelect?: (category: 'expert' | 'merchant', id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid min-w-0 gap-3 lg:grid-cols-[1.5fr_1fr]">
      {(['expert', 'merchant'] as const).map((category) => (
        <fieldset
          key={category}
          className="min-w-0 rounded-lg bg-neutral-50 p-3"
        >
          <legend className="float-left mb-3 w-full text-xs font-medium">
            {category === 'expert' ? 'Experts' : 'Merchants'} of the week
          </legend>
          <div className="clear-both flex min-w-0 gap-2 overflow-x-auto pb-2">
            {data.candidates
              .filter((row) => row[category])
              .map((row) => (
                <article
                  key={row.key}
                  className="w-44 shrink-0 space-y-3 rounded-lg border border-dashed border-slate-200 bg-white p-2"
                >
                  <input
                    type="radio"
                    disabled={disabled || !onSelect || !row.id}
                    name={`spotlight-${category}`}
                    onChange={() => {
                      if (row.id) onSelect?.(category, row.id);
                    }}
                    checked={
                      row.id !== undefined &&
                      row.id ===
                        (category === 'expert'
                          ? (selected?.expertUserId ?? data.expertUserId)
                          : (selected?.merchantUserId ?? data.merchantUserId))
                    }
                    aria-label={`${onSelect ? 'Select' : 'Published'} ${category} ${row.name}`}
                    className="size-3 accent-emerald-500"
                  />
                  {row.id ? (
                    <Link
                      href={CUSTOMER_ROUTES.details(row.id)}
                      title={row.name}
                      className="block truncate rounded text-xs font-medium underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    >
                      {row.name}
                    </Link>
                  ) : (
                    <p className="text-xs">{row.name}</p>
                  )}
                  <p className="truncate text-[10px] text-emerald-600">
                    {row.username ? `@${row.username}` : '—'}
                  </p>
                  {category === 'expert' ? (
                    <>
                      <p className="truncate text-[10px]">
                        {row.expert?.name ?? '—'}
                      </p>
                      <p className="text-[10px]">
                        Rating: {row.expert?.rating ?? '—'} ·{' '}
                        {row.expert?.reviews ?? '—'} reviews
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-[10px]">
                        Listings: {row.merchant?.listings ?? '—'}
                      </p>
                      <p className="text-[10px]">
                        Units sold: {row.merchant?.sold ?? '—'}
                      </p>
                    </>
                  )}
                </article>
              ))}
            {!data.candidates.some((row) => row[category]) && (
              <p className="py-6 text-xs text-slate-500">
                No candidates match your search.
              </p>
            )}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
