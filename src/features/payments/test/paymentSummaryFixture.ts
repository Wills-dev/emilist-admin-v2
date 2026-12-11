// Synthetic totals matching the supplied response structure.
export function paymentSummaryFixture(currency = 'NGN') {
  return {
    message: 'success',
    data: {
      range: '30d',
      currency,
      totalEscrowBalance: {
        amount: 1200.5,
        count: 10,
        activeRecords: 8,
        change: 100,
      },
      totalUserBalance: {
        amount: 600.5,
        wallets: 20,
        estimatedPreviousBalance: 620,
        change: -2.91,
      },
      pendingWithdrawals: { amount: 0, count: 0, requests: 0, change: 0 },
      failedTransactions: { amount: 0, count: 0, value: 0, change: 0 },
      grossTransactionVolume: { amount: 1500, count: 10, change: 100 },
    },
  };
}
