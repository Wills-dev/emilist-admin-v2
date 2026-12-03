import { expect, it } from 'vitest';
import { readJobSummary } from './readJobSummary';
it('maps supplied totals, preserves zeroes, and does not confuse all jobs with active', () => {
  expect(
    readJobSummary({
      message: 'success',
      data: {
        total: 12,
        active: 2,
        applicants: 7,
        overdue: 0,
        paused: 0,
        completed: 3,
      },
    }).map(({ value }) => value),
  ).toEqual(['2', '7', '0', '0', '3']);
});
it('does not invent values for missing or invalid response fields', () => {
  expect(
    readJobSummary({ data: { total: 12, active: -1, applicants: '7' } }).every(
      ({ value }) => value === '—',
    ),
  ).toBe(true);
});
