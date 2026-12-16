import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('admin profile requests activity filters with matching skeleton and reload recovery', async ({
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
  let fail = false;
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  await page.route('**/api/admin/profile?**', async (r) => {
    calls.push(new URL(r.request().url()));
    await gate;
    return r.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/profile?page=2');
  await expect(
    page.getByRole('status', { name: 'Loading profile', exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('region', { name: 'Profile information', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Admin activity log', exact: true }),
  ).toBeVisible();
  expect(calls[0]?.searchParams.has('hours')).toBe(false);
  await page
    .getByRole('combobox', { name: 'Activity period', exact: true })
    .selectOption('48');
  await page
    .getByRole('combobox', { name: 'Events per page', exact: true })
    .selectOption('20');
  await page
    .getByRole('button', { name: 'Apply activity filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('hours') === '48' &&
          url.searchParams.get('limit') === '20' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await expect(
    page.getByText(
      'Synthetic demo persona · not an authenticated administrator',
      { exact: true },
    ),
  ).toHaveCount(0);
  await expect(page.getByText('15 sample events', { exact: true })).toHaveCount(
    0,
  );
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toContainText('Unable to load admin profile.');
  await expect(
    page.getByRole('region', { name: 'Profile information', exact: true }),
  ).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('region', { name: 'Profile information', exact: true }),
  ).toBeVisible();
});

test('populates admin identity, IP, activity target and pagination from the response', async ({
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
  const calls: URL[] = [];
  await page.route('**/api/admin/profile?**', (r) => {
    const url = new URL(r.request().url());
    calls.push(url);
    return r.fulfill({
      json: {
        message: 'success',
        data: {
          admin: {
            id: 'sample-admin',
            fullName: 'Sample Admin',
            email: 'profile@example.invalid',
            mobile: '+2348012345678',
            profileImage: null,
            department: 'Operations',
            jobTitle: 'Growth Manager',
            role: 'admin',
            permissions: [],
            status: 'Active',
            onlineStatus: 'offline',
            lastLoginAt: '2026-12-11T01:33:00.429Z',
            lastLoginIp: '198.51.100.1',
          },
          activity: [
            {
              _id: 'event',
              action: 'customer.password_reset_triggered',
              targetType: 'customer',
              targetUserId: 'sample-customer',
              createdAt: '2026-12-14T14:14:22.668Z',
            },
          ],
          pagination: {
            page: Number(url.searchParams.get('page') ?? 1),
            limit: 10,
            total: 11,
            totalPages: 2,
          },
        },
      },
    });
  });
  await page.goto('/profile');
  const profile = page.getByRole('region', {
    name: 'Profile information',
    exact: true,
  });
  await expect(profile).toContainText('Sample Admin');
  await expect(profile).toContainText('Growth Manager');
  await expect(profile).toContainText('profile@example.invalid');
  await expect(profile).toContainText('Last Login IP');
  await expect(profile).toContainText('198.51.100.1');
  await expect(profile).toContainText('offline');
  await expect(
    profile.getByRole('img', {
      name: 'Profile portrait not supplied',
      exact: true,
    }),
  ).toBeVisible();
  const log = page.getByRole('region', {
    name: 'Admin activity log',
    exact: true,
  });
  await expect(log).toContainText('Customer password reset triggered');
  await expect(log).toContainText('14/12/2026, 14:14:22 UTC');
  await expect(
    log.getByRole('link', { name: 'Customer sample-customer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-customer');
  await expect(log).not.toContainText('Success');
  await log.getByRole('button', { name: 'Next', exact: true }).click();
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('page') === '2'))
    .toBe(true);
});
