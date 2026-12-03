import { expect, it } from 'vitest';
import { readJobDetails } from './readJobDetails';
import { jobDetailsFixture } from '@/features/jobs/test/jobDetailsFixture';
it('maps supplied detail fields and accepted expert without inferring ratings or duration', () => {
  const result = readJobDetails(jobDetailsFixture(), 'sample-live-job');
  expect(result).toMatchObject({
    id: 'sample-live-job',
    title: 'Sample installation',
    budget: 20000,
    currency: 'NGN',
    location: 'Sample District',
    level: 'senior',
    applicants: 1,
    duration: undefined,
    postedBy: 'Sample Owner',
    postedById: 'sample-owner',
    ownerUsername: 'sample-owner-ref',
    expertName: 'Sample Expert Services',
    expertUserId: 'sample-expert-user',
    expertUsername: 'sample-expert-ref',
    description: 'Install the sample equipment safely.',
    mediaEmpty: true,
    filesEmpty: true,
    actions: ['pause'],
  });
  expect(result?.milestones).toEqual([
    {
      id: 'sample-milestone',
      title: 'Complete sample installation',
      duration: '2 weeks',
      amount: 20000,
      currency: 'NGN',
      status: 'active',
      paymentStatus: 'unpaid',
    },
  ]);
  expect(result).not.toHaveProperty('rating');
});
it('preserves zero applicants, budget, and genuinely empty milestones', () => {
  const body = jobDetailsFixture();
  body.data.applicantsCount = 0;
  body.data.displayBudget.amount = 0;
  body.data.milestones = [];
  expect(readJobDetails(body, 'sample-live-job')).toMatchObject({
    applicants: 0,
    budget: 0,
    milestones: [],
  });
});
it('never borrows another job or fabricates a detail from an unknown shape', () => {
  expect(readJobDetails(jobDetailsFixture(), 'other-job')).toBeUndefined();
  expect(
    readJobDetails({ data: { details: [] } }, 'sample-live-job'),
  ).toBeUndefined();
});
