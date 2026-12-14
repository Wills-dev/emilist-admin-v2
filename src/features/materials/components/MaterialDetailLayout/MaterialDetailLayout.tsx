import type { ReactNode } from 'react';
import Link from 'next/link';
import { BackNavigation } from '@/components/molecules/BackNavigation/BackNavigation';

interface DetailLink {
  href: string;
  label: string;
}
export function MaterialDetailLayout({
  back,
  related,
  actions,
  sidebar,
  feedback,
  title,
  children,
}: {
  back: DetailLink;
  related?: DetailLink;
  actions: ReactNode;
  sidebar: ReactNode;
  feedback?: ReactNode;
  title?: string;
  children: ReactNode;
}) {
  const link =
    'inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs text-slate-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none';
  return (
    <div className="min-w-0 space-y-3">
      {title && <h1 className="sr-only">{title}</h1>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackNavigation
          href={back.href}
          label={back.label.replace(/^Back to /, '')}
          className={link}
        />
        <div className="flex flex-wrap gap-3">
          {related && (
            <Link href={related.href} className={link}>
              {related.label}
            </Link>
          )}
          {actions}
        </div>
      </div>
      {feedback}
      <div className="grid min-w-0 items-start gap-4 min-[75rem]:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]">
        <article className="overview-enter min-w-0 space-y-4 rounded-xl bg-white p-4">
          {children}
        </article>
        {sidebar}
      </div>
    </div>
  );
}
