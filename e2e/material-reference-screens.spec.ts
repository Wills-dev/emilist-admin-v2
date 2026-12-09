import { expect, test } from '@playwright/test';
import { materialProductDetailFixture } from '../src/features/materials/test/materialProductDetailFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('listing reference, orders table, and order detail work on desktop and mobile', async ({
  page,
  context,
}, testInfo) => {
  const mobile = testInfo.project.name.includes('mobile');
  await page.setViewportSize(
    mobile ? { width: 375, height: 850 } : { width: 1440, height: 1100 },
  );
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
  await page.route('**/api/admin/materials/orders?**', (route) =>
    route.fulfill({
      json: { message: 'success', data: { unknownOrders: true } },
    }),
  );
  await page.route('**/api/admin/materials/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  const calls: URL[] = [];
  let catalogRequests = 0;
  await page.route('**/api/admin/materials/products?**', (route) => {
    catalogRequests++;
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          products: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 0 },
        },
      },
    });
  });
  await page.route(
    '**/api/admin/materials/products/reference-product/details**',
    (route) => {
      calls.push(new URL(route.request().url()));
      return route.fulfill({
        json: materialProductDetailFixture({
          _id: 'reference-product',
          name: 'Sample Steel',
        }),
      });
    },
  );
  await page.goto('/materials/listings/reference-product');
  await expect(
    page.getByRole('heading', { name: 'Sample Steel', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Product gallery' }),
  ).toBeVisible();
  const gallery = page.getByRole('region', { name: 'Product gallery' });
  const galleryBounds = await gallery.boundingBox();
  const imageBounds = await gallery.locator('div').first().boundingBox();
  expect(galleryBounds).not.toBeNull();
  expect(imageBounds).not.toBeNull();
  expect(imageBounds!.width).toBeLessThanOrEqual(galleryBounds!.width + 1);
  await expect(
    page.getByRole('complementary', { name: 'Product reviews' }),
  ).toBeAttached();
  await expect(
    page.getByRole('button', { name: 'De-List Item', exact: true }),
  ).toBeDisabled();
  await page.screenshot({
    path: `/tmp/emilist-product-reference-${mobile ? 'mobile' : 'desktop'}.png`,
  });
  await page.getByRole('tab', { name: 'specifications', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Sample Steelworks');
  await page.getByRole('textbox', { name: 'Search comments' }).fill('quality');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'quality' &&
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('limit') === '10',
      ),
    )
    .toBe(true);
  await page.reload();
  await expect(
    page.getByRole('textbox', { name: 'Search comments' }),
  ).toHaveValue('quality');
  expect(catalogRequests).toBe(0);
  await page
    .getByRole('link', { name: 'View Product Orders', exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/materials\/listings\/reference-product\/orders$/,
  );
  await expect(
    page.getByText(
      'No sample orders match your search or filters. Live orders are unavailable.',
    ),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Product Info', exact: true }),
  ).toHaveAttribute('href', '/materials/listings/reference-product');
  await expect(
    page.getByRole('link', { name: 'Product Catalog', exact: true }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole('link', { name: 'Product Info', exact: true }),
  ).toBeVisible();
  await page.goto('/materials/orders');
  await expect(page).toHaveURL(/\/materials\/orders$/);
  await expect(
    page.getByRole('heading', { name: 'Orders unavailable' }),
  ).toBeVisible();
  await page.goto('/materials/orders/order-demo-record-60-004');
  await expect(
    page.getByRole('heading', {
      name: 'Dangote Cement — Order Details',
      exact: true,
    }),
  ).toBeAttached();
  await expect(
    page.getByRole('complementary', { name: 'Product reviews' }),
  ).toBeAttached();
  await page.screenshot({
    path: `/tmp/emilist-order-reference-${mobile ? 'mobile' : 'desktop'}.png`,
  });
  const trigger = page.getByRole('button', {
    name: 'Initiate Return',
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Initiate Order Return' });
  await expect(
    dialog.getByRole('button', { name: 'Submit', exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.goto('/materials/listings/demo-record-60-004');
  await expect(
    page.getByRole('heading', {
      name: 'Dangote Cement — Listing Details',
      exact: true,
    }),
  ).toBeAttached();
  const delist = page.getByRole('button', {
    name: 'De-List Item',
    exact: true,
  });
  await delist.click();
  await expect(
    page
      .getByRole('dialog', { name: 'De-List Item' })
      .getByRole('button', { name: 'Submit', exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(delist).toBeFocused();
  await page
    .getByRole('link', { name: 'View Product Orders', exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/materials\/listings\/demo-record-60-004\/orders$/,
  );
  await expect(
    page.getByRole('link', { name: 'View', exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole('table', { name: 'Material Orders' }),
  ).toContainText('Dangote Cement');
  await expect(
    page.getByRole('table', { name: 'Material Orders' }),
  ).not.toContainText('Sharp Sand');
  await page.getByRole('link', { name: 'Product Info', exact: true }).click();
  await expect(page).toHaveURL(/\/materials\/listings\/demo-record-60-004$/);

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
