'use client';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { Package, PackagePlus, Truck, RotateCcw, CircleX } from 'lucide-react';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
const metrics = [
  { label: 'Total Active Listings', value: '152,130', icon: Package },
  { label: 'New Orders', value: '420', icon: PackagePlus },
  { label: 'Deliveries in Progress', value: '33', icon: Truck },
  { label: 'Returned Orders', value: '14', icon: RotateCcw },
  { label: 'Cancelled Orders', value: '10', icon: CircleX },
];
export function MaterialsLayout({
  children,
  liveCatalog = false,
  summary,
}: {
  children: ReactNode;
  liveCatalog?: boolean;
  summary?: ReactNode;
}) {
  const pathname = usePathname();
  if (
    pathname !== ROUTES.materials &&
    pathname !== ROUTES.materialOrders &&
    !/^\/materials\/listings\/[^/]+\/orders$/.test(pathname)
  )
    return <>{children}</>;
  if (
    liveCatalog &&
    (pathname === ROUTES.materials || pathname === ROUTES.materialOrders)
  )
    return (
      <div className="space-y-4">
        <h1 className="sr-only">Materials</h1>
        {summary}
        {children}
      </div>
    );
  return (
    <div className="space-y-4">
      <h1 className="sr-only">Materials</h1>
      <SummaryMetrics metrics={metrics} />
      {children}
    </div>
  );
}
