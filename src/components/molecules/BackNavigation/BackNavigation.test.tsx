import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import { BackNavigation } from './BackNavigation';
afterEach(() => {
  vi.restoreAllMocks();
});
it('uses actual browser history when available', () => {
  vi.spyOn(window.history, 'length', 'get').mockReturnValue(3);
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
  render(<BackNavigation href="/jobs" label="Jobs" />);
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(back).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Back' })).not.toHaveAttribute(
    'href',
  );
});
it('names the destination when history is unavailable', () => {
  vi.spyOn(window.history, 'length', 'get').mockReturnValue(1);
  render(<BackNavigation href="/jobs" label="Jobs" />);
  expect(screen.getByRole('link', { name: 'Jobs' })).toHaveAttribute(
    'href',
    '/jobs',
  );
  expect(screen.queryByRole('link', { name: 'Back' })).not.toBeInTheDocument();
});
