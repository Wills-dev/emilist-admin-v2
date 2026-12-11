'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { MATERIAL_ROUTES, ROUTES } from '@/constants/routes';
export function MaterialsTabs({ productId }: { productId?: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const summaryParams = new URLSearchParams();
  if (!productId)
    for (const key of ['range', 'startDate', 'endDate']) {
      const value = params.get(key);
      if (value) summaryParams.set(key, value);
    }
  const summarySuffix = summaryParams.toString();
  return (
    <nav
      aria-label="Materials sections"
      className="flex gap-1 rounded-full bg-[#f8f9f8] p-1"
    >
      {[
        {
          label: productId ? 'Product Info' : 'Product Catalog',
          href: productId
            ? MATERIAL_ROUTES.listing(productId)
            : ROUTES.materials,
        },
        {
          label: 'Orders',
          href: productId
            ? MATERIAL_ROUTES.productOrders(productId)
            : ROUTES.materialOrders,
        },
      ].map((tab) => (
        <Link
          key={tab.href}
          href={summarySuffix ? `${tab.href}?${summarySuffix}` : tab.href}
          aria-current={pathname === tab.href ? 'page' : undefined}
          className={`rounded-full px-3 py-2 text-[10px] transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none ${pathname === tab.href ? 'bg-white text-slate-950 ring-1 ring-slate-100' : 'text-[#7a827c]'}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
