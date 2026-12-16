import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const failure of [false, true])
  test(`change password sends confirmed fields and handles ${failure ? 'uncertain failure' : 'success'}`, async ({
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
    const bodies: unknown[] = [];
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/api/admin-auth/change-password', async (r) => {
      expect(r.request().method()).toBe('PATCH');
      bodies.push(r.request().postDataJSON());
      await gate;
      return r.fulfill({
        status: failure ? 503 : 204,
        ...(failure ? { json: { message: 'unavailable' } } : {}),
      });
    });
    await page.goto('/profile/change-password');
    const current = page.getByLabel('Current password', { exact: true }),
      next = page.getByLabel('New password', { exact: true }),
      confirm = page.getByLabel('Confirm new password', { exact: true });
    await current.fill('OldPassword123!');
    await next.fill('NewPassword123!');
    await confirm.fill('Different123!');
    await expect(
      page.getByRole('button', { name: 'Update Password', exact: true }),
    ).toBeDisabled();
    expect(bodies).toHaveLength(0);
    await confirm.fill('NewPassword123!');
    await page
      .getByRole('button', { name: 'Update Password', exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: 'Updating…', exact: true }),
    ).toBeDisabled();
    release();
    if (failure)
      await expect(
        page.getByRole('alert').filter({ hasText: 'could not be confirmed' }),
      ).toContainText('could not be confirmed');
    else
      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Your password has been updated.' }),
      ).toBeVisible();
    expect(bodies).toEqual([
      {
        currentPassword: 'OldPassword123!',
        newPassword: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      },
    ]);
    await expect(current).toHaveValue('');
    await expect(next).toHaveValue('');
    await expect(confirm).toHaveValue('');
    await expect(
      page.getByRole('button', { name: 'Update Password', exact: true }),
    ).toBeDisabled();
  });
