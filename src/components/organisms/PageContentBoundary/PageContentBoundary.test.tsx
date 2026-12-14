import { render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
vi.mock('next/navigation', () => ({ usePathname: () => '/customers' }));
import { PageContentBoundary } from './PageContentBoundary';
import { PageError } from '@/components/molecules/PageError/PageError';
it('replaces page content with one error state while preserving the shell and recovers on unmount', async () => {
  const view = (failed: boolean) => (
    <>
      <nav aria-label="Sidebar">Navigation</nav>
      <PageContentBoundary>
        <button>Page action</button>
        {failed && <PageError message="Unable to load customers." />}
      </PageContentBoundary>
    </>
  );
  const { rerender } = render(view(true));
  await waitFor(() =>
    expect(
      screen.getByRole('alert', { name: 'Page loading error' }),
    ).toBeVisible(),
  );
  expect(screen.getByRole('navigation', { name: 'Sidebar' })).toBeVisible();
  expect(
    screen.queryByRole('button', { name: 'Page action' }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeVisible();
  rerender(view(false));
  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  );
  expect(screen.getByRole('button', { name: 'Page action' })).toBeVisible();
});
