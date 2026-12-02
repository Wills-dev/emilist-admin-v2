import type { ReactNode } from 'react';

export function MaterialListingAttributes({
  location,
  brand,
  category,
  quantitySold,
  status,
}: {
  location?: string;
  brand?: string;
  category?: string;
  quantitySold?: string;
  status: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
      <dl className="grid gap-3 rounded-lg border border-slate-100 bg-gradient-to-br from-white to-neutral-50 p-3 text-xs sm:grid-cols-2">
        <div className="flex flex-wrap gap-1">
          <dt className="text-indigo-500">Location:</dt>
          <dd>{location ?? 'Unavailable'}</dd>
        </div>
        <div className="flex flex-wrap gap-1">
          <dt className="text-neutral-500">Brand:</dt>
          <dd>{brand ?? 'Unavailable'}</dd>
        </div>
        <div className="flex flex-wrap gap-1 sm:col-span-2">
          <dt className="text-neutral-500">Category:</dt>
          <dd>{category ?? 'Unavailable'}</dd>
        </div>
        <div className="flex flex-wrap gap-1 sm:col-span-2">
          <dt className="text-neutral-500">Quantity sold:</dt>
          <dd>{quantitySold ?? 'Unavailable'}</dd>
        </div>
      </dl>
      {status}
    </div>
  );
}
