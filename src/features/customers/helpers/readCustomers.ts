function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}
function count(value: unknown, min = 0) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= min
    ? value
    : undefined;
}
// Tolerant presentation mapping; missing fields are unavailable, never synthetic.
export function readCustomers(body: unknown) {
  const data = record(record(body)?.data);
  const mapped = Array.isArray(data?.customers);
  const page = count(data?.page, 1),
    total = count(data?.total),
    pages = count(data?.totalPages);
  return {
    mapped,
    rows: (mapped ? (data.customers as unknown[]) : []).flatMap(
      (value, index) => {
        const row = record(value);
        if (!row) return [];
        const date = text(row.dateJoined);
        const mobile = text(row.mobile);
        const code = text(row.countryCode);
        return [
          {
            key: text(row.id) ?? String(index),
            id: text(row.id),
            name:
              text(row.fullName) ||
              [text(row.firstName), text(row.middleName), text(row.lastName)]
                .filter(Boolean)
                .join(' ') ||
              undefined,
            username: text(row.username),
            uniqueId: text(row.uniqueId),
            email: text(row.email),
            phone: mobile
              ? code
                ? `${code.startsWith('+') ? code : `+${code}`} ${mobile}`
                : mobile
              : undefined,
            address:
              [
                text(row.homeAddress),
                text(row.city),
                text(row.state),
                text(row.country),
              ]
                .filter(Boolean)
                .join(', ') || undefined,
            complete:
              typeof row.profileComplete === 'boolean'
                ? row.profileComplete
                : undefined,
            status: text(row.status),
            date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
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
export type LiveCustomer = ReturnType<typeof readCustomers>['rows'][number];
