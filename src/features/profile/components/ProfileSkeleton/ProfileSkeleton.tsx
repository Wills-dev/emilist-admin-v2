import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading profile" className="space-y-4">
      <div className="flex justify-between">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-36" />
      </div>
      <div className="space-y-3 bg-white p-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-64" />
      </div>
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-4 rounded-xl bg-white p-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-xl border border-slate-100 p-3"
              >
                <Skeleton className="h-2 w-20" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4 rounded-xl bg-white p-4">
          <div className="flex justify-between border-b border-slate-100 pb-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-28" />
          </div>
          {Array.from({ length: 10 }, (_, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_2fr_auto] gap-3 border-b border-slate-100 py-3"
            >
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
              <Skeleton className="h-5 w-12" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
