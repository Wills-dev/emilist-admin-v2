import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
function render(ui: ReactElement) {
  return rtlRender(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      {ui}
    </QueryClientProvider>,
  );
}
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
  ['pending', ['Approve Listing', 'Remove Listing', 'Cancel']],
  ['listed', ['Remove Listing', 'Cancel']],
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
    expect(
      await screen.findByRole('link', { name: 'View Job' }),
    ).toHaveAttribute('href', '/jobs/sample-job');
    for (const action of ['Approve Listing', 'Remove Listing', 'Cancel']) {
      const button = screen.queryByRole('button', {
        name: action === 'Cancel' ? `${action} — unavailable` : action,
      });
      if (actions.some((value) => value === action)) {
        if (action === 'Cancel') expect(button).toBeDisabled();
        else expect(button).toBeEnabled();
      } else expect(button).not.toBeInTheDocument();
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
