function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function integer(value: unknown, min = 0) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= min
    ? value
    : undefined;
}
function counterpartyId(row: Record<string, unknown>) {
  const normalize = (value: string) =>
    value.trim().replace(/\s+/g, ' ').toLowerCase();
  const name = text(row.counterparty);
  if (!name?.trim()) return undefined;
  // Counterparty can be sender or receiver; direction alone does not identify them.
  const matches = [record(row.sender), record(row.receiver)].filter(
    (person) =>
      person &&
      normalize(
        [text(person.firstName), text(person.lastName)]
          .filter(Boolean)
          .join(' '),
      ) === normalize(name),
  );
  const ids = [
    ...new Set(
      matches.flatMap((person) => {
        const id = text(person?._id);
        return id ? [id] : [];
      }),
    ),
  ];
  return ids.length === 1 ? ids[0] : undefined;
}
// Tolerant presentation mapping of the supplied normalized transaction response.
export function readPayments(body: unknown) {
  const data = record(record(body)?.data);
  const mapped = Array.isArray(data?.transactions);
  const transactions = mapped ? (data.transactions as unknown[]) : [];
  const pagination = record(data?.pagination);
  const page = integer(pagination?.page, 1),
    pages = integer(pagination?.pages),
    total = integer(pagination?.total);
  return {
    mapped,
    rows: transactions.flatMap((value, index) => {
      const row = record(value);
      if (!row) return [];
      const date = text(row.date);
      const sender = record(row.sender);
      const senderName = [text(sender?.firstName), text(sender?.lastName)]
        .filter(Boolean)
        .join(' ');
      const balance = (value: unknown) =>
        typeof value === 'number' && Number.isFinite(value) ? value : undefined;
      return [
        {
          key: text(row.id) ?? String(index),
          id: text(row.id),
          transactionId: text(row.transactionId),
          date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
          counterparty: text(row.counterparty),
          counterpartyId: counterpartyId(row),
          senderId: text(sender?._id),
          senderName: senderName || text(sender?.uniqueId),
          balanceBefore: balance(row.balanceBefore),
          balanceAfter: balance(row.balanceAfter),
          direction: text(row.direction),
          type: text(row.type),
          amount:
            typeof row.amount === 'number' && Number.isFinite(row.amount)
              ? row.amount
              : undefined,
          currency: text(row.currency),
          paymentMethod: text(row.paymentMethod),
          status: text(row.status),
          description: text(row.description),
          serviceType: text(row.serviceType),
        },
      ];
    }),
    pagination:
      page !== undefined && pages !== undefined && total !== undefined
        ? { page, pages, total }
        : undefined,
  };
}
export type LivePayment = ReturnType<typeof readPayments>['rows'][number];
