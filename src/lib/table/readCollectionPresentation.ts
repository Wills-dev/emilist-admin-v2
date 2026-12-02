// Tolerant presentation of the known example shape, not a backend contract.
// Unknown shapes remain available in the network response without rejecting them.
function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export interface CollectionRow {
  key: string;
  value: Record<string, unknown>;
}
export function collectionText(
  row: CollectionRow,
  key: string,
): string | undefined {
  const value = row.value[key];
  return typeof value === 'string' ? value : undefined;
}
export function collectionDate(row: CollectionRow): string | undefined {
  const value = collectionText(row, 'createdAt');
  return value && Number.isFinite(Date.parse(value)) ? value : undefined;
}
function integer(value: unknown, minimum: number): number | null {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= minimum
    ? value
    : null;
}
export function readCollectionPresentation(body: unknown, key: string) {
  const root = record(body);
  const data = record(root?.data) ?? root;
  const list = data?.[key];
  const rows: CollectionRow[] = [];
  let mapped = Array.isArray(list);
  if (Array.isArray(list))
    list.forEach((value: unknown, index: number) => {
      const item = record(value);
      if (item) rows.push({ key: String(index), value: item });
      else mapped = false;
    });
  const metadata = record(data?.pagination);
  const currentPage = integer(metadata?.currentPage, 1);
  const totalRecords = integer(metadata?.totalRecords, 0);
  const totalPages = integer(metadata?.totalPages, 0);
  const pagination =
    currentPage !== null && totalRecords !== null && totalPages !== null
      ? { currentPage, totalRecords, totalPages }
      : null;
  return { rows, mapped, pagination };
}
