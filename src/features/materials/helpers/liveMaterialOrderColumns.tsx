import Link from 'next/link';
import { formatMaterialPrice } from './formatMaterialPrice';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES } from '@/constants/routes';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import { MaterialProductName } from '@/features/materials/components/MaterialProductName/MaterialProductName';
import { MaterialOrderStatus } from '@/features/materials/components/MaterialOrderStatus/MaterialOrderStatus';
import type { LiveMaterialOrder } from './readMaterialOrders';
const linkClass =
  'rounded underline underline-offset-2 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600';
function person(value: LiveMaterialOrder['buyer']) {
  return value.id && value.name ? (
    <Link href={CUSTOMER_ROUTES.details(value.id)} className={linkClass}>
      {value.name}
    </Link>
  ) : (
    (value.name ?? '—')
  );
}
export const liveMaterialOrderColumns: DataTableColumn<LiveMaterialOrder>[] = [
  {
    id: 'date',
    header: 'Order Date',
    className: 'w-24',
    cell: (row) =>
      row.date
        ? new Intl.DateTimeFormat('en-GB', {
            dateStyle: 'medium',
            timeZone: 'UTC',
          }).format(new Date(row.date))
        : '—',
  },
  {
    id: 'id',
    header: 'Order ID',
    className: 'w-24',
    cell: (row) => (
      <span className="block truncate" title={row.id}>
        {row.id ?? '—'}
      </span>
    ),
  },
  {
    id: 'buyer',
    header: 'Buyer',
    className: 'w-28',
    cell: (row) => person(row.buyer),
  },
  {
    id: 'product',
    header: 'Product Name',
    className: 'w-40',
    cell: (row) =>
      row.productId && row.productName ? (
        <Link
          href={MATERIAL_ROUTES.listing(row.productId)}
          aria-label={`View info for ${row.productName}`}
          className={linkClass}
        >
          <MaterialProductName name={row.productName} image={row.thumbnail} />
        </Link>
      ) : (
        <span>—</span>
      ),
  },
  {
    id: 'merchant',
    header: 'Merchant',
    className: 'w-28',
    cell: (row) => person(row.merchant),
  },
  {
    id: 'quantity',
    header: 'Quantity Sold',
    className: 'w-24',
    cell: (row) =>
      row.quantity === undefined
        ? '—'
        : `${row.quantity.toLocaleString('en-NG')}${row.quantityMetric ? ` ${row.quantityMetric}` : ''}`,
  },
  {
    id: 'price',
    header: 'Sale Price',
    className: 'w-28',
    cell: (row) =>
      row.salePrice === undefined
        ? '—'
        : formatMaterialPrice(row.salePrice, row.currency),
  },
  {
    id: 'payment',
    header: 'Payment Status',
    className: 'w-24',
    cell: (row) => (
      <MaterialOrderStatus status={row.paymentStatus} kind="payment" />
    ),
  },
  {
    id: 'delivery',
    header: 'Delivery Status',
    className: 'w-28',
    cell: (row) => (
      <MaterialOrderStatus status={row.deliveryStatus} kind="delivery" />
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    className: 'w-20',
    cell: (row) =>
      row.id ? (
        <Link
          href={MATERIAL_ROUTES.order(row.id, row.productId)}
          aria-label={`View order ${row.id}`}
          className="rounded px-2 py-1 text-xs text-indigo-500 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          View
        </Link>
      ) : (
        <span>—</span>
      ),
  },
];
