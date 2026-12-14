import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('customer list loads, debounces search, filters and retries without invented rows', async ({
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
  await page.route('**/api/admin/customers/summary', (route) =>
    route.fulfill({ json: { data: { totalCustomers: 19 } } }),
  );
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route('**/api/admin/customers?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await gate;
    return route.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/customers?page=3');
  await expect(
    page.getByRole('status', { name: 'Loading customer content', exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText('Customers unavailable', { exact: true }),
  ).toBeVisible();
  const before = calls.length;
  const search = page.getByRole('textbox', {
    name: 'Search customer count',
    exact: true,
  });
  await search.fill('test');
  expect(calls.length).toBe(before);
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'test' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await expect(
    page.getByRole('textbox', { name: 'KYC', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('Active');
  await page
    .getByRole('combobox', { name: 'Profile complete', exact: true })
    .selectOption('true');
  await page
    .getByRole('textbox', { name: 'Customer type', exact: true })
    .fill('expert');
  await page
    .getByRole('button', { name: 'Apply customer filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          !url.searchParams.has('kyc') &&
          url.searchParams.get('profileComplete') === 'true' &&
          url.searchParams.get('type') === 'expert',
      ),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page
      .getByRole('alert', { name: 'Page loading error' })
      .getByText('Unable to load customers.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByText('Customers unavailable', { exact: true }),
  ).toBeVisible();
});

test('customer rows map names, null profiles and pagination and restore green create button', async ({
  page,
  context,
}) => {
  const { customerListFixture } =
    await import('../src/features/customers/test/customerListFixture');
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
  await page.route('**/api/admin/customers/summary', (route) =>
    route.fulfill({ json: { data: { totalCustomers: 19 } } }),
  );
  await page.route('**/api/admin/customers?**', (route) =>
    route.fulfill({
      json: customerListFixture(
        Number(new URL(route.request().url()).searchParams.get('page') ?? 1),
      ),
    }),
  );
  await page.goto('/customers');
  await expect(
    page.getByRole('link', { name: 'Sample Customer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-customer-1');
  await expect(
    page.getByRole('link', { name: 'incomplete123', exact: true }),
  ).toHaveAttribute('href', '/customers/incomplete');
  await expect(
    page.getByRole('cell', { name: 'Incomplete', exact: true }),
  ).toBeAttached();
  await expect(
    page.getByRole('button', { name: '+ Create new customer', exact: true }),
  ).toHaveClass(/bg-green-500/);
  await expect(
    page.getByRole('link', { name: 'View Sample Customer', exact: true }),
  ).toHaveCount(0);
  await page.getByLabel('Actions for Sample Customer', { exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'View', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-customer-1');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'Sample Customer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-customer-2');
});

test('filter panel animates opening and closing and disables hidden controls', async ({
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
  await page.route('**/api/admin/customers/summary', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.route('**/api/admin/customers?**', (route) =>
    route.fulfill({ json: { data: { customers: [] } } }),
  );
  await page.goto('/customers');
  const toggle = page.getByRole('button', {
    name: 'Toggle status filter',
    exact: true,
  });
  const id = await toggle.getAttribute('aria-controls');
  const panel = page.locator(`[id="${id}"]`);
  await expect(panel).toHaveAttribute('inert', '');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect
    .poll(() =>
      panel.evaluate((node) => Math.round(node.getBoundingClientRect().height)),
    )
    .toBeGreaterThan(0);
  await expect(
    page.getByRole('combobox', { name: 'Status', exact: true }),
  ).toBeVisible();
  expect(
    await panel.evaluate((node) => getComputedStyle(node).transitionProperty),
  ).toContain('grid-template-rows');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toHaveAttribute('inert', '');
  await expect
    .poll(() =>
      panel.evaluate((node) => Math.round(node.getBoundingClientRect().height)),
    )
    .toBe(0);
  await expect(
    page.getByRole('combobox', { name: 'Status', exact: true }),
  ).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  expect(
    await panel.evaluate((node) => getComputedStyle(node).transitionProperty),
  ).toBe('none');
});
