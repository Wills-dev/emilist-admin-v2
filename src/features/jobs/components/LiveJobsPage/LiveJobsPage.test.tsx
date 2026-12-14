vi.mock('@/features/jobs/components/JobSummary/JobSummary', () => ({
  JobSummary: () => null,
}));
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
import { expect, it, vi } from 'vitest';
import { LiveJobsPage } from './LiveJobsPage';
import { ApiError } from '@/lib/api/apiError';
const state = vi.hoisted(() => ({ query: {} as Record<string, unknown> }));
vi.mock('@/features/jobs/hooks/useGetJobs/useGetJobs', () => ({
  useGetJobs: () => ({
    query: state.query,
    filters: { page: 1, limit: 10, search: '', status: '' },
    update: vi.fn(),
  }),
}));
it('shows the table-shaped skeleton during loading', () => {
  state.query = { isPending: true, isFetching: true };
  render(<LiveJobsPage />);
  expect(
    screen.getByRole('status', { name: 'Loading jobs' }),
  ).toBeInTheDocument();
  expect(
    screen.queryByText('No jobs match your search or filters.'),
  ).not.toBeInTheDocument();
});
it('provides a sign-in action on session rejection', () => {
  state.query = {
    isError: true,
    error: new ApiError('Expired', 'unauthorized'),
  };
  render(<LiveJobsPage />);
  expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
    'href',
    '/login',
  );
});
it('shows a real empty result without synthetic rows', () => {
  state.query = {
    data: {
      jobs: [],
      pagination: { totalRecords: 0, totalPages: 0, currentPage: 1 },
    },
  };
  render(<LiveJobsPage />);
  expect(
    screen.getByText('No jobs match your search or filters.'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Live jobs', { selector: 'caption' }),
  ).toBeInTheDocument();
});

it('renders an unavailable date without crashing when it is absent', () => {
  state.query = {
    data: {
      jobs: [{ _id: 'job-1', name: 'Example Jobs', status: 'active' }],
      pagination: { currentPage: 1, totalRecords: 1, totalPages: 1 },
    },
  };
  render(<LiveJobsPage />);
  expect(screen.getByText('Example Jobs')).toBeInTheDocument();
  expect(screen.getByLabelText('Unavailable')).toBeInTheDocument();
});

it('links the supplied poster identity and makes the job title interactive', () => {
  state.query = {
    data: {
      data: {
        jobs: [
          {
            id: 'sample-job',
            title: 'Sample installation',
            postedBy: {
              _id: 'sample-poster',
              firstName: 'Sample',
              lastName: 'Poster',
            },
            status: 'pending',
          },
        ],
      },
    },
  };
  render(<LiveJobsPage />);
  expect(screen.getByRole('link', { name: 'Sample Poster' })).toHaveAttribute(
    'href',
    '/customers/sample-poster',
  );
  expect(
    screen.getByRole('link', { name: 'Sample installation' }),
  ).toHaveAttribute('href', '/jobs/sample-job');
});
