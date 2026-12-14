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
const COLORS = [
  '#20c46b',
  '#ff992b',
  '#7773ff',
  '#ff625e',
  '#23b6b2',
  '#788096',
];
export function readReports(body: unknown) {
  const data = record(record(body)?.data);
  const definitions = record(data?.definitions);
  const range = record(data?.range);
  function trend(key: string) {
    return Array.isArray(data?.[key])
      ? (data[key] as unknown[]).flatMap((value) => {
          const row = record(value);
          const date = text(row?.date),
            amount = number(row?.value);
          return date &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            Number.isFinite(Date.parse(date)) &&
            amount !== undefined
            ? [{ date, value: amount }]
            : [];
        })
      : [];
  }
  const jobs = record(data?.jobSuccess);
  const breakdown = record(jobs?.breakdown);
  const jobRows = Object.entries(breakdown ?? {}).flatMap(
    ([name, value], index) => {
      const count = number(value);
      return count !== undefined
        ? [{ name, value: count, color: COLORS[index % COLORS.length]! }]
        : [];
    },
  );
  const materialRows = (
    Array.isArray(data?.materialSales) ? data.materialSales : []
  ).flatMap((value, index) => {
    const row = record(value);
    const name = text(row?.category),
      count = number(row?.itemsSold);
    return name && count !== undefined
      ? [{ name, value: count, color: COLORS[index % COLORS.length]! }]
      : [];
  });
  const subscriptionRows = (
    Array.isArray(data?.subscriptionPerformance)
      ? data.subscriptionPerformance
      : []
  ).flatMap((value) => {
    const row = record(value);
    const month = text(row?.month),
      plan = text(row?.plan),
      subscribers = number(row?.subscribers);
    return month &&
      /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
      plan &&
      subscribers !== undefined
      ? [{ month, plan, subscribers }]
      : [];
  });
  return {
    churn: trend('platformChurn'),
    acquisition: trend('userAcquisition'),
    active: trend('dailyActiveUsers'),
    jobRows,
    averageSuccessRate: number(jobs?.averageSuccessRate),
    materialRows,
    subscriptionRows,
    definitions: {
      churn: text(definitions?.platformChurn),
      active: text(definitions?.dailyActiveUsers),
      jobs: text(definitions?.jobSuccess),
    },
    range: { startDate: text(range?.startDate), endDate: text(range?.endDate) },
  };
}
export type ReportsPresentation = ReturnType<typeof readReports>;
