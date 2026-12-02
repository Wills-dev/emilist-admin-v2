import { expect, test } from '@playwright/test';
import { materialProductDetailFixture } from '../src/features/materials/test/materialProductDetailFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('product and merchant links work on navigation and refresh; actions follow status', async ({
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
  const merchantId = '000000000000000000000001';
  let status = 'listed';
  const product = () => ({
    id: 'synthetic-live-product',
    name: 'Demo Steel',
    listedAt: '2026-11-25T21:19:35.927Z',
    merchant: {
      _id: merchantId,
      firstName: 'Sample',
      lastName: 'Merchant',
      email: 'merchant@example.invalid',
      uniqueId: 'sample',
    },
    category: { name: 'Steel' },
    price: 2000,
    currency: 'NGN',
    priceMetric: 'bag',
    stock: 10,
    quantityMetric: 'bag',
    quantitySold: 0,
    status,
  });
  let catalogRequests = 0;
  await page.route('**/api/admin/materials/products?**', (route) => {
    catalogRequests++;
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          products: [product()],
          pagination: { page: 1, limit: 10, total: 1, pages: 1 },
        },
      },
    });
  });
  await page.route(
    '**/api/admin/materials/products/synthetic-live-product/details**',
    (route) =>
      route.fulfill({
        json: materialProductDetailFixture({ status, listingStatus: status }),
      }),
  );
  await page.goto('/materials');
  await expect(
    page.getByRole('link', { name: 'View info for Demo Steel' }),
  ).toHaveAttribute('href', '/materials/listings/synthetic-live-product');
  await expect(
    page.getByRole('link', { name: 'Sample Merchant', exact: true }),
  ).toHaveAttribute('href', `/customers/${merchantId}`);
  await page.getByLabel('Actions for Demo Steel').click();
  await expect(
    page.getByRole('link', { name: 'View Info', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'View Merchant', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Delist Product — unavailable' }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Actions for Demo Steel')).toBeFocused();
  const beforeDetails = catalogRequests;
  await page.getByRole('link', { name: 'View info for Demo Steel' }).click();
  await expect(
    page.getByRole('heading', { name: 'Demo Steel', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Demo Steel', exact: true }),
  ).toBeVisible();
  expect(catalogRequests).toBe(beforeDetails);
  await page
    .getByRole('link', { name: 'Sample Merchant', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Merchant Info', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('merchant@example.invalid', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Sample Merchant', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'View Merchant Products', exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`merchantId=${merchantId}`));
  await expect(
    page.getByRole('link', { name: 'View info for Demo Steel' }),
  ).toBeVisible();
  status = 'pending';
  await page.reload();
  await page.getByLabel('Actions for Demo Steel').click();
  await expect(
    page.getByRole('button', { name: 'List Product — unavailable' }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Delist Product — unavailable' }),
  ).toHaveCount(0);
});
