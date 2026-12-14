import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';
export function FilterSelect({
  label,
  options,
  className,
  ...props
}: ComponentProps<'select'> & { label: string; options: readonly string[] }) {
  const selected = String(props.value ?? props.defaultValue ?? '');
  const values = Array.from(new Set([...options, selected])).filter(Boolean);
  return (
    <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-xs font-medium text-slate-600">
      {label}
      <select
        {...props}
        className={cn(
          'h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 transition-colors duration-200 hover:border-emerald-300 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none',
          className,
        )}
      >
        <option value="">All</option>
        {values.map((value) => (
          <option key={value} value={value}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
}
