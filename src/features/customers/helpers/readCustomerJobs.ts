function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function count(value: unknown, min = 0) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= min
    ? value
    : undefined;
}
export function readCustomerJobs(body: unknown) {
  const data = record(record(body)?.data);
  const page = count(data?.page, 1),
    total = count(data?.total),
    pages = count(data?.totalPages);
  return {
    mapped: Array.isArray(data?.jobs),
    rows: (Array.isArray(data?.jobs) ? data.jobs : []).flatMap(
      (value, index) => {
        const row = record(value);
        if (!row) return [];
        const date = text(row.createdAt);
        const duration = record(row.jobDuration),
          legacyDuration = record(row.duration);
        const units = text(duration?.unit) ?? text(legacyDuration?.period);
        const raw = duration?.value ?? legacyDuration?.number;
        const length =
          typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
            ? raw
            : undefined;
        const budgets = [
          record(row.totalBudget),
          record(row.estimatedBudget),
          record(row.recurringBudget),
        ];
        const budgetSource = budgets.find(
          (item) => typeof item?.amount === 'number',
        );
        const budget =
          typeof row.budget === 'number' ? row.budget : budgetSource?.amount;
        const currency = text(budgetSource?.currency);
        return [
          {
            key: text(row._id) ?? String(index),
            id: text(row._id),
            title: text(row.title),
            date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
            role: text(row.role),
            duration:
              length !== undefined && units
                ? `${length} ${length === 1 ? units.replace(/s$/, '') : units}`
                : undefined,
            budget:
              typeof budget === 'number' &&
              Number.isFinite(budget) &&
              budget >= 0
                ? budget
                : undefined,
            currency,
            status: text(row.status),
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
export type CustomerJobRow = ReturnType<
  typeof readCustomerJobs
>['rows'][number];
