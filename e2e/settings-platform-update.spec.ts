import { test, expect } from '@playwright/test';
import { AUTHENTICATED_ADMIN_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const failure of [false, true])
  test(`platform edits validate, cancel and handle ${failure ? 'uncertain failure' : 'success'}`, async ({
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
      r.fulfill({
        json: {
          message: 'success',
          data: {
            admin: { ...AUTHENTICATED_ADMIN_FIXTURE, role: 'superAdmin' },
          },
        },
      }),
    );
    let platform = {
      platformCommissionPercent: 5,
      withdrawalCurrency: 'NGN',
      minimumWithdrawalAmount: 2000,
      maximumWithdrawalAmount: 5000000,
      minimumDepositAmount: 1000,
      vat: 7.5,
      costPerClick: 1,
      costPerDay: 5,
      certificateVerificationPrice: 10,
      userVerificationPrice: 20,
      businessVerificationPrice: 30,
    };
    const bodies: unknown[] = [];
    await page.route('**/api/admin/settings', (r) =>
      r.fulfill({ json: { data: { platform } } }),
    );
    await page.route('**/api/admin/settings/platform', (r) => {
      expect(r.request().method()).toBe('PATCH');
      const body = r.request().postDataJSON();
      bodies.push(body);
      platform = { ...platform, ...body };
      return r.fulfill({
        status: failure ? 503 : 204,
        ...(failure ? { json: { message: 'unavailable' } } : {}),
      });
    });
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page
      .getByRole('textbox', { name: 'Maximum withdrawal', exact: true })
      .fill('1,000');
    await page
      .getByRole('button', { name: 'Save Changes', exact: true })
      .click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'Maximum withdrawal must' }),
    ).toBeVisible();
    expect(bodies).toHaveLength(0);
    await page
      .getByRole('button', { name: 'Cancel edits', exact: true })
      .click();
    await expect(
      page.getByRole('textbox', { name: 'Maximum withdrawal', exact: true }),
    ).toHaveValue('5,000,000');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page
      .getByRole('textbox', { name: 'Maximum withdrawal', exact: true })
      .fill('6,000,000');
    await page
      .getByRole('textbox', { name: 'Support email', exact: true })
      .fill('support@example.invalid');
    await page
      .getByRole('button', { name: 'Save Changes', exact: true })
      .click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toEqual({
      maximumWithdrawalAmount: 6000000,
      email: 'support@example.invalid',
    });
    if (failure) {
      await expect(
        page.getByRole('alert').filter({ hasText: 'could not be confirmed' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Save Changes', exact: true }),
      ).toBeDisabled();
    } else {
      await expect(
        page.getByRole('button', { name: 'Edit', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('textbox', { name: 'Maximum withdrawal', exact: true }),
      ).toHaveValue('6,000,000');
      await expect(
        page.getByRole('textbox', { name: 'Support email', exact: true }),
      ).toHaveValue('support@example.invalid');
    }
  });
test('regular admin receives a permission error when clicking platform edit', async ({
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
    r.fulfill({
      json: {
        message: 'success',
        data: { admin: AUTHENTICATED_ADMIN_FIXTURE },
      },
    }),
  );
  await page.route('**/api/admin/settings', (r) =>
    r.fulfill({ json: { data: { platform: { vat: 7.5 } } } }),
  );
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(
    page.getByText('Only super admins can edit platform settings.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Save Changes', exact: true }),
  ).toHaveCount(0);
});
