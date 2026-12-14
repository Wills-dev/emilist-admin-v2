import { readJobsPresentation } from './readJobsPresentation';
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
// Maps only supplied detail fields. It never rejects an upstream response.
export function readJobDetails(body: unknown, jobId: string) {
  const data = record(record(body)?.data);
  if (!data || data._id !== jobId) return undefined;
  const budget = record(data.displayBudget);
  const owner = record(data.userId);
  const accepted = record(data.acceptedApplicationId);
  const expertUser = record(accepted?.user);
  const business = record(accepted?.businessId);
  const job = readJobsPresentation({
    data: {
      jobs: [
        {
          id: data._id,
          title: data.title,
          createdAt: data.createdAt,
          postedBy: data.userId,
          duration: data.displayDuration,
          budget: budget?.amount ?? data.budget,
          currency: budget?.currency,
          applicants: data.applicantsCount,
          status: data.status,
          expert: business,
        },
      ],
    },
  }).rows[0];
  if (!job) return undefined;
  const milestones = Array.isArray(data.milestones)
    ? data.milestones.flatMap((value, index) => {
        const item = record(value);
        if (!item) return [];
        const time = record(item.timeFrame);
        return [
          {
            id: text(item._id) ?? String(index),
            title: text(item.achievement),
            duration:
              [text(time?.number), text(time?.period)]
                .filter(Boolean)
                .join(' ') || undefined,
            amount: amount(item.amount),
            currency: text(item.currency),
            status: text(item.status),
            paymentStatus: text(item.paymentStatus),
          },
        ];
      })
    : undefined;
  return {
    ...job,
    location: text(record(data.location)?.address),
    level: text(data.experienceLevel) ?? text(data.expertLevel),
    description: text(data.description),
    ownerUsername: text(owner?.uniqueId),
    ownerImage: text(owner?.displayImage),
    milestones,
    availableActions: Array.isArray(data.availableActions)
      ? data.availableActions.filter(
          (value): value is string => typeof value === 'string',
        )
      : undefined,
    actions: Array.isArray(data.availableActions)
      ? data.availableActions.filter(
          (value): value is string => typeof value === 'string',
        )
      : [],
    mediaEmpty: Array.isArray(data.images) && data.images.length === 0,
    filesEmpty: Array.isArray(data.jobFiles) && data.jobFiles.length === 0,
    expertName:
      text(business?.businessName) ??
      ([text(expertUser?.firstName), text(expertUser?.lastName)]
        .filter(Boolean)
        .join(' ') ||
        undefined),
    expertUserId: text(expertUser?._id),
    expertUsername: text(expertUser?.uniqueId),
    expertDescription: text(business?.businessDescription),
    expertStartingPrice: amount(business?.startingPrice),
    expertCurrency: text(business?.currency),
    expertRateUnit: text(business?.rateUnit),
    expertImages: Array.isArray(business?.businessImages)
      ? business.businessImages.flatMap((value) => {
          const url = text(record(value)?.imageUrl);
          return url ? [url] : [];
        })
      : [],
    applicationStatus: text(accepted?.status),
    acceptedAt: text(accepted?.acceptedAt),
  };
}
export type LiveJobDetail = NonNullable<ReturnType<typeof readJobDetails>>;
