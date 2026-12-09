import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SearchInput } from './SearchInput';
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
it('keeps typing local and searches once after 500 ms without input', () => {
  const onSearch = vi.fn();
  render(<SearchInput label="Search orders" value="" onSearch={onSearch} />);
  const input = screen.getByRole('textbox', { name: 'Search orders' });
  fireEvent.change(input, { target: { value: 'r' } });
  tick(300);
  fireEvent.change(input, { target: { value: 'roof' } });
  expect(input).toHaveValue('roof');
  tick(499);
  expect(onSearch).not.toHaveBeenCalled();
  tick(1);
  expect(onSearch).toHaveBeenCalledExactlyOnceWith('roof');
});
it.each(['Enter', 'icon'])(
  'submits immediately using %s and cancels duplicate delayed work',
  (method) => {
    const onSearch = vi.fn();
    render(<SearchInput label="Search orders" value="" onSearch={onSearch} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'roof' } });
    if (method === 'Enter') fireEvent.keyDown(input, { key: 'Enter' });
    else
      fireEvent.click(
        screen.getByRole('button', { name: 'Submit search orders' }),
      );
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('roof');
    tick(1000);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSearch).toHaveBeenCalledTimes(1);
  },
);
it('uses the latest callback without restarting the typing delay on rerenders', () => {
  const first = vi.fn(),
    latest = vi.fn();
  const { rerender } = render(
    <SearchInput label="Search orders" value="" onSearch={first} />,
  );
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'roof' } });
  tick(250);
  rerender(<SearchInput label="Search orders" value="" onSearch={latest} />);
  tick(250);
  expect(first).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalledExactlyOnceWith('roof');
});
it('reflects external URL changes and cancels stale draft searches without losing focus', () => {
  const onSearch = vi.fn();
  const { rerender } = render(
    <SearchInput label="Search orders" value="first" onSearch={onSearch} />,
  );
  const input = screen.getByRole('textbox');
  input.focus();
  fireEvent.change(input, { target: { value: 'stale draft' } });
  rerender(
    <SearchInput
      label="Search orders"
      value="back navigation"
      onSearch={onSearch}
    />,
  );
  expect(input).toHaveValue('back navigation');
  expect(input).toHaveFocus();
  tick(1000);
  expect(onSearch).not.toHaveBeenCalled();
});
it('cancels pending searches when the control unmounts', () => {
  const onSearch = vi.fn();
  const { unmount } = render(
    <SearchInput label="Search orders" value="" onSearch={onSearch} />,
  );
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'roof' } });
  unmount();
  tick(1000);
  expect(onSearch).not.toHaveBeenCalled();
});
it('waits for composition to finish before submitting composed text', () => {
  const onSearch = vi.fn();
  render(<SearchInput label="Search orders" value="" onSearch={onSearch} />);
  const input = screen.getByRole('textbox');
  fireEvent.compositionStart(input);
  fireEvent.change(input, { target: { value: '検索' } });
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  tick(1000);
  expect(onSearch).not.toHaveBeenCalled();
  fireEvent.compositionEnd(input);
  tick(500);
  expect(onSearch).toHaveBeenCalledExactlyOnceWith('検索');
});
it('debounces clearing the input just like other edits', () => {
  const onSearch = vi.fn();
  render(
    <SearchInput label="Search orders" value="roof" onSearch={onSearch} />,
  );
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });
  expect(onSearch).not.toHaveBeenCalled();
  tick(500);
  expect(onSearch).toHaveBeenCalledExactlyOnceWith('');
});
