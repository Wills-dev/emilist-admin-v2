import { expect, it } from 'vitest';
import { readPaymentDetails } from './readPaymentDetails';
import { paymentsFixture } from '../test/paymentsFixture';
it.each(['completed', 'pending', 'failed'])(
  'maps %s details into the shared receipt',
  (status) => {
    const original = paymentsFixture().data.transactions[0];
    if (!original) throw new Error('Missing fixture');
    const data = { ...original, status };
    const result = readPaymentDetails({ data }, data.id);
    expect(result?.receipt).toMatchObject({
      id: data.id,
      reference: data.transactionId,
      currency: 'NGN',
      amount: 150,
      status:
        status === 'completed'
          ? 'Successful'
          : status === 'pending'
            ? 'Pending'
            : 'Failed',
    });
  },
);
it('rejects mismatched identity without borrowing list fields', () => {
  expect(
    readPaymentDetails(
      { data: paymentsFixture().data.transactions[0] },
      'other',
    ),
  ).toBeUndefined();
});
