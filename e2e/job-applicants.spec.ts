import { expect, test } from '@playwright/test';
import { jobApplicantsFixture } from '../src/features/jobs/test/jobApplicantsFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('applicants use their own skeleton, query filters and independent retry', async ({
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
  await page.route('**/api/admin-auth/current-user', (route) =>
    route.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  const extra: string[] = [];
  await page.route('**/api/admin/jobs?**', (route) => {
    extra.push('list');
    return route.fulfill({ json: {} });
  });
  await page.route('**/api/admin/jobs/sample-job/details', (route) => {
    extra.push('details');
    return route.fulfill({ json: {} });
  });
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route(
    '**/api/admin/jobs/sample-job/applicants?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await pending;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: jobApplicantsFixture(),
      });
    },
  );
  await page.goto('/jobs/sample-job/applicants?page=2');
  await expect(
    page.getByRole('status', { name: 'Loading job applicants' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('button', { name: 'View Profile: Sample Expert Services' }),
  ).toBeVisible();
  expect(calls[0]?.searchParams.get('page')).toBe('2');
  expect(calls[0]?.searchParams.get('limit')).toBe('10');
  const callsBeforeSearch = calls.length;
  const search = page.getByRole('textbox', {
    name: 'Search applicants on this page',
  });
  await search.fill('no-match');
  await expect(
    page.getByRole('heading', { name: 'No applicants match your search' }),
  ).toBeVisible();
  await search.fill('Sample Expert');
  await expect(
    page.getByRole('button', { name: 'View Profile: Sample Expert Services' }),
  ).toBeVisible();
  expect(calls.length).toBe(callsBeforeSearch);
  await search.fill('');
  await page
    .getByRole('button', { name: 'View Profile: Sample Expert Services' })
    .click();
  await expect(page).toHaveURL(/applicant=sample-application/);
  await expect(
    page.getByRole('complementary', { name: 'Application details' }),
  ).toContainText('1 applicant');
  await expect(page.getByLabel('5.0 out of 5, 1 review').first()).toBeVisible();
  await page.getByRole('button', { name: 'Toggle status filter' }).click();
  await page
    .getByLabel('Filter by application status')
    .selectOption('accepted');
  await page.getByLabel('Applicants per page').selectOption('20');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('status') === 'accepted' &&
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('limit') === '20',
      ),
    )
    .toBe(true);
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page).not.toHaveURL(/search=/);
  await expect(page.getByLabel('Filter by application status')).toHaveValue(
    'accepted',
  );
  await page.reload();
  await page.getByRole('button', { name: 'Toggle status filter' }).click();
  await expect(page.getByLabel('Filter by application status')).toHaveValue(
    'accepted',
  );
  fail = true;
  await page.getByLabel('Applicants per page').selectOption('50');
  await expect(page.getByText('Unable to load job applicants.')).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Retry applicants' }).click();
  await expect(page.getByText('Unable to load job applicants.')).toHaveCount(0);
  expect(extra).toEqual([]);
});
