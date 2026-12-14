'use client';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDialogEscape } from '@/hooks/useDialogEscape/useDialogEscape';
import {
  orderReturnSchema,
  type OrderReturnBody,
} from '@/features/materials/schemas/orderReturnSchema';
import { listingDeListSchema } from '@/features/materials/schemas/listingDeListSchema';
import { MaterialProductThumbnail } from '@/features/materials/components/MaterialProductThumbnail/MaterialProductThumbnail';
import type { MaterialProduct } from '@/features/materials/types/materialTypes';
import { formatNaira } from '@/lib/format/formatNaira';
interface ActionSummary {
  name: string;
  merchant: string;
  image?: string;
  price: string;
  quantity: string;
  reference?: string;
}
interface ActionSubmission {
  submit: (body: OrderReturnBody) => Promise<boolean>;
  isPending: boolean;
  isComplete: boolean;
  isUncertain: boolean;
  error?: string;
}
export function MaterialActionDialog({
  product,
  variant,
  quantity = 0,
  unit = '',
  summary,
  submission,
  disabled = false,
}: {
  product?: MaterialProduct;
  variant: 'return' | 'delist';
  quantity?: number;
  unit?: string;
  summary?: ActionSummary;
  submission?: ActionSubmission;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const delist = variant === 'delist';
  const title = delist ? 'De-List Item' : 'Initiate Order Return';
  const reasonLabel = delist ? 'Reason for de-listing' : 'Reason for return';
  const reasonSchema = delist ? listingDeListSchema : orderReturnSchema;
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm<OrderReturnBody>({
    defaultValues: { reason: '' },
    mode: 'onChange',
  });
  const pending = isSubmitting || submission?.isPending;
  function changeOpen(next: boolean) {
    if (pending || (next && submission?.isComplete)) return;
    setOpen(next);
    if (!next) reset();
  }
  useDialogEscape(open, changeOpen);
  const display = summary ?? {
    name: product?.name ?? 'Product unavailable',
    merchant: product?.merchant ?? 'Merchant unavailable',
    price: product
      ? formatNaira(delist ? product.price : product.price * quantity)
      : '—',
    quantity: delist
      ? `${product?.stock ?? '—'} in stock`
      : `${quantity.toLocaleString('en-NG')} ${unit}`,
  };
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-disabled={submission?.isComplete || undefined}
          className="rounded-xl bg-[#20c46b] px-5 py-2 text-xs text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 motion-reduce:transition-none"
        >
          {submission?.isComplete
            ? 'Return Submitted'
            : delist
              ? 'De-List Item'
              : 'Initiate Return'}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-backdrop fixed inset-0 z-40 bg-black/25" />
        <Dialog.Content
          onPointerDownOutside={(event) => {
            if (pending) event.preventDefault();
          }}
          className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl outline-none motion-safe:animate-[overview-enter_200ms_ease-out] sm:p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-xl font-semibold text-[#4c554e]">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={pending}
                aria-label={
                  delist ? 'Close de-list dialog' : 'Close return dialog'
                }
                className="rounded p-1 text-neutral-500 transition-colors duration-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50 motion-reduce:transition-none"
              >
                <X className="size-5" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 border-b border-neutral-100 pb-4 text-sm leading-5 text-neutral-500">
            {delist
              ? 'Remove this product listing from the marketplace.'
              : 'Initiate a return of this order to the merchant per buyer’s request.'}
          </Dialog.Description>
          <div className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-neutral-200 bg-neutral-50 p-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <MaterialProductThumbnail
                name={display.name}
                src={display.image}
              />
              <div className="min-w-0">
                <p className="font-medium break-words text-slate-950">
                  {display.name}
                </p>
                <p className="mt-1 break-words text-neutral-500">
                  {display.merchant}{' '}
                  <span className="rounded-full bg-slate-100 px-1 text-[10px] text-neutral-500">
                    Merchant
                  </span>
                </p>
              </div>
            </div>
            <div className="ml-auto text-right">
              <p className="text-neutral-500 italic">
                {delist ? 'starts from' : 'costs'}{' '}
                <strong className="text-sm text-emerald-600 not-italic">
                  {display.price}
                  {delist && `/${unit.replace(/s$/, '')}`}
                </strong>
              </p>
              <p className="mt-1 text-neutral-500">
                {!delist && 'Quantity: '}
                {display.quantity}
              </p>
            </div>
          </div>
          {display.reference && (
            <p className="mb-3 text-[10px] break-all text-neutral-500">
              Order ID: {display.reference}
            </p>
          )}
          <form
            onSubmit={handleSubmit(async (values) => {
              if (
                !submission ||
                pending ||
                submission.isComplete ||
                submission.isUncertain
              )
                return;
              const parsed = reasonSchema.safeParse(values);
              if (parsed.success && (await submission.submit(parsed.data))) {
                setOpen(false);
                reset();
              }
            })}
            className="border-t border-neutral-100 pt-3"
          >
            <label htmlFor={`${id}-reason`} className="sr-only">
              {reasonLabel}
            </label>
            <textarea
              id={`${id}-reason`}
              placeholder="Please tell us why"
              maxLength={1000}
              disabled={pending || submission?.isComplete}
              aria-invalid={!!errors.reason}
              aria-describedby={
                [
                  errors.reason ? `${id}-reason-error` : '',
                  submission?.error ? `${id}-submit-error` : '',
                ]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              {...register('reason', {
                validate: (value) => {
                  const parsed = reasonSchema.safeParse({ reason: value });
                  return (
                    parsed.success ||
                    parsed.error.issues[0]?.message ||
                    'Enter a reason.'
                  );
                },
              })}
              className="h-48 w-full resize-y rounded-xl border-0 bg-[#eeeeee] p-3 text-sm text-neutral-700 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-60"
            />
            {errors.reason && (
              <p
                id={`${id}-reason-error`}
                role="alert"
                className="mt-2 text-xs text-rose-600"
              >
                {errors.reason.message}
              </p>
            )}
            {submission?.error && (
              <p
                id={`${id}-submit-error`}
                role="alert"
                className="mt-2 text-xs text-rose-600"
              >
                {submission.error}
              </p>
            )}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={pending}
                  className="rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-600 transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50 motion-reduce:transition-none"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={
                  !submission ||
                  !isValid ||
                  pending ||
                  submission.isComplete ||
                  submission.isUncertain
                }
                aria-busy={pending}
                className="rounded-lg bg-emerald-500 px-4 py-3 text-sm text-white transition-colors duration-200 hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                {pending ? 'Submitting…' : 'Submit'}
              </button>
            </div>
            {!submission && (
              <p
                role="note"
                className="mt-3 text-center text-[10px] text-slate-500"
              >
                Preview only. {delist ? 'De-listing' : 'Returns'} unavailable
                until backend integration.
              </p>
            )}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
