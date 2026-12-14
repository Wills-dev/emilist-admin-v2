import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
import { jobDetailsFixture } from '../src/features/jobs/test/jobDetailsFixture';
test('customer jobs shares approval confirmation and mandatory removal reason', async ({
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
  let status = 'pending';
  const bodies: unknown[] = [];
  await page.route('**/api/admin/customers/sample-live/jobs?**', (r) =>
    r.fulfill({
      json: {
        data: {
          jobs: [{ _id: 'sample-job', title: 'Sample listing', status }],
          page: 1,
          total: 1,
          totalPages: 1,
        },
      },
    }),
  );
  await page.route('**/api/admin/jobs/sample-job/actions', async (r) => {
    const body = r.request().postDataJSON();
    bodies.push(body);
    status = body.action === 'approve_listing' ? 'listed' : 'draft';
    await r.fulfill({ status: 204 });
  });
  await page.goto('/customers/sample-live/jobs');
  const menu = page.getByLabel('Actions for Sample listing', { exact: true });
  await menu.click();
  await page
    .getByRole('button', { name: 'Approve Listing', exact: true })
    .click();
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  expect(bodies).toHaveLength(0);
  await menu.click();
  await page
    .getByRole('button', { name: 'Approve Listing', exact: true })
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Confirm Approval', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(bodies).toEqual([{ action: 'approve_listing' }]);
  await menu.click();
  await expect(
    page.getByRole('button', { name: 'Approve Listing', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Remove Listing', exact: true })
    .click();
  dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Remove Listing', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText('Enter a reason');
  expect(bodies).toHaveLength(1);
  await dialog
    .getByRole('textbox', { name: 'Reason', exact: true })
    .fill(' Needs correction ');
  await dialog
    .getByRole('button', { name: 'Remove Listing', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(bodies[1]).toEqual({
    action: 'remove_listing',
    reason: 'Needs correction',
  });
  await menu.click();
  await expect(
    page.getByRole('button', { name: 'Approve Listing', exact: true }),
  ).toBeVisible();
});
test('job info respects available actions and blocks replay after uncertain approval', async ({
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
  await page.route('**/api/admin/jobs/sample-job-1/details', (r) => {
    const body = jobDetailsFixture();
    body.data._id = 'sample-job-1';
    body.data.status = 'pending';
    body.data.availableActions = ['approve_listing'];
    return r.fulfill({ json: body });
  });
  let calls = 0;
  await page.route('**/api/admin/jobs/sample-job-1/actions', (r) => {
    calls++;
    return r.fulfill({ status: 503, json: { message: 'unavailable' } });
  });
  await page.goto('/jobs/sample-job-1');
  await expect(
    page.getByRole('button', { name: 'Remove Listing', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Approve Listing', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Confirm Approval', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toContainText(
    'could not be confirmed',
  );
  await expect(
    dialog.getByRole('button', { name: 'Confirm Approval', exact: true }),
  ).toBeDisabled();
  expect(calls).toBe(1);
});

test('all jobs exposes the shared approval and removal actions', async ({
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
  await page.route('**/api/admin/jobs/summary', (r) =>
    r.fulfill({
      json: {
        data: { active: 0, applicants: 0, overdue: 0, paused: 0, completed: 0 },
      },
    }),
  );
  let status = 'pending';
  const bodies: unknown[] = [];
  await page.route('**/api/admin/jobs?**', (r) =>
    r.fulfill({
      json: {
        data: {
          jobs: [{ id: 'sample-all-job', title: 'All jobs listing', status }],
          pagination: { page: 1, total: 1, pages: 1 },
        },
      },
    }),
  );
  await page.route('**/api/admin/jobs/sample-all-job/actions', (r) => {
    bodies.push(r.request().postDataJSON());
    status = 'listed';
    return r.fulfill({ status: 204 });
  });
  await page.goto('/jobs');
  await page
    .getByLabel('Actions for All jobs listing', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Approve Listing', exact: true })
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Confirm Approval', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(bodies).toEqual([{ action: 'approve_listing' }]);
  await page
    .getByLabel('Actions for All jobs listing', { exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Remove Listing', exact: true }),
  ).toBeVisible();
});
