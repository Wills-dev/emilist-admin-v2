'use client';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
export function PageErrorContent({ message }: { message: string }) {
  return (
    <section
      role="alert"
      aria-label="Page loading error"
      className="flex min-h-full w-full flex-1 items-center justify-center p-6 text-center"
    >
      <div className="max-w-md space-y-4">
        <h1 className="text-lg font-semibold text-slate-950">
          Unable to load this page
        </h1>
        <p className="text-sm leading-6 text-slate-500">{message}</p>
        <Button
          type="button"
          onClick={() => window.location.reload()}
          className="gap-2 bg-emerald-500 text-white hover:bg-emerald-600"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Reload page
        </Button>
      </div>
    </section>
  );
}
