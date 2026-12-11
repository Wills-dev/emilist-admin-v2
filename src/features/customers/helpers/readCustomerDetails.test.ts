import { expect, it } from 'vitest';
import { readCustomerDetails } from './readCustomerDetails';
import { customerDetailFixture } from '../test/customerDetailFixture';
it('maps direct customer fields without inventing wallet, username or verification', () => {
  const result = readCustomerDetails(customerDetailFixture(), 'sample-live');
  expect(result).toMatchObject({
    id: 'sample-live',
    fullName: 'Sample Customer',
    uniqueId: 'sample123',
    username: '',
    complete: true,
    verified: false,
    displayImage: '',
    phone: '+234 1234567890',
    details: {
      firstName: 'Sample',
      lastName: 'Customer',
      middleName: '',
      gender: '',
      language: 'English, French',
      businessPhone: '+234 1234567891',
      whatsapp: '',
    },
  });
  expect(result?.wallet).toBeUndefined();
});
it('does not display a different customer and tolerates unknown fields', () => {
  expect(readCustomerDetails(customerDetailFixture(), 'other')).toBeUndefined();
  expect(
    readCustomerDetails({ data: { unknown: true } }, 'sample-live'),
  ).toBeUndefined();
});
