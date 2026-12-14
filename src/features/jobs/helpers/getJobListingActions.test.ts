import { it, expect } from 'vitest';
import { getJobListingActions } from './getJobListingActions';
it('uses explicit available actions when supplied and safe listing statuses otherwise', () => {
  expect(getJobListingActions({ status: 'pending' })).toEqual([
    'approve_listing',
    'remove_listing',
  ]);
  expect(getJobListingActions({ status: 'listed' })).toEqual([
    'remove_listing',
  ]);
  expect(getJobListingActions({ status: 'draft' })).toEqual([
    'approve_listing',
  ]);
  expect(getJobListingActions({ status: 'active' })).toEqual([]);
  expect(
    getJobListingActions({ status: 'pending', availableActions: [] }),
  ).toEqual([]);
  expect(
    getJobListingActions({
      status: 'pending',
      availableActions: ['approve_listing'],
    }),
  ).toEqual(['approve_listing']);
  expect(
    getJobListingActions({
      status: 'completed',
      availableActions: ['approve_listing'],
    }),
  ).toEqual([]);
});
