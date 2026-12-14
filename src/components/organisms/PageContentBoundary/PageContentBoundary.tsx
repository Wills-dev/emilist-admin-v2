'use client';
import { useCallback, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { pageErrorContext } from '@/lib/errors/pageErrorContext';
import { PageErrorContent } from '@/components/molecules/PageErrorContent/PageErrorContent';
export function PageContentBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [errors, setErrors] = useState<
    Record<string, { path: string; message: string }>
  >({});
  const report = useCallback(
    (id: string, message: string | undefined) =>
      setErrors((current) => {
        if (message === undefined) {
          if (!(id in current)) return current;
          const next = { ...current };
          delete next[id];
          return next;
        }
        if (current[id]?.message === message && current[id]?.path === pathname)
          return current;
        return { ...current, [id]: { path: pathname, message } };
      }),
    [pathname],
  );
  const error = Object.values(errors).find((item) => item.path === pathname);
  return (
    <pageErrorContext.Provider value={report}>
      <div
        hidden={!!error}
        inert={!!error}
        className="mx-auto w-full max-w-400"
      >
        {children}
      </div>
      {error && <PageErrorContent message={error.message} />}
    </pageErrorContext.Provider>
  );
}
