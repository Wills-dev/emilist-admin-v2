export function customerJobsFixture(page = 1) {
  return {
    message: 'success',
    data: {
      jobs: [
        {
          _id: `sample-job-${page}`,
          title: 'Sample installation',
          createdAt: '2026-11-26T09:11:17.608Z',
          role: 'owner',
          status: 'active',
          budget: 20000,
          recurringBudget: { amount: 20000, currency: 'NGN', period: 'weekly' },
        },
        {
          _id: 'sample-completed-job',
          title: 'Sample cleaning',
          createdAt: '2026-11-26T08:40:03.734Z',
          role: 'applicant',
          status: 'completed',
          duration: { number: 1, period: 'days' },
          totalBudget: { currency: 'USD', amount: 250 },
        },
      ],
      total: 3,
      page,
      limit: 10,
      totalPages: 2,
    },
  };
}
