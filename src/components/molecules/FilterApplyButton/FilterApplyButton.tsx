import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
export function FilterApplyButton({
  label = 'Apply filters',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      aria-label={label}
      className={`h-9 shrink-0 rounded-lg px-3 ${className ?? ''}`}
    >
      <Check aria-hidden="true" />
      Apply
    </Button>
  );
}
