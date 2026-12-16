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
function date(value: unknown) {
  const result = text(value);
  return result && Number.isFinite(Date.parse(result)) ? result : undefined;
}
export function readAdminProfile(body: unknown) {
  const data = record(record(body)?.data),
    admin = record(data?.admin),
    pagination = record(data?.pagination);
  const name = text(admin?.fullName),
    login = date(admin?.lastLoginAt);
  const profile = {
    initials:
      name
        ?.split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase() || '—',
    displayName: name ?? '—',
    jobTitle: text(admin?.jobTitle) ?? '—',
    department: text(admin?.department) ?? '—',
    role: text(admin?.role) ?? '—',
    email: text(admin?.email) ?? '—',
    lastLogin: login
      ? new Intl.DateTimeFormat('en-GB', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'UTC',
        }).format(new Date(login))
      : '—',
    location: text(admin?.lastLoginIp) ?? '—',
    accountStatus: text(admin?.status) ?? '—',
    onlineStatus: text(admin?.onlineStatus) ?? '—',
    mobile: text(admin?.mobile) ?? '—',
    image: text(admin?.profileImage),
  };
  const activity = (Array.isArray(data?.activity) ? data.activity : []).flatMap(
    (value, index) => {
      const row = record(value);
      if (!row) return [];
      return [
        {
          key: text(row._id) ?? String(index),
          action: text(row.action),
          date: date(row.createdAt),
          targetId: text(row.targetUserId),
          targetType: text(row.targetType),
        },
      ];
    },
  );
  const page = count(pagination?.page, 1),
    limit = count(pagination?.limit, 1),
    total = count(pagination?.total),
    pages = count(pagination?.totalPages);
  return {
    profile,
    activity,
    mapped: Array.isArray(data?.activity),
    pagination:
      page !== undefined &&
      limit !== undefined &&
      total !== undefined &&
      pages !== undefined
        ? { page, limit, total, pages }
        : undefined,
  };
}
export type AdminProfilePresentation = ReturnType<
  typeof readAdminProfile
>['profile'];
