import { expect, test, type Page, type BrowserContext } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { materialOrdersFixture } from '../src/features/materials/test/materialOrdersFixture';
async function setup(page: Page, context: BrowserContext) {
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
  let details = 0;
  let lists = 0;
  await page.route('**/api/admin/materials/orders?**', (route) => {
    lists++;
    return route.fulfill({ json: materialOrdersFixture() });
  });
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/details?**',
    (route) => {
      details++;
      return route.fulfill({
        json: { message: 'success', data: { unknownDetails: true } },
      });
    },
  );
  await page.goto('/materials/orders');
  await page
    .getByRole('link', { name: 'View order sample-order-1', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Sample Material 1', exact: true }),
  ).toBeVisible();
  return { details: () => details, lists: () => lists };
}
test('return modal validates, prevents duplicate submissions, and refreshes after acknowledged success', async ({
  page,
  context,
}, testInfo) => {
  const reads = await setup(page, context);
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const bodies: unknown[] = [];
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/returns',
    async (route) => {
      bodies.push(route.request().postDataJSON());
      await pending;
      return route.fulfill({ status: 204 });
    },
  );
  const trigger = page.getByRole('button', {
    name: 'Initiate Return',
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole('dialog', {
    name: 'Initiate Order Return',
    exact: true,
  });
  await dialog
    .getByRole('textbox', { name: 'Reason for return' })
    .fill('Discard this draft');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  expect(bodies).toEqual([]);
  await expect(trigger).toBeFocused();
  await trigger.click();
  const reason = dialog.getByRole('textbox', { name: 'Reason for return' });
  await expect(reason).toHaveValue('');
  await expect(
    dialog.getByRole('button', { name: 'Submit', exact: true }),
  ).toBeDisabled();
  await reason.fill('  ');
  await expect(dialog.getByRole('alert')).toContainText('Enter a reason');
  await reason.fill('  Delivered goods did not match this order.  ');
  await expect(dialog).toContainText('Sample Material 1');
  await expect(dialog).toContainText('15,000');
  await dialog.screenshot({
    path: `/tmp/emilist-order-return-${testInfo.project.name}.png`,
  });
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(
    dialog.getByRole('button', { name: 'Submitting…', exact: true }),
  ).toBeDisabled();
  await expect(
    dialog.getByRole('button', { name: 'Cancel', exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toEqual({
    reason: 'Delivered goods did not match this order.',
  });
  const before = reads.details();
  release();
  await expect(dialog).toHaveCount(0);
  const completed = page.getByRole('button', {
    name: 'Return Submitted',
    exact: true,
  });
  await expect(completed).toBeDisabled();
  await expect(completed).toBeFocused();
  await expect(
    page.getByText('Return request submitted.', { exact: true }),
  ).toBeVisible();
  await expect.poll(reads.details).toBeGreaterThan(before);
  expect(bodies).toHaveLength(1);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect.poll(reads.lists).toBeGreaterThan(1);
});
test('permission failures keep the reason for correction and do not retry automatically', async ({
  page,
  context,
}) => {
  await setup(page, context);
  let calls = 0;
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/returns',
    (route) => {
      calls++;
      return route.fulfill({ status: 403, json: { message: 'Forbidden' } });
    },
  );
  await page
    .getByRole('button', { name: 'Initiate Return', exact: true })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Initiate Order Return',
    exact: true,
  });
  await dialog
    .getByRole('textbox', { name: 'Reason for return' })
    .fill('Sample return reason');
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText(
    'You do not have permission',
  );
  await expect(
    dialog.getByRole('textbox', { name: 'Reason for return' }),
  ).toHaveValue('Sample return reason');
  await expect(
    dialog.getByRole('button', { name: 'Submit', exact: true }),
  ).toBeEnabled();
  expect(calls).toBe(1);
});
test('an uncertain server result blocks another submission until refresh', async ({
  page,
  context,
}) => {
  await setup(page, context);
  let calls = 0;
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/returns',
    (route) => {
      calls++;
      return route.fulfill({ status: 503, json: { message: 'Unavailable' } });
    },
  );
  await page
    .getByRole('button', { name: 'Initiate Return', exact: true })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Initiate Order Return',
    exact: true,
  });
  await dialog
    .getByRole('textbox', { name: 'Reason for return' })
    .fill('Sample return reason');
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText(
    'Refresh this order before trying again',
  );
  await expect(
    dialog.getByRole('button', { name: 'Submit', exact: true }),
  ).toBeDisabled();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page
    .getByRole('button', { name: 'Initiate Return', exact: true })
    .click();
  await dialog
    .getByRole('textbox', { name: 'Reason for return' })
    .fill('Another reason');
  await expect(
    dialog.getByRole('button', { name: 'Submit', exact: true }),
  ).toBeDisabled();
  expect(calls).toBe(1);
});
