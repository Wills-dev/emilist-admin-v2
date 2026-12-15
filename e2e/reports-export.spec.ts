import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
for (const format of ['pdf', 'csv', 'md'])
  test(`exports job success as ${format}`, async ({ page, context }) => {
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
    await page.route('**/api/admin/reports', (r) =>
      r.fulfill({ json: { data: {} } }),
    );
    const bodies: unknown[] = [];
    await page.route('**/api/admin/reports/export', (r) => {
      bodies.push(r.request().postDataJSON());
      return r.fulfill({
        contentType:
          format === 'pdf'
            ? 'application/pdf'
            : format === 'csv'
              ? 'text/csv'
              : 'text/markdown',
        body:
          format === 'pdf'
            ? '%PDF-1.7\n%%EOF'
            : format === 'csv'
              ? 'status,total\ncompleted,2'
              : '# Job success',
      });
    });
    await page.goto('/reports');
    await page
      .getByRole('button', { name: 'Export reports', exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog
      .getByRole('textbox', { name: 'Export start date', exact: true })
      .fill('2026-10-01');
    await dialog
      .getByRole('textbox', { name: 'Export end date', exact: true })
      .fill('2026-10-31');
    await dialog
      .getByRole('radio', {
        name: format === 'md' ? '.MD' : format.toUpperCase(),
        exact: true,
      })
      .check();
    const download = page.waitForEvent('download');
    await dialog
      .getByRole('button', { name: 'Download Report', exact: true })
      .click();
    expect((await download).suggestedFilename()).toBe(
      `job_success-2026-10-01-2026-10-31.${format}`,
    );
    expect(bodies).toEqual([
      {
        report: 'job_success',
        startDate: '2026-10-01',
        endDate: '2026-10-31',
        format,
      },
    ]);
    await expect(dialog).toHaveCount(0);
  });

test('exports all confirmed report choices with their backend keys', async ({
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
  await page.route('**/api/admin/reports', (r) =>
    r.fulfill({ json: { data: {} } }),
  );
  const bodies: unknown[] = [];
  await page.route('**/api/admin/reports/export', (r) => {
    bodies.push(r.request().postDataJSON());
    return r.fulfill({
      contentType: 'text/csv',
      body: 'report,value\nexample,1',
    });
  });
  await page.goto('/reports');
  for (const [option, key] of [
    ['churn', 'platform_churn'],
    ['acquisition', 'user_acquisition'],
    ['active-users', 'daily_active_users'],
    ['materials', 'material_sales'],
    ['subscriptions', 'subscription_performance'],
  ]) {
    await page
      .getByRole('button', { name: 'Export reports', exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog
      .getByRole('combobox', { name: 'Select Report', exact: true })
      .selectOption(option!);
    await dialog
      .getByRole('textbox', { name: 'Export start date', exact: true })
      .fill('2026-10-01');
    await dialog
      .getByRole('textbox', { name: 'Export end date', exact: true })
      .fill('2026-10-31');
    await dialog.getByRole('radio', { name: 'CSV', exact: true }).check();
    const download = page.waitForEvent('download');
    await dialog
      .getByRole('button', { name: 'Download Report', exact: true })
      .click();
    expect((await download).suggestedFilename()).toBe(
      `${key}-2026-10-01-2026-10-31.csv`,
    );
    expect(bodies.at(-1)).toMatchObject({ report: key, format: 'csv' });
    await expect(dialog).toHaveCount(0);
  }
});
