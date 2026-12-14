function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}
function count(value: unknown, minimum = 0) {
  const result = number(value);
  return result !== undefined &&
    Number.isSafeInteger(result) &&
    result >= minimum
    ? result
    : undefined;
}
export function readCustomerTransactions(body: unknown) {
  const data = record(record(body)?.data);
  const page = count(data?.page, 1),
    total = count(data?.total),
    pages = count(data?.totalPages);
  return {
    mapped: Array.isArray(data?.transactions),
    rows: (Array.isArray(data?.transactions) ? data.transactions : []).flatMap(
      (value, index) => {
        const row = record(value);
        if (!row) return [];
        const date = text(row.createdAt);
        return [
          {
            key: text(row._id) ?? String(index),
            id: text(row._id),
            transactionId: text(row.reference),
            date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
            counterparty: text(row.counterparty),
            // The response does not identify the named counterparty's user record.
            counterpartyId: undefined,
            senderId: undefined,
            senderName: undefined,
            balanceBefore: number(row.balanceBefore),
            balanceAfter: number(row.balanceAfter),
            direction: text(row.direction),
            type: text(row.type),
            amount: number(row.amount),
            currency: text(row.currency),
            paymentMethod: text(row.paymentMethod),
            status: text(row.status),
            description: text(row.description),
            serviceType: text(row.serviceType),
          },
        ];
      },
    ),
    pagination:
      page !== undefined && total !== undefined && pages !== undefined
        ? { page, total, pages }
        : undefined,
  };
}
export type CustomerTransactionRow = ReturnType<
  typeof readCustomerTransactions
>['rows'][number];
