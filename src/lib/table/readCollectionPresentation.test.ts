import { expect, it } from 'vitest';
import {
  collectionDate,
  readCollectionPresentation,
} from './readCollectionPresentation';

it('does not present unknown response shapes as an empty collection', () => {
  for (const body of [null, 'ok', { data: { items: [] } }]) {
    expect(readCollectionPresentation(body, 'jobs').mapped).toBe(false);
  }
});
it('renders known lists without requiring pagination or valid dates', () => {
  const result = readCollectionPresentation(
    { data: { products: [{ name: 'Example', createdAt: 'invalid' }] } },
    'products',
  );
  expect(result.mapped).toBe(true);
  expect(result.rows).toHaveLength(1);
  expect(result.pagination).toBeNull();
  const row = result.rows[0];
  if (!row) throw new Error('Expected display row');
  expect(collectionDate(row)).toBeUndefined();
});
it('distinguishes an actual empty array and keeps supplied pagination counts', () => {
  const result = readCollectionPresentation(
    {
      data: {
        jobs: [],
        pagination: { currentPage: 1, totalPages: 0, totalRecords: 0 },
      },
    },
    'jobs',
  );
  expect(result.mapped).toBe(true);
  expect(result.rows).toEqual([]);
  expect(result.pagination?.totalRecords).toBe(0);
});
