// Synthetic withdrawal response matching the supplied normalized contract.
export function withdrawalsFixture(status = 'pending') {
  return {
    message: 'success',
    data: {
      transactions: [
        {
          id: 'sample-withdrawal',
          transactionId: 'WD-SAMPLE',
          date: '2026-12-11T03:32:15.377Z',
          counterparty: 'Sample Bank - SAMPLE ACCOUNT',
          direction: 'outflow',
          type: 'DEBIT',
          amount: 100000,
          currency: 'NGN',
          paymentMethod: 'BankTransfer',
          status,
          description: 'Withdrawal to Sample Bank',
          serviceType: 'Withdrawal',
          balanceBefore: 595000,
          balanceAfter: 495000,
          sender: {
            _id: 'sample-requester',
            uniqueId: 'requester',
            firstName: 'Sample',
            lastName: 'Requester',
          },
        },
      ],
      pagination: { page: 1, limit: 10, total: 1, pages: 1 },
    },
  };
}
