import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LiveMaterialProductInfo } from './LiveMaterialProductInfo';
import { readMaterialProductDetails } from '@/features/materials/helpers/readMaterialProductDetails';
import { materialProductDetailFixture } from '@/features/materials/test/materialProductDetailFixture';

const state = vi.hoisted(() => ({ setSearch: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/materials/listings/sample-product',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock(
  '@/features/materials/hooks/useMaterialProductInfo/useMaterialProductInfo',
  () => ({
    useMaterialProductInfo: () => ({
      query: { isSuccess: true },
      product: readMaterialProductDetails(
        materialProductDetailFixture({
          _id: 'sample-product',
          name: 'Sample steel',
        }),
        'sample-product',
      ),
      filters: { search: '' },
      setSearch: state.setSearch,
    }),
  }),
);

it('renders the listing reference regions using the supplied detail response including real zero ratings', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LiveMaterialProductInfo productId="sample-product" />
    </QueryClientProvider>,
  );
  expect(
    screen.getByRole('heading', { name: 'Sample steel' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: 'View Product Orders' }),
  ).toHaveAttribute('href', '/materials/listings/sample-product/orders');
  expect(screen.getByRole('button', { name: 'De-List Item' })).toBeEnabled();
  expect(
    screen.getByRole('region', { name: 'Product gallery' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('complementary', { name: 'Product reviews' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: '0 Reviews' }),
  ).toBeInTheDocument();
  expect(screen.getByText('0 Reviews')).toBeInTheDocument();
  expect(
    screen.queryByLabelText(/out of 5, .* sample reviews/),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole('tab', { name: 'specifications' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Sample steel for testing.')).toBeInTheDocument();
  expect(screen.getByText('Sample Steelworks')).toBeInTheDocument();
  expect(
    screen.getByText('Sample City, Sample State, Sample Country'),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'No comments yet' }),
  ).toBeInTheDocument();
  expect(screen.getByText('1,000 bag in stock')).toBeInTheDocument();
});
it('passes comment search to the server-query control', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LiveMaterialProductInfo productId="sample-product" />
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByRole('textbox', { name: 'Search comments' }), {
    target: { value: 'quality' },
  });
  expect(state.setSearch).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole('textbox', { name: 'Search comments' }), {
    key: 'Enter',
  });
  expect(state.setSearch).toHaveBeenCalledWith('quality');
});

it('uses the merchant displayImage and falls back to initials when it fails', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LiveMaterialProductInfo productId="sample-product" />
    </QueryClientProvider>,
  );
  const merchant = screen.getByRole('region', { name: 'Product merchant' });
  const image = within(merchant).getByAltText('');
  expect(image.getAttribute('src')).toContain(
    encodeURIComponent(materialProductDetailFixture().data.userId.displayImage),
  );
  fireEvent.error(image);
  expect(within(merchant).queryByAltText('')).not.toBeInTheDocument();
  expect(within(merchant).getByText('SM')).toBeInTheDocument();
});
