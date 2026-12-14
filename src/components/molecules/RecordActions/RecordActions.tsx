'use client';
import Link from 'next/link';
import { EllipsisVertical } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils/cn';
export function RecordActions({
  name,
  actions,
  viewHref,
  viewLabel,
  onView,
  links = [],
  notice = 'Requires backend integration',
  portal = true,
  commands = [],
}: {
  name: string;
  actions: readonly string[];
  viewHref?: string;
  viewLabel?: string;
  onView?: () => void;
  links?: readonly { label: string; href: string }[];
  notice?: string;
  portal?: boolean;
  commands?: readonly {
    label: string;
    onSelect: () => void;
    disabled?: boolean;
  }[];
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const [position, setPosition] = useState<{
    left: number;
    top?: number;
    bottom?: number;
    maxHeight: number;
  } | null>(null);
  const portalOpen = portal && position !== null;
  useEffect(() => {
    if (!portalOpen) return;
    menuRef.current
      ?.querySelector<HTMLElement>('a, button:not(:disabled)')
      ?.focus({ preventScroll: true });
    function close(event?: Event) {
      if (
        event?.target instanceof Node &&
        menuRef.current?.contains(event.target)
      )
        return;
      if (detailsRef.current) detailsRef.current.open = false;
      setPosition(null);
    }
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !detailsRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      )
        close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close();
        detailsRef.current?.querySelector('summary')?.focus();
      }
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [portalOpen]);
  const menu = (
    <div
      ref={menuRef}
      id={menuId}
      className={cn(
        'w-48 rounded-lg border border-slate-100 bg-white p-2 shadow-lg motion-safe:animate-[overview-enter_200ms_ease-out]',
        portal ? 'fixed z-50 overflow-y-auto' : 'absolute top-0 right-9 z-10',
      )}
      // Viewport coordinates are needed to escape the table's overflow clipping.
      style={portal && position ? position : undefined}
      onClick={(event) => {
        if (
          portal &&
          event.target instanceof Element &&
          event.target.closest('a, button:not(:disabled)')
        ) {
          if (detailsRef.current) detailsRef.current.open = false;
          setPosition(null);
        }
      }}
    >
      <p className="px-2 py-1 text-[10px] text-slate-500">{notice}</p>
      {viewHref && (
        <Link
          href={viewHref}
          className="block rounded px-2 py-2 text-xs text-slate-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
        >
          {viewLabel || 'View'}
        </Link>
      )}
      {!viewHref && onView && (
        <button
          type="button"
          onClick={onView}
          className="block w-full rounded px-2 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
        >
          {viewLabel || 'View'}
        </button>
      )}
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="block rounded px-2 py-2 text-xs text-slate-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
        >
          {link.label}
        </Link>
      ))}
      {commands.map((command) => (
        <button
          key={command.label}
          type="button"
          disabled={command.disabled}
          onClick={command.onSelect}
          className="block w-full rounded px-2 py-2 text-left text-xs text-slate-700 transition-colors duration-200 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:text-slate-400 motion-reduce:transition-none"
        >
          {command.label}
        </button>
      ))}
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          disabled
          className="block w-full px-2 py-2 text-left text-xs text-slate-400 transition-colors duration-200 motion-reduce:transition-none"
        >
          {action} — unavailable
        </button>
      ))}
    </div>
  );
  return (
    <details
      ref={detailsRef}
      onToggle={(event) => {
        if (!portal) return;
        if (!event.currentTarget.open) {
          setPosition(null);
          return;
        }
        const rect = event.currentTarget
          .querySelector('summary')
          ?.getBoundingClientRect();
        if (!rect) return;
        const below = window.innerHeight - rect.bottom - 8;
        const above = rect.top - 8;
        const row = event.currentTarget.closest('tr');
        const rows = row?.parentElement?.children;
        const nearEnd =
          !!row && !!rows && Array.from(rows).indexOf(row) >= rows.length - 2;
        const openUp = above > 0 && (nearEnd || (below < 200 && above > below));
        setPosition({
          left: Math.max(
            8,
            Math.min(rect.right - 192, window.innerWidth - 200),
          ),
          ...(!openUp
            ? {
                top: rect.bottom + 4,
                maxHeight: Math.max(48, Math.min(320, below - 4)),
              }
            : {
                bottom: window.innerHeight - rect.top + 4,
                maxHeight: Math.max(48, Math.min(320, above - 4)),
              }),
        });
      }}
      className="group relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false;
          setPosition(null);
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        aria-label={`Actions for ${name}`}
        aria-controls={portal ? menuId : undefined}
        className="flex size-8 cursor-pointer list-none items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none [&::-webkit-details-marker]:hidden"
      >
        <EllipsisVertical className="size-4" />
      </summary>
      {portal ? portalOpen && createPortal(menu, document.body) : menu}
    </details>
  );
}
