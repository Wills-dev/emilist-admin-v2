import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { LiveJobActions } from './LiveJobActions';
import { readJobsPresentation } from '@/features/jobs/helpers/readJobsPresentation';
function job(status: string) {
  return readJobsPresentation({
    data: {
      jobs: [
        {
          id: 'sample-job',
          title: 'Sample installation',
          status,
          applicants: 0,
        },
      ],
    },
  }).rows[0]!;
}
it.each([
  ['pending', ['List', 'Cancel']],
  ['listed', ['Delist', 'Cancel']],
  ['active', ['Cancel']],
  ['paused', ['Cancel']],
  ['cancel', []],
  ['cancelled', []],
  ['canceled', []],
  ['completed', []],
] as const)(
  'offers only the requested actions for %s',
  async (status, actions) => {
    const user = userEvent.setup();
    render(<LiveJobActions job={job(status)} />);
    await user.click(screen.getByLabelText('Actions for Sample installation'));
    expect(await screen.findByRole('link', { name: 'View' })).toHaveAttribute(
      'href',
      '/jobs/sample-job',
    );
    for (const action of ['List', 'Delist', 'Cancel']) {
      const button = screen.queryByRole('button', {
        name: `${action} — unavailable`,
      });
      if (actions.some((value) => value === action))
        expect(button).toBeDisabled();
      else expect(button).not.toBeInTheDocument();
    }
  },
);
it('links the job title to the same detail page as View', () => {
  render(<LiveJobActions job={job('listed')} variant="title" />);
  expect(
    screen.getByRole('link', { name: 'Sample installation' }),
  ).toHaveAttribute('href', '/jobs/sample-job');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
