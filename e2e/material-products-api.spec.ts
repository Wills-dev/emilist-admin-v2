import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('product catalog skeleton, server filters, pagination, and error recovery', async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: 'emilist_admin_token',
      value: 'synthetic-session',
      url: 'http://127.0.0.1:4317',
      httpOnly: true,
    },
  ]);
  await page.route('**/api/admin-auth/current-user', (route) =>
    route.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  await page.route('**/_next/image**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jhAAAAABJRU5ErkJggg==',
        'base64',
      ),
    }),
  );
  let release: () => void = () => {};
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requests: URLSearchParams[] = [];
  let fail = false;
  await page.route('**/api/admin/materials/products?**', async (route) => {
    await ready;
    const params = new URL(route.request().url()).searchParams;
    requests.push(params);
    if (fail)
      return route.fulfill({ status: 403, json: { message: 'Forbidden' } });
    const currentPage = Number(params.get('page') || 1);
    const empty = params.get('search') === 'no-products';
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          products: empty
            ? []
            : [
                {
                  id: `live-product-${currentPage}`,
                  name: `Cement sample ${currentPage}`,
                  status: 'listed',
                  listedAt: '2026-11-20T10:30:00.000Z',
                  merchant: { firstName: 'Sample', lastName: 'Merchant' },
                  category: { name: 'Building' },
                  price: 2000,
                  currency: 'NGN',
                  priceMetric: 'bag',
                  stock: 1000,
                  quantityMetric: 'bag',
                  quantitySold: 0,
                  image:
                    'https://res.cloudinary.com/dkdmwicti/image/upload/synthetic-product.png',
                },
              ],
          pagination: {
            page: currentPage,
            limit: 10,
            total: empty ? 0 : 11,
            pages: empty ? 0 : 2,
          },
        },
      },
    });
  });
  await page.goto('/materials');
  await expect(
    page.getByRole('status', { name: 'Loading product catalog' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText('Cement sample 1', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Cement sample 1 product image' }),
  ).toBeVisible();
  await expect(
    page.getByText('Sample Merchant', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('₦2,000 / bag', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(
    page.getByText('Cement sample 2', { exact: true }),
  ).toBeVisible();
  await page.getByRole('textbox', { name: 'Search products' }).fill('cement');
  await expect(page).toHaveURL(/search=cement/);
  await expect(page).not.toHaveURL(/page=2/);
  await page.getByRole('button', { name: 'Toggle status filter' }).click();
  await page
    .getByRole('combobox', { name: 'Filter by status' })
    .selectOption('listed');
  await page.getByLabel('Category', { exact: true }).fill('building');
  await page.getByLabel('Merchant ID', { exact: true }).fill('invalid');
  await page.getByRole('button', { name: 'Apply Filters' }).click();
  await expect(
    page.getByText('Enter a 24-character merchant ID.'),
  ).toBeVisible();
  await page
    .getByLabel('Merchant ID', { exact: true })
    .fill('64e1a2b3c4d5e6f7a8b9c0d1');
  await page.getByRole('button', { name: 'Apply Filters' }).click();
  await expect(page).toHaveURL(/merchantId=64e1a2b3c4d5e6f7a8b9c0d1/);
  await expect
    .poll(() =>
      requests.some(
        (params) =>
          params.get('category') === 'building' &&
          params.get('status') === 'listed' &&
          params.get('merchantId') === '64e1a2b3c4d5e6f7a8b9c0d1',
      ),
    )
    .toBe(true);
  await page
    .getByRole('textbox', { name: 'Search products' })
    .fill('no-products');
  await expect(
    page.getByText('No products match your search or filters.'),
  ).toBeVisible();
  fail = true;
  await page.getByRole('textbox', { name: 'Search products' }).fill('denied');
  await expect(
    page.getByText('You do not have permission to view the product catalog.'),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(
    page.getByText('Cement sample 1', { exact: true }),
  ).toBeVisible();
  const size = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(size.scroll).toBeLessThanOrEqual(size.width);
  await page.route('**/api/admin/materials/products?**', (route) =>
    route.fulfill({
      json: {
        message: 'another envelope',
        items: [{ label: 'Unknown shape' }],
      },
    }),
  );
  await page
    .getByRole('textbox', { name: 'Search products' })
    .fill('new-shape');
  await expect(
    page.getByText('Data received. Table view is not available yet.'),
  ).toBeVisible();
});
