import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { QuickSearch } from './QuickSearch';
const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
beforeEach(() => push.mockReset());
it('opens Customers with an encoded search on Enter', async () => {
  render(<QuickSearch />);
  const user = userEvent.setup();
  await user.type(
    screen.getByRole('textbox', { name: 'Search customers' }),
    '  Jane & Doe{Enter}',
  );
  expect(push).toHaveBeenCalledWith('/customers?search=Jane+%26+Doe');
});
it('opens Customers after typing stops and ignores empty searches', async () => {
  render(<QuickSearch />);
  const user = userEvent.setup();
  await user.type(
    screen.getByRole('textbox', { name: 'Search customers' }),
    'Jane',
  );
  expect(push).not.toHaveBeenCalled();
  await waitFor(() =>
    expect(push).toHaveBeenCalledWith('/customers?search=Jane'),
  );
});
it('opens Customers immediately through the search icon', async () => {
  render(<QuickSearch />);
  const user = userEvent.setup();
  await user.type(
    screen.getByRole('textbox', { name: 'Search customers' }),
    'Victor',
  );
  await user.click(
    screen.getByRole('button', { name: 'Submit search customers' }),
  );
  expect(push).toHaveBeenCalledWith('/customers?search=Victor');
});
