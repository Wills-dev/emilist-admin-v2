import { test, expect } from '@playwright/test';
import { AUTHENTICATED_ADMIN_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const failure of [false, true])
  test(`super admin invitation validates and handles ${failure ? 'uncertain failure' : 'success'}`, async ({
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
    await page.route('**/api/admin/settings', (r) =>
      r.fulfill({ json: { data: { roles: [] } } }),
    );
    const bodies: unknown[] = [];
    await page.route('**/api/admin/create-admin', (r) => {
      bodies.push(r.request().postDataJSON());
      return r.fulfill({
        status: failure ? 503 : 204,
        ...(failure ? { json: { message: 'unavailable' } } : {}),
      });
    });
    await page.goto('/settings/permissions');
    await page
      .getByRole('button', { name: '+ Invite new admin', exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog
      .getByRole('button', { name: 'Invite Admin', exact: true })
      .click();
    await expect(dialog.getByRole('alert')).not.toHaveCount(0);
    expect(bodies).toHaveLength(0);
    for (const [label, value] of [
      ['Email address', 'invite@example.invalid'],
      ['First name', 'Sample'],
      ['Last name', 'Admin'],
      ['Mobile', '+2348012345678'],
      ['Job title', 'Growth Manager'],
    ])
      await dialog
        .getByRole('textbox', { name: label!, exact: true })
        .fill(value!);
    await dialog
      .getByRole('button', { name: 'Invite Admin', exact: true })
      .click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toEqual({
      firstName: 'Sample',
      lastName: 'Admin',
      email: 'invite@example.invalid',
      mobile: '+2348012345678',
      department: 'Operations',
      jobTitle: 'Growth Manager',
      role: 'admin',
    });
    if (failure) {
      await expect(dialog.getByRole('alert')).toContainText(
        'could not be confirmed',
      );
      await expect(
        dialog.getByRole('button', { name: 'Invite Admin', exact: true }),
      ).toBeDisabled();
    } else {
      await expect(dialog).toHaveCount(0);
      await expect(
        page.getByText('Administrator invitation sent.', { exact: true }),
      ).toBeVisible();
    }
  });
test('non-super-admin invite click shows a permission error', async ({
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
    r.fulfill({ json: { data: { roles: [] } } }),
  );
  await page.goto('/settings/permissions');
  await page
    .getByRole('button', { name: '+ Invite new admin', exact: true })
    .click();
  await expect(
    page.getByText('Only super admins can invite administrators.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
