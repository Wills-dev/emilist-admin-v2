'use client';
import { useContext, useEffect, useId } from 'react';
import { PageErrorContent } from '@/components/molecules/PageErrorContent/PageErrorContent';
import { pageErrorContext } from '@/lib/errors/pageErrorContext';
export function PageError({
  message = 'This page could not be loaded. Please reload and try again.',
}: {
  message?: string;
}) {
  const report = useContext(pageErrorContext);
  const id = useId();
  useEffect(() => {
    report?.(id, message);
    return () => report?.(id, undefined);
  }, [report, id, message]);
  return report ? null : <PageErrorContent message={message} />;
}
