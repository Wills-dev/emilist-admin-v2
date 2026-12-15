import { test, expect } from '@playwright/test';
import {
  ADMIN_MFA_RESPONSE_FIXTURE,
  AUTHENTICATED_ADMIN_FIXTURE,
} from '../src/features/auth/test/adminLoginResponseFixture';
for (const failure of [false, true])
  test(`super admin updates prices and availability with ${failure ? 'uncertain failure' : 'success'}`, async ({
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
    let price = 24000;
    let active = true;
    const bodies: unknown[] = [];
    await page.route('**/api/admin/settings', (r) =>
      r.fulfill({
        json: {
          data: {
            subscriptions: [
              {
                _id: 'basic',
                name: 'Basic',
                price: 0,
                duration: 0,
                isActive: true,
              },
              {
                _id: 'silver',
                name: 'Silver',
                price,
                duration: 30,
                isActive: active,
              },
            ],
          },
        },
      }),
    );
    await page.route('**/api/admin/settings/subscriptions', (r) => {
      expect(r.request().method()).toBe('PATCH');
      const body = r.request().postDataJSON();
      bodies.push(body);
      price = 26000;
      active = false;
      return r.fulfill({
        status: failure ? 503 : 204,
        ...(failure ? { json: { message: 'unavailable' } } : {}),
      });
    });
    await page.goto('/settings');
    await page
      .getByRole('button', { name: 'Edit Prices', exact: true })
      .click();
    let dialog = page.getByRole('dialog');
    await expect(
      dialog.getByRole('textbox', { name: 'Silver Plan', exact: true }),
    ).toHaveValue('24,000');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    expect(bodies).toHaveLength(0);
    await page
      .getByRole('button', { name: 'Edit Prices', exact: true })
      .click();
    dialog = page.getByRole('dialog');
    await dialog
      .getByRole('textbox', { name: 'Silver Plan', exact: true })
      .fill('-1');
    await dialog
      .getByRole('button', { name: 'Save Changes', exact: true })
      .click();
    await expect(dialog.getByRole('alert')).toContainText('valid nonnegative');
    expect(bodies).toHaveLength(0);
    await dialog
      .getByRole('textbox', { name: 'Silver Plan', exact: true })
      .fill('26,000');
    await dialog
      .getByRole('checkbox', { name: 'Silver available', exact: true })
      .uncheck();
    await dialog
      .getByRole('button', { name: 'Save Changes', exact: true })
      .click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies).toEqual([
      {
        plans: [
          { name: 'Basic', price: 0, isActive: true },
          { name: 'Silver', price: 26000, isActive: false },
        ],
      },
    ]);
    if (failure) {
      await expect(dialog.getByRole('alert')).toContainText(
        'could not be confirmed',
      );
      await expect(
        dialog.getByRole('button', { name: 'Save Changes', exact: true }),
      ).toBeDisabled();
    } else {
      await expect(dialog).toHaveCount(0);
      const plans = page.getByRole('region', {
        name: 'Subscription plans',
        exact: true,
      });
      await expect(plans).toContainText('26,000');
      await expect(plans).toContainText('Unavailable');
    }
  });
test('non-super-admin click shows an error without opening the editor or sending a request', async ({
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
  await page.route('**/api/admin/settings', (r) =>
    r.fulfill({
      json: {
        data: {
          subscriptions: [
            {
              _id: 'basic',
              name: 'Basic',
              price: 0,
              duration: 0,
              isActive: true,
            },
          ],
        },
      },
    }),
  );
  let calls = 0;
  await page.route('**/api/admin/settings/subscriptions', (route) => {
    calls++;
    return route.fulfill({
      status: 403,
      json: { message: 'Super admin access is required.' },
    });
  });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Edit Prices', exact: true }).click();
  await expect(
    page.getByText('Only super admins can edit subscription plans.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(calls).toBe(0);
});
