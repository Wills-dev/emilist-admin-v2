'use client';
import { BackNavigation } from '@/components/molecules/BackNavigation/BackNavigation';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { TransactionReceipt } from '@/features/payments/components/TransactionReceipt/TransactionReceipt';
import type { Payment } from '@/features/payments/types/paymentTypes';
export function TransactionDetails({ payment }: { payment: Payment }) {
  const router = useRouter();
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        router.push(ROUTES.payments);
      }
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [router]);
  const link =
    'inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs text-neutral-500 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none';
  return (
    <main
      aria-label="Transaction details workspace"
      className="flex h-dvh max-h-dvh flex-col items-center overflow-y-auto overscroll-contain bg-[#e5e9e7] p-4 text-[#343b36] sm:p-8"
    >
      <div className="my-auto w-full max-w-lg shrink-0 py-4">
        <nav
          aria-label="Transaction navigation"
          className="mb-3 flex items-center justify-between gap-3"
        >
          <BackNavigation
            href={ROUTES.payments}
            label="Payments"
            className={link}
          />
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] text-emerald-700">
            Demo Mode
          </span>
          <Link
            href={ROUTES.payments}
            aria-label="Close transaction details"
            className="rounded-lg bg-white p-2 text-neutral-500 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
          >
            <X className="size-4" />
          </Link>
        </nav>
        <TransactionReceipt payment={{ ...payment, currency: 'NGN' }} />
      </div>
    </main>
  );
}
