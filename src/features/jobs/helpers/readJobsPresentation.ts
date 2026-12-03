import {
  readCollectionPresentation,
  collectionDate,
  collectionText,
} from '@/lib/table/readCollectionPresentation';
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
// Presentation adapter only; unrecognized responses never cause schema rejection.
export function readJobsPresentation(body: unknown) {
  const root = record(body);
  const data = record(root?.data) ?? root;
  const pagination = record(data?.pagination);
  const collection = readCollectionPresentation(
    {
      data: {
        jobs: data?.jobs,
        pagination: {
          currentPage: pagination?.page ?? pagination?.currentPage,
          totalRecords: pagination?.total ?? pagination?.totalRecords,
          totalPages: pagination?.pages ?? pagination?.totalPages,
        },
      },
    },
    'jobs',
  );
  return {
    ...collection,
    rows: collection.rows.map((row) => {
      const poster = record(row.value.postedBy);
      const expert = record(row.value.expert);
      const id = collectionText(row, 'id') ?? collectionText(row, '_id');
      return {
        key: id || row.key,
        id,
        title: collectionText(row, 'title') ?? collectionText(row, 'name'),
        createdAt: collectionDate(row),
        postedBy:
          [text(poster?.firstName), text(poster?.lastName)]
            .filter(Boolean)
            .join(' ') || text(poster?.uniqueId),
        postedById: text(poster?._id),
        duration: collectionText(row, 'duration'),
        budget: number(row.value.budget),
        currency: collectionText(row, 'currency'),
        applicants: number(row.value.applicants),
        expert:
          text(expert?.businessName) ??
          text(expert?.uniqueId) ??
          text(expert?._id),
        status: collectionText(row, 'status'),
      };
    }),
  };
}
export type LiveJobRow = ReturnType<
  typeof readJobsPresentation
>['rows'][number];
