'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES } from '@/constants/routes';
import { MaterialProductActions } from '@/features/materials/components/MaterialProductActions/MaterialProductActions';
import { Button } from '@/components/ui/Button/Button';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/organisms/DataTable/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { MaterialsTabs } from '@/features/materials/components/MaterialsTabs/MaterialsTabs';
import { MaterialProductName } from '@/features/materials/components/MaterialProductName/MaterialProductName';
import { ProductCatalogSkeleton } from '@/features/materials/components/ProductCatalogSkeleton/ProductCatalogSkeleton';
import { ProductCatalogFilters } from '@/features/materials/components/ProductCatalogFilters/ProductCatalogFilters';
import { useGetMaterialProducts } from '@/features/materials/hooks/useGetMaterialProducts/useGetMaterialProducts';
import {
  readMaterialProductsPresentation,
  type MaterialProductListRow,
} from '@/features/materials/helpers/readMaterialProductsPresentation';
import { MaterialProductStatus } from '@/features/materials/components/MaterialProductStatus/MaterialProductStatus';
import { formatMaterialPrice } from '@/features/materials/helpers/formatMaterialPrice';
import { ApiError } from '@/lib/api/apiError';

const unavailable = () => (
  <span className="text-slate-400" aria-label="Unavailable">
    —
  </span>
);
const columns: DataTableColumn<MaterialProductListRow>[] = [
  {
    id: 'date',
    header: 'Date Listed',
    className: 'w-24',
    cell: (row) =>
      row.listedAt
        ? new Intl.DateTimeFormat('en-GB', {
            dateStyle: 'medium',
            timeZone: 'UTC',
          }).format(new Date(row.listedAt ?? ''))
        : unavailable(),
  },
  {
    id: 'id',
    header: 'Listing ID',
    className: 'w-28',
    cell: (row) => (
      <span className="block truncate" title={row.id}>
        {row.id}
      </span>
    ),
  },
  {
    id: 'name',
    header: 'Product Name',
    className: 'w-40',
    cell: (row) =>
      row.id ? (
        <Link
          href={MATERIAL_ROUTES.listing(row.id)}
          aria-label={`View info for ${row.name ?? 'product'}`}
          className="block rounded hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          <MaterialProductName
            name={row.name ?? 'Unavailable'}
            image={row.image}
          />
        </Link>
      ) : (
        <MaterialProductName
          name={row.name ?? 'Unavailable'}
          image={row.image}
        />
      ),
  },
  {
    id: 'merchant',
    header: 'Merchant',
    className: 'w-28',
    cell: (row) =>
      row.merchantId ? (
        <Link
          href={CUSTOMER_ROUTES.details(row.merchantId)}
          className="rounded underline underline-offset-2 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {row.merchant ?? 'View Merchant'}
        </Link>
      ) : (
        (row.merchant ?? unavailable())
      ),
  },
  {
    id: 'category',
    header: 'Item Category',
    className: 'w-28',
    cell: (row) => row.category ?? unavailable(),
  },
  {
    id: 'price',
    header: 'Unit Price',
    className: 'w-28',
    cell: (row) =>
      row.price === undefined ? (
        unavailable()
      ) : (
        <span>
          {formatMaterialPrice(row.price, row.currency)}
          {row.priceMetric ? ` / ${row.priceMetric}` : ''}
        </span>
      ),
  },
  {
    id: 'stock',
    header: 'Stock',
    className: 'w-24',
    cell: (row) =>
      row.stock === undefined
        ? unavailable()
        : `${row.stock.toLocaleString('en-NG')}${row.quantityMetric ? ` ${row.quantityMetric}` : ''}`,
  },
  {
    id: 'sold',
    header: 'Quantity Sold',
    className: 'w-24',
    cell: (row) =>
      row.quantitySold === undefined
        ? unavailable()
        : row.quantitySold.toLocaleString('en-NG'),
  },
  {
    id: 'status',
    header: 'Status',
    className: 'w-24',
    cell: (row) =>
      row.status ? (
        <MaterialProductStatus status={row.status} />
      ) : (
        unavailable()
      ),
  },
  {
    id: 'actions',
    header: 'Actions',
    className: 'w-16',
    cell: (row) => <MaterialProductActions product={row} />,
  },
];

export function LiveProductCatalog() {
  const { query, filters, update, invalidFilters } = useGetMaterialProducts();
  const data = readMaterialProductsPresentation(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load products." />}
      <div className="space-y-4">
        <h2 className="sr-only">Product Catalog</h2>
        <TableToolbar
          leading={<MaterialsTabs />}
          label="Products"
          count={data.pagination?.totalRecords ?? '—'}
          search={filters.search}
          status={filters.status || 'all'}
          statuses={Array.from(
            new Set([
              'listed',
              'pending',
              filters.status,
              ...(data.rows.map((product) => product.status || '') ?? []),
            ]),
          ).filter(Boolean)}
          onSearch={(search) => update({ search })}
          onStatus={(status) => update({ status })}
          filterControls={
            <ProductCatalogFilters
              key={`${filters.category}:${filters.merchantId}`}
              filters={filters}
              onApply={update}
            />
          }
        />
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating product catalog…
          </p>
        )}
        {invalidFilters ? (
          <div role="alert" className="space-y-3 bg-white p-6">
            <p>Some product filters are invalid. Clear them to continue.</p>
            <Button
              onClick={() =>
                window.history.replaceState(null, '', '/materials')
              }
            >
              Clear Filters
            </Button>
          </div>
        ) : query.isPending ? (
          <ProductCatalogSkeleton tableOnly />
        ) : query.isError ? (
          <div
            role="alert"
            className="space-y-3 rounded-lg border border-slate-200 bg-white p-6"
          >
            <p>
              {unauthorized
                ? 'Sign in again to load the product catalog.'
                : forbidden
                  ? 'You do not have permission to view the product catalog.'
                  : 'Unable to load the product catalog. Please try again.'}
            </p>
            {unauthorized ? (
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            ) : (
              <Button
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Retry
              </Button>
            )}
          </div>
        ) : !data.mapped ? (
          <p role="status" className="bg-white p-6 text-sm text-slate-600">
            Data received. Table view is not available yet.
          </p>
        ) : (
          <>
            <DataTable
              rows={data.rows}
              columns={columns}
              rowKey={(row) => row.key}
              caption="Product Catalog"
              fixture={false}
              emptyMessage="No products match your search or filters."
            />
            {data.pagination && (
              <Pagination
                page={data.pagination.currentPage}
                pages={Math.max(1, data.pagination.totalPages)}
                count={data.pagination.totalRecords}
                fixture={false}
                onPageChange={(page) => update({ page })}
              />
            )}
            {!data.pagination && (
              <p className="text-xs text-slate-500">
                Pagination is unavailable until response fields are confirmed.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
