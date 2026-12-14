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

it('maps populated credentials and renders HTML biography/descriptions as text', () => {
  const body = customerServicesFixture();
  const source = body.data[0];
  if (!source) throw new Error('Missing fixture');
  const result = readCustomerServices(
    {
      data: [
        {
          ...source,
          bio: '<p>Skilled &amp; reliable</p><script>alert(1)</script>',
          businessDescription: '<p>The <strong>best</strong></p>',
          certification: [
            {
              _id: 'cert',
              certificate:
                'https://res.cloudinary.com/dkdmwicti/image/upload/cert.png',
              issuingOrganisation: 'Sample Institute',
              verificationNumber: 'TEST123',
              issuingDate: '2024-11-01T00:00:00.000Z',
              expiringDate: '2028-11-30T00:00:00.000Z',
              isCertificateExpire: false,
              isVerified: false,
            },
          ],
          membership: [
            {
              _id: 'member',
              organisation: 'Sample Guild',
              positionHeld: 'President',
              startDate: '2026-01-01T00:00:00.000Z',
              endDate: '2026-11-30T00:00:00.000Z',
              isMembershipExpire: false,
            },
          ],
          insurance: [
            {
              _id: 'policy',
              issuingOrganisation: 'Sample Insurer',
              coverage: 'Professional Indemnity Insurance',
              description: '<p>Health &amp; damages</p>',
            },
          ],
        },
      ],
    },
    'sample-live',
  ).services[0];
  expect(result?.bio).toBe('Skilled & reliable');
  expect(result?.description).toBe('The best');
  expect(result?.evidence[0]?.records[0]).toMatchObject({
    id: 'cert',
    images: ['https://res.cloudinary.com/dkdmwicti/image/upload/cert.png'],
  });
  expect(result?.evidence[0]?.records[0]?.fields).toContainEqual([
    'Verification',
    'Not verified',
  ]);
  expect(result?.evidence[1]?.records[0]?.fields).toContainEqual([
    'Position Held',
    'President',
  ]);
  expect(result?.evidence[2]?.records[0]?.fields).toContainEqual([
    'Description',
    'Health & damages',
  ]);
});
