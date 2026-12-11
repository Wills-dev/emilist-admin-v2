import { it, expect } from 'vitest';
import { readCustomerServices } from './readCustomerServices';
import { customerServicesFixture } from '../test/customerServicesFixture';
it('maps supplied service profiles, metrics, markdown image URLs and empty evidence', () => {
  const result = readCustomerServices(customerServicesFixture(), 'sample-live');
  expect(result.mapped).toBe(true);
  expect(result.services[0]).toMatchObject({
    name: 'Sample Plumbing Services',
    categories: ['Plumber'],
    price: '₦15,000',
    verified: false,
    images: [
      'https://res.cloudinary.com/dkdmwicti/image/upload/sample-service.jpg',
    ],
    metrics: [
      ['Jobs Completed', '2'],
      ['Total Earnings', '₦620,000'],
      ['Rating', '5/5'],
      ['Job Completion Rate', '66.67%'],
    ],
    evidence: [
      { label: 'Certification', empty: true },
      { label: 'Membership', empty: true },
      { label: 'Insurance', empty: true },
    ],
  });
});
it('preserves zeros and handles unfamiliar or other-customer data without fabricated records', () => {
  expect(
    readCustomerServices(customerServicesFixture(), 'other').services,
  ).toEqual([]);
  expect(readCustomerServices({ data: [] }, 'sample-live')).toEqual({
    mapped: true,
    services: [],
  });
  expect(readCustomerServices(null, 'sample-live').mapped).toBe(false);
  const result = readCustomerServices(
    {
      data: [
        {
          userId: 'sample-live',
          metrics: {
            jobsCompleted: 0,
            totalEarnings: 0,
            rating: 0,
            jobCompletionRate: 0,
          },
        },
      ],
    },
    'sample-live',
  );
  expect(result.services[0]?.metrics).toEqual([
    ['Jobs Completed', '0'],
    ['Total Earnings', '0'],
    ['Rating', '0/5'],
    ['Job Completion Rate', '0%'],
  ]);
});
