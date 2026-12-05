export function jobPaymentsFixture() {
  return {
    message: 'success',
    data: {
      payments: [
        {
          id: 'payment-one',
          reference: 'SAMPLE-REF',
          amount: 5000,
          currency: 'NGN',
          recipient: {
            _id: 'sample-recipient',
            firstName: 'Sample',
            lastName: 'Recipient',
          },
          tag: 'milestone',
          date: '2026-11-16T21:28:22.677Z',
          status: 'completed',
        },
        {
          id: 'payment-two',
          amount: 5000,
          currency: 'NGN',
          recipient: {
            _id: 'sample-recipient',
            firstName: 'Sample',
            lastName: 'Recipient',
          },
          tag: 'milestone',
          date: '2026-11-16T21:22:22.155Z',
          status: 'completed',
        },
      ],
      log: {
        total: 2,
        milestone: 2,
        additional: 0,
        paid: 2,
        pending: 0,
        overdue: 0,
      },
      completedAmount: 10000,
      upcomingAmount: 0,
    },
  };
}
