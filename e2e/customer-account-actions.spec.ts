import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer info suspends without expiry and reactivates with a reason', async ({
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
  await page.route('**/api/admin-auth/current-user', (r) =>
    r.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  let suspended = false;
  const bodies: unknown[] = [];
  await page.route('**/api/admin/customers/sample-live/details', (r) => {
    const body = customerDetailFixture();
    body.data.status = suspended ? 'Suspended' : 'Active';
    return r.fulfill({ json: body });
  });
  await page.route('**/api/admin/customers/sample-live/suspensions', (r) => {
    bodies.push(r.request().postDataJSON());
    suspended = true;
    return r.fulfill({ status: 204 });
  });
  await page.route('**/api/admin/customers/sample-live/reactivate', (r) => {
    bodies.push(r.request().postDataJSON());
    suspended = false;
    return r.fulfill({ status: 204 });
  });
  await page.goto('/customers/sample-live');
  await page
    .getByRole('button', { name: 'Suspend Account', exact: true })
    .click();
  let dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Suspend Account', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).not.toHaveCount(0);
  expect(bodies).toHaveLength(0);
  const reason = dialog.getByRole('combobox', { name: 'Reason', exact: true });
  await expect(
    reason.getByRole('option', { name: 'Suspicious Activity', exact: true }),
  ).toBeAttached();
  await expect(
    reason.getByRole('option', { name: 'Other', exact: true }),
  ).toBeAttached();
  await reason.focus();
  await expect(reason).toHaveClass(/focus:border-emerald-600/);
  await reason.selectOption('Suspicious Activity');
  await dialog
    .getByRole('textbox', { name: 'Supporting context', exact: true })
    .fill(' Supporting context ');
  await expect(
    dialog.getByRole('textbox', {
      name: 'Expiry date (optional)',
      exact: true,
    }),
  ).toHaveValue('');
  await dialog
    .getByRole('button', { name: 'Suspend Account', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(bodies[0]).toEqual({
    type: 'temporary',
    reason: 'Suspicious Activity',
    context: 'Supporting context',
  });
  await page
    .getByRole('button', { name: 'Reactivate Account', exact: true })
    .click();
  dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Reactivate Account', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText('Enter a reason');
  await dialog
    .getByRole('textbox', { name: 'Reason', exact: true })
    .fill(' Review completed ');
  await dialog
    .getByRole('button', { name: 'Reactivate Account', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(bodies[1]).toEqual({ reason: 'Review completed' });
  await expect(
    page.getByRole('button', { name: 'Suspend Account', exact: true }),
  ).toBeVisible();
});
test('temporary expiry uses the shared date picker and uncertain results block replay', async ({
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
  await page.route('**/api/admin-auth/current-user', (r) =>
    r.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  await page.route('**/api/admin/customers/sample-live/details', (r) =>
    r.fulfill({ json: customerDetailFixture() }),
  );
  const bodies: unknown[] = [];
  await page.route('**/api/admin/customers/sample-live/suspensions', (r) => {
    bodies.push(r.request().postDataJSON());
    return r.fulfill({ status: 503, json: { message: 'unavailable' } });
  });
  await page.goto('/customers/sample-live');
  await page
    .getByRole('button', { name: 'Suspend Account', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('combobox', { name: 'Reason', exact: true })
    .selectOption('Policy Violation');
  await dialog
    .getByRole('textbox', { name: 'Supporting context', exact: true })
    .fill('Context');
  await dialog
    .getByRole('textbox', { name: 'Expiry date (optional)', exact: true })
    .fill('2027-01-01');
  await dialog
    .getByRole('button', { name: 'Suspend Account', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText(
    'could not be confirmed',
  );
  await expect(
    dialog.getByRole('button', { name: 'Suspend Account', exact: true }),
  ).toBeDisabled();
  expect(bodies).toEqual([
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: 'Context',
      expiresAt: '2027-01-01T00:00:00.000Z',
    },
  ]);
});
