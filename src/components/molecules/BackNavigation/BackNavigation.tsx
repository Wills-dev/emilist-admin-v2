'use client';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { ChevronLeft } from 'lucide-react';
const subscribe = (notify: () => void) => {
  window.addEventListener('popstate', notify);
  return () => window.removeEventListener('popstate', notify);
};
// History navigation is a button; only an explicit fallback destination is a link.
export function BackNavigation({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  const canGoBack = useSyncExternalStore(
    subscribe,
    () => window.history.length > 1,
    () => false,
  );
  if (canGoBack)
    return (
      <button
        type="button"
        className={className}
        onClick={() => window.history.back()}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Back
      </button>
    );
  return (
    <Link href={href} className={className}>
      <ChevronLeft aria-hidden="true" className="size-4" />
      {label}
    </Link>
  );
}
