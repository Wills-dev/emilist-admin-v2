import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
for (const fail of [false, true])
  test(`password reset confirms before sending and handles ${fail ? 'uncertain failure' : 'success'}`, async ({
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
    let calls = 0;
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      '**/api/admin/customers/sample-live/password-reset',
      async (r) => {
        calls++;
        expect(r.request().postDataJSON()).toEqual({});
        await gate;
        return r.fulfill({
          status: fail ? 503 : 204,
          ...(fail ? { json: { message: 'unavailable' } } : {}),
        });
      },
    );
    await page.goto('/customers/sample-live');
    const trigger = page.getByRole('button', {
      name: 'Trigger Password Reset',
      exact: true,
    });
    await trigger.click();
    let dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('30 minutes');
    await expect(dialog).toContainText('sample@example.invalid');
    expect(calls).toBe(0);
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    expect(calls).toBe(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    dialog = page.getByRole('dialog');
    await dialog
      .getByRole('button', { name: 'Send Reset Link', exact: true })
      .click();
    await expect(
      dialog.getByRole('button', { name: 'Sending…', exact: true }),
    ).toBeDisabled();
    release();
    if (fail) {
      await expect(dialog.getByRole('alert')).toContainText(
        'could not be confirmed',
      );
      await expect(
        dialog.getByRole('button', { name: 'Send Reset Link', exact: true }),
      ).toBeDisabled();
    } else {
      await expect(dialog).toHaveCount(0);
      await expect(
        page.getByRole('status').filter({ hasText: 'Reset email requested.' }),
      ).toBeVisible();
      await expect(trigger).toBeDisabled();
    }
    expect(calls).toBe(1);
  });
