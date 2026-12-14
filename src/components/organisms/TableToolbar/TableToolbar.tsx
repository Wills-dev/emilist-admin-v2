'use client';
import { useId, useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { SlidersHorizontal, UsersRound } from 'lucide-react';
import { SearchInput } from '@/components/molecules/SearchInput/SearchInput';
export function TableToolbar({
  label,
  count,
  search,
  status,
  statuses,
  onSearch,
  onStatus,
  action,
  leading,
  icon: Icon = UsersRound,
  filterControls,
  filterLabel = 'Status',
  searchPlaceholder = 'Search name, ID, email, username',
  hideStatusFilter = false,
  hideSearch = false,
}: {
  label: string;
  count: string | number;
  search: string;
  status: string;
  statuses: readonly string[];
  onSearch: (value: string) => void;
  onStatus: (value: string) => void;
  action?: ReactNode;
  leading?: ReactNode;
  icon?: LucideIcon;
  filterControls?: ReactNode;
  filterLabel?: string;
  searchPlaceholder?: string;
  hideStatusFilter?: boolean;
  hideSearch?: boolean;
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filterId = useId();
  return (
    <div className="bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {leading || (
          <h2 className="flex items-center gap-2 text-[10px] font-medium tracking-widest text-emerald-600">
            <Icon aria-hidden="true" className="size-3.5" />
            {label.toUpperCase()}: {count}
          </h2>
        )}
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <button
            type="button"
            aria-label="Toggle status filter"
            aria-expanded={filterOpen}
            aria-controls={filterId}
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex size-9 items-center justify-center rounded-lg border border-slate-100 text-slate-500 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
          >
            <SlidersHorizontal className="size-4" />
          </button>
          {!hideSearch && (
            <SearchInput
              label={`Search ${label.toLowerCase()}`}
              value={search}
              onSearch={onSearch}
              placeholder={searchPlaceholder}
              className="flex-1 sm:w-56"
            />
          )}
          {action}
        </div>
      </div>
      <div
        id={filterId}
        aria-hidden={!filterOpen}
        inert={!filterOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out motion-reduce:transition-none ${filterOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`mt-3 flex w-full flex-wrap items-end gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition-transform duration-200 ease-in-out motion-reduce:transition-none [&_form]:mt-0 [&_form]:w-full [&_form]:items-end [&_form_input]:h-9 [&_form_input]:w-full [&_form_input]:transition-colors [&_form_input]:focus-visible:outline-emerald-600 [&_form_label]:min-w-32 [&_form_label]:flex-1 [&_form_select]:h-9 [&_form_select]:w-full [&_form_select]:transition-colors [&_form_select]:focus-visible:outline-emerald-600 ${filterOpen ? 'translate-y-0' : '-translate-y-2'}`}
          >
            {!hideStatusFilter && (
              <label className="flex min-w-36 flex-col gap-1.5 text-xs font-medium text-slate-600">
                {filterLabel}
                <select
                  aria-label={`Filter by ${filterLabel.toLowerCase()}`}
                  value={status}
                  onChange={(event) => onStatus(event.target.value)}
                  className="rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <option value="all">All statuses</option>
                  {statuses.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            )}
            {filterControls}
          </div>
        </div>
      </div>
    </div>
  );
}
