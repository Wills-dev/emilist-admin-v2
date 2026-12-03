// Synthetic values using the supplied job-details response structure.
export function jobDetailsFixture(id = 'sample-live-job') {
  return {
    message: 'success',
    data: {
      _id: id,
      title: 'Sample installation',
      description: 'Install the sample equipment safely.',
      category: 'Electrical',
      service: 'Installation',
      budget: 20000,
      location: { address: 'Sample District' },
      expertLevel: 'four',
      experienceLevel: 'senior',
      userId: {
        _id: 'sample-owner',
        firstName: 'Sample',
        lastName: 'Owner',
        uniqueId: 'sample-owner-ref',
      },
      status: 'active',
      createdAt: '2026-11-26T09:11:17.608Z',
      displayBudget: { amount: 20000, currency: 'NGN' },
      displayDuration: null,
      applicantsCount: 1,
      images: [],
      jobFiles: [],
      availableActions: ['pause'],
      milestones: [
        {
          _id: 'sample-milestone',
          achievement: 'Complete sample installation',
          timeFrame: { number: '2', period: 'weeks' },
          amount: 20000,
          currency: 'NGN',
          status: 'active',
          paymentStatus: 'unpaid',
        },
      ],
      acceptedApplicationId: {
        _id: 'sample-application',
        status: 'accepted',
        acceptedAt: '2026-11-26T20:34:25.284Z',
        user: {
          _id: 'sample-expert-user',
          firstName: 'Sample',
          lastName: 'Expert',
          uniqueId: 'sample-expert-ref',
        },
        businessId: {
          _id: 'sample-business',
          businessName: 'Sample Expert Services',
          startingPrice: 15000,
          currency: 'NGN',
          rateUnit: 'Per Day',
          businessImages: [],
          reviews: ['sample-review-id'],
        },
      },
    },
  };
}
