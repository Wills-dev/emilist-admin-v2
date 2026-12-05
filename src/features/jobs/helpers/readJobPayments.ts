function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function amount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function date(value: unknown) {
  const result = text(value);
  return result && Number.isFinite(Date.parse(result)) ? result : undefined;
}
// Presentation adapter only; response-schema rejection remains disabled.
export function readJobPayments(body: unknown) {
  const data = record(record(body)?.data);
  const list: unknown[] | undefined = Array.isArray(data?.payments)
    ? data.payments
    : undefined;
  const rows =
    list?.flatMap((value) => {
      const item = record(value);
      const id = text(item?.id);
      if (!item || !id) return [];
      const recipient = record(item.recipient);
      return [
        {
          id,
          reference: text(item.reference),
          amount: amount(item.amount),
          currency: text(item.currency),
          recipient:
            [text(recipient?.firstName), text(recipient?.lastName)]
              .filter(Boolean)
              .join(' ') || undefined,
          recipientId: text(recipient?._id),
          tag: text(item.tag),
          date: date(item.date),
          status: text(item.status),
        },
      ];
    }) ?? [];
  const currencies = new Set(rows.map((row) => row.currency));
  const currency =
    currencies.size === 1 &&
    rows[0]?.currency &&
    /^[A-Z]{3}$/.test(rows[0].currency)
      ? rows[0].currency
      : undefined;
  const log = record(data?.log);
  return {
    mapped: !!list && rows.length === list.length,
    rows,
    currency,
    completedAmount: amount(data?.completedAmount),
    upcomingAmount: amount(data?.upcomingAmount),
    totals: (
      [
        'total',
        'milestone',
        'additional',
        'paid',
        'pending',
        'overdue',
      ] as const
    ).map((key) => {
      const value = amount(log?.[key]);
      return value !== undefined && Number.isSafeInteger(value)
        ? value
        : undefined;
    }),
  };
}
export type LiveJobPayment = ReturnType<typeof readJobPayments>['rows'][number];
