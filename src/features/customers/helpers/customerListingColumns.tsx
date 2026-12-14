import type { ReactNode } from 'react';
import Link from 'next/link';
import { MATERIAL_ROUTES } from '@/constants/routes';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { CustomerListingImage } from '@/features/customers/components/CustomerListingImage/CustomerListingImage';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import type { CustomerListingRow } from './readCustomerListings';
export function getCustomerListingColumns(
  renderActions?: (row: CustomerListingRow) => ReactNode,
): readonly DataTableColumn<CustomerListingRow>[] {
  return [
    {
      id: 'date',
      header: 'Date Listed',
      className: 'w-24',
      cell: (row) =>
        row.date
          ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(
              new Date(row.date),
            )
          : '—',
    },
    {
      id: 'id',
      header: 'Listing ID',
      className: 'w-28',
      cell: (row) => (
        <span className="block truncate" title={row.id}>
          {row.id ?? '—'}
        </span>
      ),
    },
    {
      id: 'product',
      header: 'Product Name',
      className: 'w-44',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <CustomerListingImage src={row.image} name={row.name ?? 'Product'} />
          {row.id ? (
            <Link
              href={MATERIAL_ROUTES.listing(row.id)}
              className="rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              {row.name ?? 'View listing'}
            </Link>
          ) : (
            (row.name ?? '—')
          )}
        </div>
      ),
    },
    {
      id: 'category',
      header: 'Item Category',
      className: 'w-32',
      cell: (row) => row.category ?? '—',
    },
    {
      id: 'price',
      header: 'Unit Price',
      className: 'w-28',
      cell: (row) =>
        row.price === undefined
          ? '—'
          : `${row.currency && /^[A-Z]{3}$/.test(row.currency) ? new Intl.NumberFormat('en-NG', { style: 'currency', currency: row.currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(row.price) : row.price.toLocaleString('en-NG')}${row.priceMetric ? `/${row.priceMetric}` : ''}`,
    },
    {
      id: 'stock',
      header: 'Stock',
      className: 'w-28',
      cell: (row) =>
        row.stock === undefined
          ? '—'
          : `${row.stock.toLocaleString('en-NG')} ${row.quantityMetric ?? ''}`.trim(),
    },
    {
      id: 'sold',
      header: 'Quantity Sold',
      cell: (row) => row.sold?.toLocaleString('en-NG') ?? '—',
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-28',
      cell: (row) =>
        row.status ? (
          <StatusBadge
            tone={
              row.status.toLowerCase() === 'listed'
                ? 'success'
                : row.status.toLowerCase() === 'pending'
                  ? 'warning'
                  : 'neutral'
            }
            className={
              row.status.toLowerCase() === 'pending'
                ? 'bg-yellow-100 text-yellow-800'
                : row.status.toLowerCase() === 'listed'
                  ? 'bg-green-50 text-green-700'
                  : undefined
            }
          >
            <span className="capitalize">{row.status}</span>
          </StatusBadge>
        ) : (
          '—'
        ),
    },
    {
      id: 'actions',
      header: 'Actions',
      className: 'w-16',
      cell: (row) =>
        renderActions ? (
          renderActions(row)
        ) : (
          <RecordActions
            name={row.name ?? row.id ?? 'listing'}
            actions={[]}
            viewHref={row.id ? MATERIAL_ROUTES.listing(row.id) : undefined}
            viewLabel="View Listing"
            notice="Product information"
          />
        ),
    },
  ];
}
