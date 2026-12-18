import { expect, test } from '@playwright/test';
const flowId = 'a02b8e69-20f1-4c37-8492-ac0c8c05cfc2';
test('requests a reset link and always shows generic delivery status', async ({
  page,
}) => {
  const calls: unknown[] = [];
  await page.route('**/api/admin-auth/password-reset/request', (route) => {
    calls.push(route.request().postDataJSON());
    return route.fulfill({ json: { message: 'generic success' } });
  });
  await page.goto('/forgot-password');
  await page.getByLabel('Enter Work Email').fill('synthetic@example.invalid');
  await page.getByRole('button', { name: 'Send Reset Link' }).click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'If an eligible account exists' }),
  ).toBeVisible();
  expect(calls).toEqual([{ email: 'synthetic@example.invalid' }]);
});
test('validates, verifies authenticator, enforces password policy and completes without a browser authorization token', async ({
  page,
}) => {
  const calls: { action: string; body: unknown }[] = [];
  let rejectCode = true;
  let rejectPassword = true;
  await page.route('**/api/admin-auth/password-reset/*', (route) => {
    const action = new URL(route.request().url()).pathname.split('/').at(-1)!;
    calls.push({ action, body: route.request().postDataJSON() });
    if (action === 'verify-authenticator' && rejectCode) {
      rejectCode = false;
      return route.fulfill({ status: 422, json: {} });
    }
    if (action === 'complete' && rejectPassword) {
      rejectPassword = false;
      return route.fulfill({ status: 400, json: {} });
    }
    return route.fulfill({
      json: {
        phase:
          action === 'validate'
            ? 'verify'
            : action === 'complete'
              ? 'complete'
              : 'password',
        flowId,
      },
    });
  });
  await page.goto('/reset-password?token=synthetic-reset');
  await page.getByLabel('Verification digit 1').fill('123456');
  await page.getByRole('button', { name: 'Verify Code' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'current code' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Verify Code' }).click();
  await page.getByLabel('Create Password', { exact: true }).fill('weak');
  await page.getByLabel('Confirm Password', { exact: true }).fill('weak');
  await page.getByRole('button', { name: 'Update Password' }).click();
  expect(calls.filter((value) => value.action === 'complete')).toHaveLength(0);
  await page
    .getByLabel('Create Password', { exact: true })
    .fill('NewPassword123!');
  await page
    .getByLabel('Confirm Password', { exact: true })
    .fill('NewPassword123!');
  await page.getByRole('button', { name: 'Update Password' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'last five passwords' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Update Password' }).click();
  await expect(
    page.getByRole('heading', { name: 'Password Updated' }),
  ).toBeVisible();
  expect(calls[0]).toEqual({
    action: 'validate',
    body: { token: 'synthetic-reset' },
  });
  expect(
    calls.find((value) => value.action === 'verify-authenticator')?.body,
  ).toEqual({ code: '123456', flowId });
  expect(calls.find((value) => value.action === 'complete')?.body).toEqual({
    password: 'NewPassword123!',
    confirmPassword: 'NewPassword123!',
    flowId,
  });
  await expect(page).toHaveURL('/reset-password');
});
test('expired reset links show recovery without enabling password changes', async ({
  page,
}) => {
  await page.route('**/api/admin-auth/password-reset/validate', (route) =>
    route.fulfill({ status: 410, json: {} }),
  );
  await page.goto('/reset-password/expired');
  await expect(
    page.getByRole('alert').filter({ hasText: 'invalid or expired' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Request a new link' }),
  ).toHaveAttribute('href', '/forgot-password');
  await expect(
    page.getByRole('button', { name: 'Update Password' }),
  ).toHaveCount(0);
});
