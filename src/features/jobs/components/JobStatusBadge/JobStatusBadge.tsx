import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';

const colors: Record<string, string> = {
  active: 'bg-blue-50 text-blue-700',
  listed: 'bg-emerald-50 text-emerald-700',
  completed: 'bg-purple-50 text-purple-700',
  pending: 'bg-amber-50 text-amber-700',
  draft: 'bg-neutral-100 text-neutral-600',
  'in-review': 'bg-cyan-50 text-cyan-700',
  overdue: 'bg-rose-50 text-rose-700',
  paused: 'bg-orange-50 text-orange-700',
};
export function JobStatusBadge({ status }: { status: string }) {
  return (
    <StatusBadge className={colors[status.trim().toLowerCase()]}>
      {status}
    </StatusBadge>
  );
}
