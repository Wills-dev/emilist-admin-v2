import { expect, it } from 'vitest';
import { readCustomerJobs } from './readCustomerJobs';
import { customerJobsFixture } from '../test/customerJobsFixture';
it('maps supplied fields and direct pagination without using recurrence as duration', () => {
  const result = readCustomerJobs(customerJobsFixture());
  expect(result.pagination).toEqual({ page: 1, total: 3, pages: 2 });
  expect(result.rows[0]).toMatchObject({
    id: 'sample-job-1',
    role: 'owner',
    budget: 20000,
    currency: 'NGN',
    duration: undefined,
    status: 'active',
  });
  expect(result.rows[1]).toMatchObject({
    id: 'sample-completed-job',
    duration: '1 day',
    budget: 250,
    currency: 'USD',
    role: 'applicant',
  });
});
it('handles empty, unknown and missing values without invented rows or amounts', () => {
  expect(readCustomerJobs({ data: { jobs: [] } })).toMatchObject({
    mapped: true,
    rows: [],
  });
  expect(readCustomerJobs(null).mapped).toBe(false);
  expect(
    readCustomerJobs({ data: { jobs: [{ _id: 'zero', budget: 0 }] } }).rows[0],
  ).toMatchObject({ budget: 0, currency: undefined });
});
