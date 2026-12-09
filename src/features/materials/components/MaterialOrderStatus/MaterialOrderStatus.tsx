import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
export function MaterialOrderStatus({
  status,
  kind,
}: {
  status?: string;
  kind: 'payment' | 'delivery';
}) {
  if (!status) return <span aria-label="Unavailable">—</span>;
  const value = status.toLowerCase();
  const success = kind === 'payment' ? value === 'paid' : value === 'received';
  const danger = ['canceled', 'cancelled', 'failed'].includes(value);
  const warning = ['unpaid', 'pending'].includes(value);
  const label = status.replace(/([a-z])([A-Z])/g, '$1 $2');
  return (
    <StatusBadge
      tone={
        success
          ? 'success'
          : danger
            ? 'danger'
            : warning
              ? 'warning'
              : 'neutral'
      }
      className={
        kind === 'delivery' && value === 'orderconfirmed'
          ? 'bg-blue-50 text-blue-700'
          : undefined
      }
    >
      {label.charAt(0).toUpperCase()}
      {label.slice(1)}
    </StatusBadge>
  );
}
