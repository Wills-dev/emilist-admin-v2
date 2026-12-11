'use client';
import { TransactionReceipt } from '@/features/payments/components/TransactionReceipt/TransactionReceipt';
import { readPaymentDetails } from '@/features/payments/helpers/readPaymentDetails';
import { useDownloadPaymentPdf } from '@/features/payments/hooks/useDownloadPaymentPdf/useDownloadPaymentPdf';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useState } from 'react';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { useForm } from 'react-hook-form';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
import { usePaymentActions } from '@/features/payments/hooks/usePaymentActions/usePaymentActions';
import {
  withdrawalDecisionSchema,
  type WithdrawalDecision,
} from '@/features/payments/schemas/withdrawalDecisionSchema';
import type { LivePayment } from '@/features/payments/helpers/readPayments';
export function PaymentActions({
  row,
  withdrawal = false,
}: {
  row: LivePayment;
  withdrawal?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<WithdrawalDecision>();
  const state = usePaymentActions(row.id, open);
  const details = readPaymentDetails(state.details.data, row.id ?? '');
  const current = details?.row ?? row;
  const pdf = useDownloadPaymentPdf(row.id ?? '');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ reason: string }>({ defaultValues: { reason: '' } });
  const pending = state.pending || isSubmitting;
  const eligible =
    withdrawal && current.status?.toLowerCase() === 'pending' && !state.blocked;
  function close(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (!next) {
      reset();
      setAction(undefined);
    }
  }
  function show(next?: WithdrawalDecision) {
    setAction(next);
    reset();
    setOpen(true);
  }
  return (
    <>
      <RecordActions
        name={`${withdrawal ? 'withdrawal' : 'transaction'} ${row.transactionId ?? row.id ?? 'unavailable'}`}
        actions={[]}
        notice="Transaction actions"
        commands={[
          { label: 'View', onSelect: () => show(), disabled: !row.id },
          ...(!withdrawal
            ? [
                {
                  label: pdf.isPending ? 'Downloading…' : 'Download as PDF',
                  onSelect: pdf.download,
                  disabled: !row.id || pdf.isPending,
                },
              ]
            : []),
          ...(eligible
            ? [
                {
                  label: 'Approve',
                  onSelect: () => show('approve'),
                  disabled: !row.id,
                },
                {
                  label: 'Decline',
                  onSelect: () => show('decline'),
                  disabled: !row.id,
                },
              ]
            : []),
        ]}
      />
      <Dialog.Root open={open} onOpenChange={close}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/25" />
          <Dialog.Content
            onEscapeKeyDown={(event) => {
              if (pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (pending) event.preventDefault();
            }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[90dvh] max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-semibold">
                {action === 'approve'
                  ? 'Approve Withdrawal'
                  : action === 'decline'
                    ? 'Decline Withdrawal'
                    : 'Transaction Details'}
              </Dialog.Title>
              <button
                type="button"
                aria-label="Close payment dialog"
                disabled={pending}
                onClick={() => close(false)}
                className="rounded p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <X className="size-4" />
              </button>
            </div>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              {row.transactionId ?? row.id}
            </Dialog.Description>
            {state.details.isPending ? (
              <div
                role="status"
                aria-label="Loading transaction details"
                className="my-5 space-y-4"
              >
                <Skeleton className="mx-auto size-12 rounded-xl" />
                <Skeleton className="mx-auto h-8 w-32" />
                {Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} className="h-7 w-full" />
                ))}
              </div>
            ) : state.details.isError ? (
              <div role="alert" className="my-4">
                <p>Unable to load transaction details.</p>
                <Button
                  variant="outline"
                  onClick={() => void state.details.refetch()}
                >
                  Retry details
                </Button>
              </div>
            ) : details?.receipt ? (
              <TransactionReceipt
                payment={details.receipt}
                onDownload={pdf.download}
                downloading={pdf.isPending}
              />
            ) : (
              <p className="my-5 text-sm text-slate-500">
                Transaction information is unavailable.
              </p>
            )}
            {action ? (
              <form
                onSubmit={handleSubmit(async (values) => {
                  if (
                    !eligible ||
                    state.details.isError ||
                    state.details.isPending
                  )
                    return;
                  const parsed = withdrawalDecisionSchema.safeParse(values);
                  if (
                    parsed.success &&
                    (await state.submit(action, parsed.data.reason))
                  ) {
                    setOpen(false);
                    reset();
                    setAction(undefined);
                  }
                })}
                className="mt-4 space-y-3"
              >
                <label className="block text-sm">
                  Reason
                  <textarea
                    {...register('reason', {
                      validate: (value) => {
                        const parsed = withdrawalDecisionSchema.safeParse({
                          reason: value,
                        });
                        return (
                          parsed.success ||
                          parsed.error.issues[0]?.message ||
                          'Enter a reason.'
                        );
                      },
                    })}
                    disabled={pending || state.blocked}
                    maxLength={1000}
                    aria-invalid={!!errors.reason}
                    className="mt-2 min-h-32 w-full rounded-lg border border-slate-200 p-3"
                  />
                </label>
                {errors.reason && (
                  <p role="alert" className="text-xs text-rose-600">
                    {errors.reason.message}
                  </p>
                )}
                {state.error && (
                  <p role="alert" className="text-xs text-rose-600">
                    {state.error}
                  </p>
                )}
                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => close(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      pending ||
                      state.blocked ||
                      !eligible ||
                      state.details.isPending ||
                      state.details.isError
                    }
                    className={
                      action === 'decline'
                        ? 'bg-rose-500 text-white'
                        : 'bg-emerald-500 text-white'
                    }
                  >
                    {pending
                      ? 'Submitting…'
                      : action === 'approve'
                        ? 'Approve Withdrawal'
                        : 'Decline Withdrawal'}
                  </Button>
                </div>
              </form>
            ) : eligible ? (
              <div className="mt-4 flex justify-end gap-3">
                <Button variant="outline" onClick={() => setAction('decline')}>
                  Decline
                </Button>
                <Button onClick={() => setAction('approve')}>Approve</Button>
              </div>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
