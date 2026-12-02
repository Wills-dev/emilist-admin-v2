import type { ReactNode } from 'react';
import { CopyValue } from '@/components/molecules/CopyValue/CopyValue';

export function MaterialDetailHeader({
  name,
  date,
  identifier,
  kind,
  price,
  pricePrefix,
  secondary,
  headingLevel = 2,
}: {
  name: string;
  date: string;
  identifier: string;
  kind: 'listing' | 'order';
  price: ReactNode;
  pricePrefix: string;
  secondary: ReactNode;
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
      <div className="min-w-0">
        <p className="text-[10px] text-neutral-500 italic">{date}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Heading className="max-w-full text-lg font-semibold break-words">
            {name}
          </Heading>
          <span className="min-w-0 rounded-full bg-neutral-50 px-2 py-1 text-[10px] text-neutral-500">
            {kind === 'listing' ? 'Listing ID' : 'Order ID'}:{' '}
            <CopyValue value={identifier} label={`${kind} ID`} />
          </span>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs text-neutral-500 italic">
          {pricePrefix}{' '}
          <strong className="text-lg text-emerald-600 not-italic">
            {price}
          </strong>
        </p>
        <div className="mt-2">{secondary}</div>
      </div>
    </header>
  );
}
