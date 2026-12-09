'use client';
import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/Input/Input';
import { cn } from '@/lib/utils/cn';

export function SearchInput({
  value,
  onSearch,
  label,
  placeholder,
  className,
  inputClassName,
}: {
  value: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
}) {
  const [state, setState] = useState({ source: value, draft: value });
  // URL/back-navigation updates replace the draft without remounting the input or losing focus.
  if (state.source !== value) setState({ source: value, draft: value });
  const draft = state.source === value ? state.draft : value;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestSearch = useRef(onSearch);
  const lastSubmitted = useRef(value);
  const composing = useRef(false);
  useEffect(() => {
    latestSearch.current = onSearch;
  }, [onSearch]);
  useEffect(() => {
    lastSubmitted.current = value;
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, [value]);
  function cancelPending() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }
  function submit(text: string) {
    cancelPending();
    if (composing.current || text === lastSubmitted.current) return;
    lastSubmitted.current = text;
    latestSearch.current(text);
  }
  function change(text: string) {
    setState({ source: value, draft: text });
    cancelPending();
    if (!composing.current) timer.current = setTimeout(() => submit(text), 500);
  }
  return (
    <div role="search" className={cn('relative min-w-0', className)}>
      <button
        type="button"
        aria-label={`Submit ${label.toLowerCase()}`}
        onClick={() => submit(draft)}
        className="absolute inset-y-0 left-0 z-10 flex w-8 items-center justify-center rounded-lg text-slate-400 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <Search aria-hidden="true" className="size-3.5" />
      </button>
      <Input
        aria-label={label}
        value={draft}
        maxLength={200}
        placeholder={placeholder}
        enterKeyHint="search"
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === 'Enter' &&
            !event.nativeEvent.isComposing &&
            !composing.current
          ) {
            event.preventDefault();
            submit(event.currentTarget.value);
          }
        }}
        onCompositionStart={() => {
          composing.current = true;
          cancelPending();
        }}
        onCompositionEnd={(event) => {
          composing.current = false;
          change(event.currentTarget.value);
        }}
        className={cn(
          'h-9 rounded-lg border-slate-100 bg-white pr-3 pl-9 text-[10px]',
          inputClassName,
        )}
      />
    </div>
  );
}
