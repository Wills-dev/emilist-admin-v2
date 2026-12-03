function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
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
// Tolerant presentation mapping of the supplied applications envelope, without schema rejection.
export function readJobApplicants(body: unknown) {
  const data = record(record(body)?.data);
  const mapped = Array.isArray(data?.applications);
  const applications = mapped ? (data.applications as unknown[]) : [];
  const rows = applications.flatMap((value) => {
    const item = record(value);
    const id = text(item?._id);
    if (!item || !id) return [];
    const user = record(item.user);
    const business = record(item.businessId);
    const bid = record(item.biddableDetails);
    const rating = amount(item.rating);
    const name =
      text(business?.businessName) ??
      ([text(user?.firstName), text(user?.lastName)]
        .filter(Boolean)
        .join(' ') ||
        'Applicant');
    return [
      {
        id,
        name,
        initials: name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join(''),
        userId: text(user?._id),
        username: text(user?.uniqueId),
        businessId: text(business?._id),
        status: text(item.status),
        level: text(user?.level),
        budget: amount(bid?.maximumPrice),
        currency: text(business?.currency),
        startingPrice: amount(business?.startingPrice),
        rateUnit: text(business?.rateUnit),
        location:
          [text(business?.city), text(business?.state), text(business?.country)]
            .filter(Boolean)
            .join(', ') || undefined,
        services: Array.isArray(business?.services)
          ? business.services.filter(
              (service): service is string => typeof service === 'string',
            )
          : [],
        description: text(business?.businessDescription),
        images: Array.isArray(business?.businessImages)
          ? business.businessImages.flatMap((image) => {
              const url = text(record(image)?.imageUrl);
              return url ? [url] : [];
            })
          : [],
        rating: rating !== undefined && rating <= 5 ? rating : undefined,
        reviewCount: count(item.reviewCount),
        acceptedAt: date(item.acceptedAt),
        appliedAt: date(item.appliedAt),
      },
    ];
  });
  const pagination = record(data?.pagination);
  const page = count(pagination?.page),
    total = count(pagination?.total),
    pages = count(pagination?.pages);
  return {
    mapped: mapped && rows.length === applications.length,
    rows,
    hiredApplicationId: text(data?.hiredApplicationId),
    hiredKnown:
      typeof data?.hiredApplicationId === 'string' ||
      data?.hiredApplicationId === null,
    pagination:
      page && total !== undefined && pages !== undefined
        ? { page, total, pages }
        : undefined,
  };
}
export type LiveJobApplicant = ReturnType<
  typeof readJobApplicants
>['rows'][number];
