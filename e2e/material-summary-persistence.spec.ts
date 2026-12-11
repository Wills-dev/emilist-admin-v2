import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const period of ['range=7d', 'startDate=2026-11-01&endDate=2026-11-30']) {
  test(`material summary stays mounted while catalog/orders switch: ${period}`, async ({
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
    await page.route('**/api/admin/materials/products?**', (route) =>
      route.fulfill({
        json: {
          data: {
            products: [],
            pagination: { page: 1, limit: 10, total: 0, pages: 0 },
          },
        },
      }),
    );
    let releaseOrders: () => void = () => {};
    const ordersPending = new Promise<void>((resolve) => {
      releaseOrders = resolve;
    });
    await page.route('**/api/admin/materials/orders?**', async (route) => {
      await ordersPending;
      return route.fulfill({
        json: {
          data: {
            orders: [],
            pagination: { page: 1, limit: 10, total: 0, pages: 0 },
          },
        },
      });
    });
    let releaseSummary: () => void = () => {};
    const summaryPending = new Promise<void>((resolve) => {
      releaseSummary = resolve;
    });
    let summaryCalls = 0;
    await page.route('**/api/admin/materials/summary?**', async (route) => {
      summaryCalls++;
      await summaryPending;
      return route.fulfill({
        json: {
          data: {
            activeListings: 6,
            newOrders: 3,
            deliveriesInProgress: 0,
            returnedOrders: 0,
            cancelledOrders: 2,
          },
        },
      });
    });
    await page.goto(`/materials?${period}&search=catalog-only`);
    await expect(
      page.getByRole('status', { name: 'Loading material summary' }),
    ).toBeVisible();
    releaseSummary();
    const summary = page.getByRole('region', {
      name: 'Material summary',
      exact: true,
    });
    await expect(
      summary.getByRole('region', { name: 'Total Active Listings' }),
    ).toContainText('6');
    const mountedSummary = await summary.elementHandle();
    if (!mountedSummary) throw new Error('Expected mounted summary');
    await expect(
      page.getByRole('link', { name: 'Orders', exact: true }),
    ).toHaveAttribute('href', `/materials/orders?${period}`);
    await page.getByRole('link', { name: 'Orders', exact: true }).click();
    await expect(
      page.getByRole('status', { name: 'Loading material orders' }),
    ).toBeVisible();
    await expect(
      page.getByRole('status', { name: 'Loading material summary' }),
    ).toHaveCount(0);
    await expect(
      summary.getByRole('region', { name: 'Total Active Listings' }),
    ).toContainText('6');
    expect(await mountedSummary.evaluate((node) => node.isConnected)).toBe(
      true,
    );
    expect(summaryCalls).toBe(1);
    releaseOrders();
    await expect(
      page.getByText('No orders match your search or filters.'),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Product Catalog', exact: true }),
    ).toHaveAttribute('href', `/materials?${period}`);
    await page
      .getByRole('link', { name: 'Product Catalog', exact: true })
      .click();
    await expect(page).toHaveURL(`/materials?${period}`);
    await expect(
      summary.getByRole('region', { name: 'Total Active Listings' }),
    ).toContainText('6');
    await expect(
      page.getByRole('status', { name: 'Loading material summary' }),
    ).toHaveCount(0);
    expect(await mountedSummary.evaluate((node) => node.isConnected)).toBe(
      true,
    );
    expect(summaryCalls).toBe(1);
  });
}
