function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function count(value: unknown, min = 0) {
  const result = number(value);
  return result !== undefined && Number.isSafeInteger(result) && result >= min
    ? result
    : undefined;
}
function date(value: unknown) {
  const result = text(value);
  return result && Number.isFinite(Date.parse(result)) ? result : undefined;
}
function amount(value: number | undefined, currency: string | undefined) {
  if (value === undefined) return '—';
  return currency && /^[A-Z]{3}$/.test(currency)
    ? new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value)
    : value.toLocaleString('en-NG');
}
export function readCustomerSubscriptions(body: unknown) {
  const data = record(record(body)?.data);
  const rows = (
    Array.isArray(data?.subscriptions) ? data.subscriptions : []
  ).flatMap((value, index) => {
    const row = record(value);
    if (!row) return [];
    const plan = record(row.planId);
    return [
      {
        key: text(row._id) ?? String(index),
        id: text(row._id),
        planId: text(plan?._id) ?? text(row.planId),
        name: text(plan?.name),
        price: number(plan?.price),
        priceLabel: amount(number(plan?.price), text(plan?.currency)),
        currency: text(plan?.currency),
        status: text(row.status),
        date: date(row.startDate),
      },
    ];
  });
  const plans = (Array.isArray(data?.plans) ? data.plans : []).flatMap(
    (value, index) => {
      const plan = record(value);
      if (!plan) return [];
      const id = text(plan._id);
      const current = id
        ? rows.find(
            (row) =>
              row.planId === id && row.status?.toLowerCase() === 'active',
          )
        : undefined;
      const duration = number(plan.duration);
      return [
        {
          id: id ?? String(index),
          name: text(plan.name) ?? '—',
          amount: amount(number(plan.price), text(plan.currency)),
          active: !!current,
          statusLabel: current
            ? 'Active'
            : plan.isActive === true
              ? 'Available'
              : plan.isActive === false
                ? 'Unavailable'
                : '—',
          durationLabel: current?.date
            ? `Started ${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(new Date(current.date))}`
            : duration !== undefined && duration > 0
              ? `${duration} days`
              : undefined,
          pricePeriod:
            duration !== undefined && duration > 0
              ? `/${duration} days`
              : undefined,
        },
      ];
    },
  );
  const page = count(data?.page, 1),
    total = count(data?.total),
    pages = count(data?.totalPages);
  return {
    mapped: Array.isArray(data?.subscriptions),
    plansMapped: Array.isArray(data?.plans),
    rows,
    plans,
    pagination:
      page !== undefined && total !== undefined && pages !== undefined
        ? { page, total, pages }
        : undefined,
  };
}
export type CustomerSubscriptionRow = ReturnType<
  typeof readCustomerSubscriptions
>['rows'][number];
