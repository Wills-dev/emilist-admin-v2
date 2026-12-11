export function customerListFixture(page = 1) {
  return {
    message: 'success',
    data: {
      customers: [
        {
          id: `sample-customer-${page}`,
          uniqueId: 'sample123',
          fullName: 'Sample Customer',
          username: null,
          email: 'sample@example.invalid',
          countryCode: '234',
          mobile: '1234567890',
          homeAddress: '1 Sample Street',
          city: 'Sample City',
          state: 'Sample State',
          country: 'Sample Country',
          profileComplete: true,
          status: 'Active',
          dateJoined: '2026-11-25T18:41:58.835Z',
        },
        {
          id: 'incomplete',
          uniqueId: 'incomplete123',
          fullName: null,
          username: null,
          email: 'incomplete@example.invalid',
          profileComplete: false,
          status: 'Active',
        },
      ],
      total: 19,
      page,
      limit: 10,
      totalPages: 2,
    },
  };
}
