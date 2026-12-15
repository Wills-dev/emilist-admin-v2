import { test, expect } from '@playwright/test';
import { AUTHENTICATED_ADMIN_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const failure of [false, true])
  test(`spotlight requires confirmation and handles ${failure ? 'uncertain failure' : 'success'}`, async ({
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
    let published = false;
    const bodies: unknown[] = [];
    await page.route('**/api/admin/settings?**', (r) =>
      r.fulfill({
        json: {
          data: {
            spotlight: {
              expertUserId: null,
              merchantUserId: null,
              candidates: [
                {
                  _id: 'merchant-user',
                  firstName: 'Sample',
                  lastName: 'Merchant',
                  merchant: { listings: 1, unitsSold: 0 },
                },
              ],
            },
          },
        },
      }),
    );
    await page.route('**/api/admin/settings', (r) =>
      r.fulfill({
        json: {
          data: {
            spotlight: {
              expertUserId: published ? 'expert-user' : null,
              merchantUserId: published ? 'merchant-user' : null,
              candidates: [
                {
                  _id: 'expert-user',
                  firstName: 'Sample',
                  lastName: 'Expert',
                  expert: {
                    businessName: 'Sample Services',
                    averageRating: 0,
                    reviewCount: 0,
                  },
                },
                {
                  _id: 'merchant-user',
                  firstName: 'Sample',
                  lastName: 'Merchant',
                  merchant: { listings: 1, unitsSold: 0 },
                },
              ],
            },
          },
        },
      }),
    );
    await page.route('**/api/admin/settings/spotlight', (r) => {
      expect(r.request().method()).toBe('PUT');
      bodies.push(r.request().postDataJSON());
      published = true;
      return r.fulfill({
        status: failure ? 503 : 204,
        ...(failure ? { json: { message: 'unavailable' } } : {}),
      });
    });
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(
      page.getByText('Select one expert and one merchant before publishing.', {
        exact: true,
      }),
    ).toBeVisible();
    expect(bodies).toHaveLength(0);
    await page
      .getByRole('radio', { name: 'Select expert Sample Expert', exact: true })
      .check();
    const search = page.getByRole('textbox', {
      name: 'Search spotlight candidates',
      exact: true,
    });
    await search.fill('merchant');
    await search.press('Enter');
    await page
      .getByRole('radio', {
        name: 'Select merchant Sample Merchant',
        exact: true,
      })
      .check();
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    let dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Sample Expert');
    await expect(dialog).toContainText('Sample Merchant');
    expect(bodies).toHaveLength(0);
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    expect(bodies).toHaveLength(0);
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    dialog = page.getByRole('dialog');
    await dialog
      .getByRole('button', { name: 'Confirm Publish', exact: true })
      .click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toEqual({
      expertUserId: 'expert-user',
      merchantUserId: 'merchant-user',
    });
    if (failure) {
      await expect(dialog.getByRole('alert')).toContainText(
        'could not be confirmed',
      );
      await expect(
        dialog.getByRole('button', { name: 'Confirm Publish', exact: true }),
      ).toBeDisabled();
    } else await expect(dialog).toHaveCount(0);
  });
test('regular admin clicking Publish gets a permission error with no request', async ({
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
    r.fulfill({ json: { data: { spotlight: { candidates: [] } } } }),
  );
  let calls = 0;
  await page.route('**/api/admin/settings/spotlight', (r) => {
    calls++;
    return r.fulfill({ status: 403 });
  });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(
    page.getByText('Only super admins can publish spotlight customers.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(calls).toBe(0);
});
