export function customerServicesFixture() {
  return {
    message: 'success',
    data: [
      {
        _id: 'sample-service',
        userId: 'sample-live',
        services: ['Plumber'],
        businessName: 'Sample Plumbing Services',
        businessDescription: 'Sample plumbing description.',
        businessCity: 'Sample City',
        businessState: 'Sample State',
        businessCountry: 'Sample Country',
        businessAddress: '1 Sample Business Street',
        phoneNumber: '1234567890',
        languages: ['English', 'French'],
        currency: 'NGN',
        rateUnit: 'Per Day',
        startingPrice: 15000,
        yearFounded: '2004',
        numberOfEmployee: 50,
        noticePeriod: '14',
        isVerified: false,
        expertType: 'Verified',
        coverageArea: ['Sample State'],
        businessImages: [
          {
            imageUrl:
              '[https://res.cloudinary.com/dkdmwicti/image/upload/sample-service.jpg](https://res.cloudinary.com/dkdmwicti/image/upload/sample-service.jpg)',
          },
        ],
        certification: [],
        membership: [],
        insurance: [],
        metrics: {
          jobsCompleted: 2,
          totalEarnings: 620000,
          rating: 5,
          jobCompletionRate: 66.67,
        },
      },
    ],
  };
}
