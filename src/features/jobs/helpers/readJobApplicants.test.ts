import { expect, it } from 'vitest';
import { readJobApplicants } from './readJobApplicants';
import { jobApplicantsFixture } from '@/features/jobs/test/jobApplicantsFixture';
it('maps the supplied application, business, rating, hired identity, and pagination', () => {
  const body = jobApplicantsFixture();
  body.data.applications[0]!.businessId.businessImages = [
    {
      imageUrl: 'https://res.cloudinary.com/dkdmwicti/image/upload/sample.png',
    },
  ];
  const result = readJobApplicants(body);
  expect(result.mapped).toBe(true);
  expect(result.rows[0]).toMatchObject({
    id: 'sample-application',
    name: 'Sample Expert Services',
    userId: 'sample-expert-user',
    businessId: 'sample-business',
    username: 'sample-expert-ref',
    budget: 20000,
    currency: 'NGN',
    rating: 5,
    reviewCount: 1,
    level: 'one',
    status: 'accepted',
    startingPrice: 15000,
    rateUnit: 'Per Day',
    services: ['Installation'],
    location: 'Sample City, Sample State, Sample Country',
    images: ['https://res.cloudinary.com/dkdmwicti/image/upload/sample.png'],
  });
  expect(result.hiredApplicationId).toBe('sample-application');
  expect(result.pagination).toEqual({ page: 1, total: 1, pages: 1 });
});
it('preserves zero ratings and counts without deriving fake experience or completed jobs', () => {
  const body = jobApplicantsFixture();
  body.data.applications[0]!.rating = 0;
  body.data.applications[0]!.reviewCount = 0;
  body.data.applications[0]!.biddableDetails.maximumPrice = 0;
  const result = readJobApplicants(body).rows[0];
  expect(result).toMatchObject({ rating: 0, reviewCount: 0, budget: 0 });
  expect(result).not.toHaveProperty('completed');
  expect(result).not.toHaveProperty('yearsOfExperience');
});
it('distinguishes real empty results, missing hired metadata, and unknown shapes', () => {
  expect(
    readJobApplicants({
      data: {
        applications: [],
        hiredApplicationId: null,
        pagination: { page: 1, total: 0, pages: 0 },
      },
    }),
  ).toMatchObject({ mapped: true, rows: [], hiredKnown: true });
  expect(readJobApplicants({ data: { applications: [] } }).hiredKnown).toBe(
    false,
  );
  expect(readJobApplicants({ data: { applicants: [] } }).mapped).toBe(false);
});
