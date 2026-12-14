import Link from 'next/link';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES } from '@/constants/routes';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { CustomerListingImage } from '@/features/customers/components/CustomerListingImage/CustomerListingImage';
import type { DataTableColumn } from '@/components/organisms/DataTable/DataTable';
import type { CustomerOrderRow } from './readCustomerOrders';
function badge(status: string | undefined) {
  if (!status) return '—';
  const value = status.toLowerCase();
  return (
    <StatusBadge
      tone={
        ['paid', 'completed', 'received', 'delivered'].includes(value)
          ? 'success'
          : ['failed', 'cancelled', 'canceled'].includes(value)
            ? 'danger'
            : ['pending', 'unpaid', 'processing'].includes(value)
              ? 'warning'
              : 'neutral'
      }
    >
      <span className="capitalize">{status}</span>
    </StatusBadge>
  );
}
export const customerOrderColumns: DataTableColumn<CustomerOrderRow>[] = [
  {
    id: 'date',
    header: 'Order Date',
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
    header: 'Order ID',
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
            href={MATERIAL_ROUTES.order(row.id, row.productId)}
            className="rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            {row.name ?? 'View order'}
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
        : row.currency && /^[A-Z]{3}$/.test(row.currency)
          ? new Intl.NumberFormat('en-NG', {
              style: 'currency',
              currency: row.currency,
              maximumFractionDigits: 2,
            }).format(row.price)
          : row.price.toLocaleString('en-NG'),
  },
  {
    id: 'quantity',
    header: 'Order Quantity',
    cell: (row) =>
      row.quantity === undefined
        ? '—'
        : `${row.quantity.toLocaleString('en-NG')}${row.metric ? ` ${row.metric}` : ''}`,
  },
  {
    id: 'payment',
    header: 'Payment Status',
    cell: (row) => badge(row.payment),
  },
  {
    id: 'status',
    header: 'Order Status',
    className: 'w-28',
    cell: (row) => badge(row.status),
  },
  {
    id: 'delivery',
    header: 'Delivery Status',
    className: 'w-28',
    cell: (row) => badge(row.delivery),
  },
  {
    id: 'actions',
    header: 'Actions',
    className: 'w-16',
    cell: (row) => (
      <RecordActions
        name={row.name ?? row.id ?? 'order'}
        actions={[]}
        viewHref={
          row.id ? MATERIAL_ROUTES.order(row.id, row.productId) : undefined
        }
        viewLabel="View Order"
        notice="Order information"
      />
    ),
  },
];

export const customerSaleColumns: DataTableColumn<CustomerOrderRow>[] = [
  { ...customerOrderColumns[0]!, header: 'Sale Date' },
  { ...customerOrderColumns[1]!, header: 'Sale ID' },
  {
    id: 'buyer',
    header: 'Buyer Name',
    className: 'w-36',
    cell: (row) =>
      row.buyerId ? (
        <Link
          href={CUSTOMER_ROUTES.details(row.buyerId)}
          title={row.buyerName ?? row.buyerId}
          className="block truncate rounded underline underline-offset-2 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {row.buyerName ?? row.buyerId}
        </Link>
      ) : (
        (row.buyerName ?? '—')
      ),
  },
  customerOrderColumns[2]!,
  { ...customerOrderColumns[5]!, header: 'Quantity' },
  { ...customerOrderColumns[4]!, header: 'Sale Price' },
  {
    id: 'address',
    header: 'Delivery Address',
    className: 'w-44',
    cell: (row) => row.address ?? '—',
  },
  customerOrderColumns[8]!,
  customerOrderColumns[9]!,
];
