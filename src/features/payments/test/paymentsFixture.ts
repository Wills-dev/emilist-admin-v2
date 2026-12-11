// Synthetic normalized transaction response for tests.
export function paymentsFixture(page = 1) {
  return {
    message: 'success',
    data: {
      transactions: [
        {
          id: `sample-${page}-1`,
          transactionId: `PS-SAMPLE-${page}-1`,
          date: '2026-12-02T08:09:05.313Z',
          counterparty: 'Sample Buyer',
          sender: {
            _id: 'sample-buyer',
            firstName: 'Sample',
            lastName: 'Buyer',
          },
          direction: 'outflow',
          type: 'DEBIT',
          amount: 150,
          currency: 'NGN',
          paymentMethod: 'Card',
          status: 'completed',
          description: 'Sample material payment',
          serviceType: 'Material',
        },
        {
          id: `sample-${page}-2`,
          transactionId: `PS-SAMPLE-${page}-2`,
          date: '2026-12-02T08:00:00.000Z',
          counterparty: 'Sample Customer',
          sender: {
            _id: 'sample-sender',
            firstName: 'Other',
            lastName: 'Sender',
          },
          receiver: {
            _id: 'sample-customer',
            firstName: 'Sample',
            lastName: 'Customer',
          },
          direction: 'inflow',
          type: 'CREDIT',
          amount: 25.5,
          currency: 'USD',
          paymentMethod: 'BankTransfer',
          status: 'pending',
          description: 'Sample wallet funding',
          serviceType: 'Walletfunding',
        },
      ],
      pagination: { page, limit: 10, total: 29, pages: 3 },
    },
  };
}
