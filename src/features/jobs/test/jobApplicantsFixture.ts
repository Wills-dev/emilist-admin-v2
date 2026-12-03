import { jobDetailsFixture } from './jobDetailsFixture';
export function jobApplicantsFixture() {
  const accepted = jobDetailsFixture().data.acceptedApplicationId;
  return {
    message: 'success',
    data: {
      applications: [
        {
          ...accepted,
          user: { ...accepted.user, level: 'one' },
          businessId: {
            ...accepted.businessId,
            services: ['Installation'],
            city: 'Sample City',
            state: 'Sample State',
            country: 'Sample Country',
            businessDescription: 'Sample expert business description.',
            businessImages: [] as { imageUrl: string }[],
          },
          biddableDetails: { maximumPrice: 20000 },
          appliedAt: '2026-11-26T20:27:44.934Z',
          rating: 5,
          reviewCount: 1,
        },
      ],
      hiredApplicationId: accepted._id,
      pagination: { page: 1, limit: 10, total: 1, pages: 1 },
    },
  };
}
