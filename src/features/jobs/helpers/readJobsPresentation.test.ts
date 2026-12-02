import { expect, it } from 'vitest';
import { readJobsPresentation } from './readJobsPresentation';
it('maps supplied job fields, null values, zero applicants, and server pagination', () => {
  const result = readJobsPresentation({
    message: 'success',
    data: {
      jobs: [
        {
          id: 'sample-job',
          title: 'Sample installation',
          createdAt: '2026-11-26T09:11:17.608Z',
          postedBy: { firstName: 'Sample', lastName: 'Poster' },
          duration: null,
          budget: 20000,
          currency: 'NGN',
          applicants: 0,
          expert: null,
          status: 'pending',
          isListed: true,
        },
        {
          id: 'assigned-job',
          title: 'Assigned sample',
          duration: '1 days',
          expert: { _id: 'sample-expert', businessName: 'Sample Services' },
          applicants: 1,
          status: 'active',
        },
      ],
      pagination: { page: 1, limit: 10, total: 12, pages: 2 },
    },
  });
  expect(result.pagination).toEqual({
    currentPage: 1,
    totalRecords: 12,
    totalPages: 2,
  });
  expect(result.rows[0]).toMatchObject({
    id: 'sample-job',
    title: 'Sample installation',
    postedBy: 'Sample Poster',
    budget: 20000,
    currency: 'NGN',
    applicants: 0,
    status: 'pending',
    duration: undefined,
    expert: undefined,
  });
  expect(result.rows[1]).toMatchObject({
    duration: '1 days',
    expert: 'Sample Services',
    applicants: 1,
  });
});
it('leaves unknown response shapes unmapped', () => {
  expect(readJobsPresentation({ items: [] }).mapped).toBe(false);
});
