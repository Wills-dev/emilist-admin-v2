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
export function readSettings(body: unknown) {
  const data = record(record(body)?.data),
    platform = record(data?.platform),
    spotlight = record(data?.spotlight);
  const plans = (
    Array.isArray(data?.subscriptions) ? data.subscriptions : []
  ).flatMap((value, index) => {
    const row = record(value);
    if (!row) return [];
    const price = number(row.price),
      duration = number(row.duration);
    return [
      {
        id: text(row._id) ?? String(index),
        name: text(row.name) ?? '—',
        amount: price?.toLocaleString('en-NG') ?? '—',
        price,
        isActive: typeof row.isActive === 'boolean' ? row.isActive : undefined,
        active: false,
        statusLabel:
          row.isActive === true
            ? 'Available'
            : row.isActive === false
              ? 'Unavailable'
              : '—',
        pricePeriod: duration ? `/${duration} days` : undefined,
        durationLabel: duration ? `${duration} days` : undefined,
      },
    ];
  });
  const candidates = (
    Array.isArray(spotlight?.candidates) ? spotlight.candidates : []
  ).flatMap((value, index) => {
    const row = record(value);
    if (!row) return [];
    const expert = record(row.expert),
      merchant = record(row.merchant);
    return [
      {
        key: text(row._id) ?? String(index),
        id: text(row._id),
        name:
          [text(row.firstName), text(row.lastName)].filter(Boolean).join(' ') ||
          text(row.email) ||
          '—',
        username: text(row.uniqueId),
        image: text(row.displayImage),
        expert: expert
          ? {
              name: text(expert.businessName),
              rating: number(expert.averageRating),
              reviews: number(expert.reviewCount),
            }
          : undefined,
        merchant: merchant
          ? {
              listings: number(merchant.listings),
              sold: number(merchant.unitsSold),
            }
          : undefined,
      },
    ];
  });
  const roles = (Array.isArray(data?.roles) ? data.roles : []).flatMap(
    (value, index) => {
      const row = record(value);
      if (!row) return [];
      const date = text(row.createdAt);
      return [
        {
          key: text(row._id) ?? String(index),
          id: text(row._id),
          name: text(row.fullName),
          email: text(row.email),
          role: text(row.role),
          department: text(row.department),
          jobTitle: text(row.jobTitle),
          permissions: Array.isArray(row.permissions)
            ? row.permissions.filter(
                (item): item is string => typeof item === 'string',
              )
            : undefined,
          status: text(row.status),
          date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
        },
      ];
    },
  );
  return {
    platform,
    plans,
    candidates,
    roles,
    expertUserId: text(spotlight?.expertUserId),
    merchantUserId: text(spotlight?.merchantUserId),
    mapped: !!data,
  };
}
export type SettingsPresentation = ReturnType<typeof readSettings>;
