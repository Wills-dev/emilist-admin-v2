'use client';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { useState } from 'react';
import { UsersRound } from 'lucide-react';
import { SearchInput } from '@/components/molecules/SearchInput/SearchInput';
export function QuickSearch() {
  const [search, setSearch] = useState('');
  const router = useRouter();
  function findCustomers(value: string) {
    setSearch(value);
    const search = value.trim();
    if (search)
      router.push(`${ROUTES.customers}?${new URLSearchParams({ search })}`);
  }
  return (
    <section
      aria-label="Quick Search"
      className="overview-card rounded-lg bg-white p-2.5 xl:p-3"
    >
      <h2 className="flex items-center gap-2 text-xs font-medium text-[#343b36]">
        <UsersRound className="size-3.5" />
        Quick Search
      </h2>
      <p className="mt-2 text-xs text-[#788096]">Find customers quickly</p>
      <SearchInput
        label="Search customers"
        value={search}
        onSearch={findCustomers}
        placeholder="Search name, ID, email, username"
        className="mt-2 xl:mt-3"
        inputClassName="h-8 border-slate-200"
      />
    </section>
  );
}
