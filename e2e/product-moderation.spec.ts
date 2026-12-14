import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
import { customerListingsFixture } from '../src/features/customers/test/customerListingsFixture';
import { materialProductDetailFixture } from '../src/features/materials/test/materialProductDetailFixture';
test('customer material actions list with confirmation and delist with an optional reason', async ({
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
  await page.route('**/api/admin/customers/sample-live/details', (route) =>
    route.fulfill({ json: customerDetailFixture() }),
  );
  let status = 'pending';
  let listCalls = 0,
    delistCalls = 0;
  await page.route(
    '**/api/admin/customers/sample-live/listings?**',
    (route) => {
      const body = customerListingsFixture();
      if (body.data.listings[0]) body.data.listings[0].displayStatus = status;
      return route.fulfill({ json: body });
    },
  );
  await page.route(
    '**/api/admin/materials/products/sample-product-1/list',
    (route) => {
      listCalls++;
      expect(route.request().postDataJSON()).toEqual({});
      status = 'listed';
      return route.fulfill({ status: 204 });
    },
  );
  await page.route(
    '**/api/admin/materials/products/sample-product-1/delist',
    (route) => {
      delistCalls++;
      expect(route.request().postDataJSON()).toEqual({});
      status = 'delisted';
      return route.fulfill({ status: 204 });
    },
  );
  await page.goto('/customers/sample-live/listed-items');
  const trigger = page.getByLabel('Actions for Sample steel', { exact: true });
  await trigger.click();
  await expect(
    page.getByRole('button', { name: 'List Product', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Delist Product', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'List Product', exact: true }).click();
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox')).toHaveCount(0);
  await dialog
    .getByRole('button', { name: 'Confirm List', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(listCalls).toBe(1);
  await trigger.click();
  await expect(
    page.getByRole('button', { name: 'List Product', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Delist Product', exact: true })
    .click();
  dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('textbox', { name: 'Reason (optional)' }),
  ).toBeVisible();
  await dialog
    .getByRole('button', { name: 'Delist Product', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(delistCalls).toBe(1);
  await trigger.click();
  await expect(
    page.getByRole('button', { name: 'List Product', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Delist Product', exact: true }),
  ).toHaveCount(0);
});
test('product info uses the same reason modal and confirmed endpoint', async ({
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
  await page.route(
    '**/api/admin/materials/products/sample-product-1/details?**',
    (route) =>
      route.fulfill({
        json: materialProductDetailFixture({
          _id: 'sample-product-1',
          listingStatus: 'listed',
        }),
      }),
  );
  let calls = 0;
  await page.route(
    '**/api/admin/materials/products/sample-product-1/delist',
    (route) => {
      calls++;
      expect(route.request().postDataJSON()).toEqual({
        reason: 'Needs correction',
      });
      return route.fulfill({ status: 204 });
    },
  );
  await page.goto('/materials/listings/sample-product-1');
  const delist = page.getByRole('button', {
    name: 'De-List Item',
    exact: true,
  });
  // Verify the actual hover color stays green rather than inheriting a dark primary.
  await delist.hover();
  await expect
    .poll(() =>
      delist.evaluate((element) => {
        const probe = document.createElement('canvas').getContext('2d');
        if (!probe) return false;
        probe.fillStyle = getComputedStyle(element).backgroundColor;
        probe.fillRect(0, 0, 1, 1);
        const [red, green, blue] = probe.getImageData(0, 0, 1, 1).data;
        return green! > red! && green! > blue!;
      }),
    )
    .toBe(true);
  await delist.click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('button', { name: 'Delist Product', exact: true }),
  ).toHaveClass(/bg-emerald-500/);
  await dialog
    .getByRole('textbox', { name: 'Reason (optional)' })
    .fill(' Needs correction ');
  await dialog
    .getByRole('button', { name: 'Delist Product', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(calls).toBe(1);
});

test('all materials uses confirmation and does not submit on cancel', async ({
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
  await page.route('**/api/admin/materials/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.route('**/api/admin/materials/products?**', (route) =>
    route.fulfill({
      json: {
        data: {
          products: [
            { id: 'sample-product-1', name: 'Sample steel', status: 'pending' },
          ],
          pagination: { page: 1, total: 1, pages: 1 },
        },
      },
    }),
  );
  let calls = 0;
  await page.route(
    '**/api/admin/materials/products/sample-product-1/list',
    (route) => {
      calls++;
      return route.fulfill({ status: 503, json: { message: 'unavailable' } });
    },
  );
  await page.goto('/materials');
  const trigger = page.getByLabel('Actions for Sample steel', { exact: true });
  await trigger.click();
  await page.getByRole('button', { name: 'List Product', exact: true }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  expect(calls).toBe(0);
  await trigger.click();
  await page.getByRole('button', { name: 'List Product', exact: true }).click();
  dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Confirm List', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText(
    'result could not be confirmed',
  );
  await expect(
    dialog.getByRole('button', { name: 'Confirm List', exact: true }),
  ).toBeDisabled();
  expect(calls).toBe(1);
});
