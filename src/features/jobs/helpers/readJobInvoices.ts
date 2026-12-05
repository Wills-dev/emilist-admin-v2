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
// Presentation mapping only, without response-schema rejection.
export function readJobInvoices(body: unknown) {
  const data = record(record(body)?.data);
  const list: unknown[] | undefined = Array.isArray(data?.invoices)
    ? data.invoices
    : undefined;
  const rows =
    list?.flatMap((value) => {
      const item = record(value);
      const id = text(item?.id);
      return item && id
        ? [
            {
              id,
              number: text(item.number),
              title: text(item.title),
              tag: text(item.tag),
              issuedAt: date(item.issuedAt),
              dueAt: date(item.dueAt),
              subtotal: amount(item.subtotal),
              currency: text(item.currency),
              status: text(item.status),
            },
          ]
        : [];
    }) ?? [];
  const log = record(data?.log);
  return {
    mapped: !!list && rows.length === list.length,
    rows,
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
    totalPayable: amount(data?.totalPayable),
  };
}
