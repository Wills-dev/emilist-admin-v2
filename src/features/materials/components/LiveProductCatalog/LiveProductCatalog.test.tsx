import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { render as renderBase, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LiveProductCatalog } from './LiveProductCatalog';
import { ApiError } from '@/lib/api/apiError';
function render(ui: ReactNode) {
  return renderBase(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );
}
const state = vi.hoisted(() => ({
  query: {} as Record<string, unknown>,
  invalid: false,
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/materials',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock(
  '@/features/materials/hooks/useGetMaterialProducts/useGetMaterialProducts',
  () => ({
    useGetMaterialProducts: () => ({
      query: state.query,
      filters: { search: '', status: '', category: '', merchantId: '' },
      update: vi.fn(),
      invalidFilters: state.invalid,
    }),
  }),
);
it('shows a catalog-shaped skeleton instead of an empty state while loading', () => {
  state.query = { isPending: true };
  state.invalid = false;
  render(<LiveProductCatalog />);
  expect(
    screen.getByRole('status', { name: 'Loading product catalog' }),
  ).toBeInTheDocument();
  expect(
    screen.queryByText('No products match your search or filters.'),
  ).not.toBeInTheDocument();
});
it('provides a sign-in action when the backend rejects the session', () => {
  state.query = {
    isError: true,
    error: new ApiError('Expired', 'unauthorized'),
  };
  state.invalid = false;
  render(<LiveProductCatalog />);
  expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
    'href',
    '/login',
  );
});
it('renders an empty server result without fixture products', () => {
  state.query = {
    data: {
      products: [],
      pagination: { page: 1, pages: 0, total: 0 },
    },
  };
  state.invalid = false;
  render(<LiveProductCatalog />);
  expect(
    screen.getByText('No products match your search or filters.'),
  ).toBeInTheDocument();
});
it('offers clearing invalid URL filters rather than silently fetching defaults', () => {
  state.query = {};
  state.invalid = true;
  render(<LiveProductCatalog />);
  expect(
    screen.getByRole('button', { name: 'Clear Filters' }),
  ).toBeInTheDocument();
});

it('renders the supplied product fields including zero quantity sold', () => {
  state.invalid = false;
  state.query = {
    data: {
      message: 'success',
      data: {
        products: [
          {
            id: 'product-123',
            listedAt: '2026-11-25T21:19:35.927Z',
            name: 'Sample steel',
            image: null,
            merchant: { firstName: 'Sample', lastName: 'Merchant' },
            category: { name: 'Steel' },
            price: 2000,
            currency: 'NGN',
            priceMetric: 'bag',
            stock: 1000,
            quantityMetric: 'bag',
            quantitySold: 0,
            status: 'pending',
          },
        ],
        pagination: { page: 1, limit: 10, total: 8, pages: 1 },
      },
    },
  };
  render(<LiveProductCatalog />);
  expect(screen.getByText('product-123')).toBeInTheDocument();
  expect(screen.getByText('Sample Merchant')).toBeInTheDocument();
  expect(screen.getByText('Steel', { exact: true })).toBeInTheDocument();
  expect(screen.getByText('₦2,000 / bag')).toBeInTheDocument();
  expect(screen.getByText('1,000 bag')).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '0' })).toBeInTheDocument();
  expect(screen.getByText('25 Nov 2026')).toBeInTheDocument();
  expect(
    screen.getByText('8 matching records. Page 1 of 1.'),
  ).toBeInTheDocument();
});
