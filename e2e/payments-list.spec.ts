import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('payments request shows a table skeleton, debounces search, forwards filters and retries', async ({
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
  await page.route('**/api/admin/payments/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route('**/api/admin/payments?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await gate;
    return route.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unconfirmed: true } },
    });
  });
  await page.goto(
    '/payments?page=3&currency=GBP&startDate=2026-11-01&endDate=2026-11-30',
  );
  await expect(
    page.getByRole('status', { name: 'Loading payments', exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText('Payments unavailable', { exact: true }),
  ).toBeVisible();
  expect(calls[0]?.searchParams.get('currency')).toBe('GBP');
  const before = calls.length;
  const search = page.getByRole('textbox', {
    name: 'Search payments',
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
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('startDate') === '2026-11-01',
      ),
    )
    .toBe(true);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('pending');
  await page
    .getByRole('combobox', { name: 'Transaction type', exact: true })
    .selectOption('CREDIT');
  await page
    .getByRole('combobox', { name: 'Payment method', exact: true })
    .selectOption('Card');
  await page
    .getByRole('textbox', { name: 'Service type', exact: true })
    .fill('job');
  await page
    .getByRole('button', { name: 'Apply payment filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('status') === 'pending' &&
          url.searchParams.get('type') === 'CREDIT' &&
          url.searchParams.get('paymentMethod') === 'Card' &&
          url.searchParams.get('serviceType') === 'job',
      ),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page
      .getByRole('alert', { name: 'Page loading error' })
      .getByText('Unable to load payments.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByText('Payments unavailable', { exact: true }),
  ).toBeVisible();
});

test('maps mixed-currency rows and pagination with independent table and summary currencies', async ({
  page,
  context,
}) => {
  const { paymentsFixture } =
    await import('../src/features/payments/test/paymentsFixture');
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
  await page.route('**/api/admin/payments/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  const calls: URL[] = [];
  await page.route('**/api/admin/payments?**', (route) => {
    const url = new URL(route.request().url());
    calls.push(url);
    return route.fulfill({
      json: paymentsFixture(Number(url.searchParams.get('page') ?? 1)),
    });
  });
  await page.goto('/payments');
  const table = page.getByRole('region', {
    name: 'Payments table scroll area',
    exact: true,
  });
  await expect(table.getByText('PS-SAMPLE-1-1', { exact: true })).toBeVisible();
  await expect(
    table.getByRole('link', { name: 'Sample Buyer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-buyer');
  await expect(
    table.getByRole('link', { name: 'Sample Customer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-customer');
  await expect(table.getByText('₦150', { exact: true })).toBeAttached();
  await expect(
    table.getByText(/(?:US\$|\$|USD\s*)25\.5/, { exact: true }),
  ).toBeAttached();
  await expect(table.getByText('completed', { exact: true })).toBeAttached();
  await expect(
    page.getByRole('combobox', { name: 'Payment table currency', exact: true }),
  ).toHaveValue('all');
  expect(calls.every((url) => !url.searchParams.has('currency'))).toBe(true);
  await page
    .getByRole('combobox', { name: 'Payment summary currency', exact: true })
    .selectOption('EUR');
  await expect(page).toHaveURL(/summaryCurrency=EUR/);
  expect(calls.every((url) => !url.searchParams.has('currency'))).toBe(true);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(table.getByText('PS-SAMPLE-2-1', { exact: true })).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Payment table currency', exact: true })
    .selectOption('USD');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('currency') === 'USD' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await page
    .getByRole('combobox', { name: 'Payment table currency', exact: true })
    .selectOption('all');
  await expect(page).not.toHaveURL(/[?&]currency=/);
  await page.reload();
  await expect(
    page.getByRole('combobox', { name: 'Payment table currency', exact: true }),
  ).toHaveValue('all');
  expect(calls.at(-1)?.searchParams.has('currency')).toBe(false);
  await page
    .getByLabel('Actions for transaction PS-SAMPLE-1-1', { exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'View', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', {
      name: 'Download as PDF',
      exact: true,
    }),
  ).toBeEnabled();
});

test('withdrawals tab requests only withdrawal filters and preserves the summary', async ({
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
  let summaries = 0;
  await page.route('**/api/admin/payments/summary?**', (route) => {
    summaries++;
    return route.fulfill({ json: { data: {} } });
  });
  const { paymentsFixture } =
    await import('../src/features/payments/test/paymentsFixture');
  await page.route('**/api/admin/payments?**', (route) =>
    route.fulfill({ json: paymentsFixture() }),
  );
  const calls: URL[] = [];
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/admin/payments/withdrawals?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await gate;
    return route.fulfill({ json: { data: { unknown: true } } });
  });
  await page.goto('/payments');
  await expect(page.getByText('PS-SAMPLE-1-1', { exact: true })).toBeVisible();
  const before = summaries;
  await page
    .getByRole('button', { name: 'Withdrawal Requests', exact: true })
    .click();
  await expect(page).toHaveURL(/tab=withdrawals/);
  await expect(
    page.getByRole('status', {
      name: 'Loading withdrawal requests',
      exact: true,
    }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText('Withdrawal requests unavailable', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Search withdrawals', exact: true })
    .fill('test');
  await page
    .getByRole('textbox', { name: 'Search withdrawals', exact: true })
    .press('Enter');
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('search') === 'test'))
    .toBe(true);
  expect(
    calls.every(
      (url) =>
        !url.searchParams.has('type') &&
        !url.searchParams.has('paymentMethod') &&
        !url.searchParams.has('serviceType'),
    ),
  ).toBe(true);
  await page.getByRole('button', { name: 'All Payments', exact: true }).click();
  await expect(page.getByText('PS-SAMPLE-1-1', { exact: true })).toBeVisible();
  expect(summaries).toBe(before);
});

test('withdrawal rows show requester, bank, balances and status-dependent menus', async ({
  page,
  context,
}) => {
  const { withdrawalsFixture } =
    await import('../src/features/payments/test/withdrawalsFixture');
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
  await page.route('**/api/admin/payments/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  let status = 'pending';
  await page.route('**/api/admin/payments/withdrawals?**', (route) =>
    route.fulfill({ json: withdrawalsFixture(status) }),
  );
  await page.goto('/payments?tab=withdrawals');
  const table = page.getByRole('region', {
    name: 'Withdrawal Requests table scroll area',
    exact: true,
  });
  await expect(table.getByText('WD-SAMPLE', { exact: true })).toBeVisible();
  await expect(
    table.getByRole('link', { name: 'Sample Requester', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-requester');
  await expect(
    table.getByText('Sample Bank - SAMPLE ACCOUNT', { exact: true }),
  ).toBeAttached();
  await expect(table.getByText('₦100,000', { exact: true })).toBeAttached();
  await expect(table.getByText('₦595,000', { exact: true })).toBeAttached();
  await expect(table.getByText('₦495,000', { exact: true })).toBeAttached();
  const actions = page.getByLabel('Actions for withdrawal WD-SAMPLE', {
    exact: true,
  });
  await actions.scrollIntoViewIfNeeded();
  await actions.click();
  await expect(
    page.getByRole('button', { name: 'Approve', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'Decline', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'View', exact: true }),
  ).toBeEnabled();
  status = 'completed';
  await page.reload();
  await expect(table.getByText('completed', { exact: true })).toBeAttached();
  await actions.scrollIntoViewIfNeeded();
  await actions.click();
  await expect(
    page.getByRole('button', { name: 'View', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Approve', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Decline', exact: true }),
  ).toHaveCount(0);
});

test('actions stay visible without horizontal scrolling and final row menu opens above', async ({
  page,
  context,
}) => {
  const { paymentsFixture } =
    await import('../src/features/payments/test/paymentsFixture');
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
  await page.route('**/api/admin/payments/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.route('**/api/admin/payments?**', (route) =>
    route.fulfill({ json: paymentsFixture() }),
  );
  await page.goto('/payments');
  const area = page.getByRole('region', {
    name: 'Payments table scroll area',
    exact: true,
  });
  const trigger = page.getByLabel('Actions for transaction PS-SAMPLE-1-2', {
    exact: true,
  });
  await expect(trigger).toBeVisible();
  expect(await area.evaluate((node) => node.scrollLeft)).toBe(0);
  const bounds = await area.boundingBox();
  const button = await trigger.boundingBox();
  expect(button!.x).toBeGreaterThanOrEqual(bounds!.x);
  expect(button!.x + button!.width).toBeLessThanOrEqual(
    bounds!.x + bounds!.width + 1,
  );
  await trigger.click();
  const menu = page.getByRole('button', {
    name: 'Download as PDF',
    exact: true,
  });
  await expect(menu).toBeVisible();
  await expect
    .poll(async () => {
      const popup = await menu.locator('..').boundingBox();
      const anchor = await trigger.boundingBox();
      return popup && anchor ? popup.y + popup.height - anchor.y : Infinity;
    })
    .toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
