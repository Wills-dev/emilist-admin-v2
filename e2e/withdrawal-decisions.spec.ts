import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { withdrawalsFixture } from '../src/features/payments/test/withdrawalsFixture';
test('withdrawal decision uses id, validates reason and refreshes without live transfers', async ({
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
  let approved = false;
  let calls = 0;
  await page.route('**/api/admin/payments/withdrawals?**', (route) =>
    route.fulfill({
      json: withdrawalsFixture(approved ? 'completed' : 'pending'),
    }),
  );
  await page.route('**/api/admin/payments/sample-withdrawal/details', (route) =>
    route.fulfill({
      json: { data: withdrawalsFixture().data.transactions[0] },
    }),
  );
  await page.route(
    '**/api/admin/payments/withdrawals/sample-withdrawal/approve',
    (route) => {
      calls++;
      expect(route.request().postDataJSON()).toEqual({
        reason: 'Verified payout',
      });
      approved = true;
      return route.fulfill({ status: 204 });
    },
  );
  await page.goto('/payments?tab=withdrawals');
  const actions = page.getByLabel('Actions for withdrawal WD-SAMPLE', {
    exact: true,
  });
  await actions.scrollIntoViewIfNeeded();
  await actions.click();
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Pending', { exact: true })).toBeVisible();
  await dialog
    .getByRole('button', { name: 'Approve Withdrawal', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText('Enter a reason');
  await dialog
    .getByRole('textbox', { name: 'Reason' })
    .fill(' Verified payout ');
  await dialog
    .getByRole('button', { name: 'Approve Withdrawal', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(calls).toBe(1);
  await expect(page.getByText('completed', { exact: true })).toBeAttached();
});
