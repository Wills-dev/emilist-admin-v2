import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { statusTone } from '@/lib/table/statusTone';
import { cn } from '@/lib/utils/cn';

export function MaterialProductStatus({ status }: { status: string }) {
  const value = status.toLowerCase();
  const label =
    value === 'listed' ? 'Listed' : value === 'pending' ? 'Pending' : status;
  return (
    <StatusBadge
      tone={statusTone(label)}
      className={cn(
        value === 'listed' && 'bg-green-50 text-green-700',
        value === 'pending' && 'bg-yellow-100 text-yellow-800',
      )}
    >
      {label}
    </StatusBadge>
  );
}
