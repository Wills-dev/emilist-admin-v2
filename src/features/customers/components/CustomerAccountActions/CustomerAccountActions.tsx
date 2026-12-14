'use client';
import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useIsMutating } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { DatePicker } from '@/components/molecules/DatePicker/DatePicker';
import { useCustomerAccountAction } from '@/features/customers/hooks/useCustomerAccountAction/useCustomerAccountAction';
import {
  customerSuspensionSchema,
  customerReactivationSchema,
} from '@/features/customers/schemas/customerAccountActionSchema';
export function CustomerAccountActions({
  customer,
}: {
  customer: { id: string; fullName?: string; status?: string };
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useCustomerAccountAction(customer.id);
  const mutating =
    useIsMutating({ mutationKey: ['customer-account-action', customer.id] }) >
    0;
  const reactivate = customer.status?.toLowerCase() === 'suspended';
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<{
    type: 'temporary' | 'permanent';
    reason: string;
    context: string;
    expiry: string;
  }>({
    defaultValues: { type: 'temporary', reason: '', context: '', expiry: '' },
    shouldUnregister: true,
  });
  const type = useWatch({ control, name: 'type' });
  const pending = state.pending || isSubmitting;
  function close() {
    if (pending) return;
    setOpen(false);
    reset();
  }
  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        disabled={!customer.status || mutating || state.uncertain}
        onClick={() => {
          reset();
          setOpen(true);
        }}
        className={
          reactivate
            ? 'rounded-xl text-xs text-emerald-700 hover:bg-emerald-50'
            : 'rounded-xl border-rose-100 bg-rose-50 text-xs text-rose-500 hover:bg-rose-100'
        }
      >
        {reactivate ? 'Reactivate Account' : 'Suspend Account'}
      </Button>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/25" />
          <Dialog.Content
            onEscapeKeyDown={(event) => {
              if (pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (pending) event.preventDefault();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-lg font-semibold">
                {reactivate ? 'Reactivate Account' : 'Suspend Account'}
              </Dialog.Title>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Close account action"
                disabled={pending}
                onClick={close}
              >
                <X />
              </Button>
            </div>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              {reactivate ? 'Restore access for' : 'Suspend access for'}{' '}
              {customer.fullName || 'this customer'}.
            </Dialog.Description>
            <form
              noValidate
              className="mt-5 space-y-4"
              onSubmit={handleSubmit(async (values) => {
                const expiresAt =
                  values.type === 'temporary' && values.expiry
                    ? /^\d{4}-\d{2}-\d{2}$/.test(values.expiry) &&
                      Number.isFinite(Date.parse(values.expiry)) &&
                      new Date(values.expiry).toISOString().slice(0, 10) ===
                        values.expiry
                      ? `${values.expiry}T00:00:00.000Z`
                      : 'invalid'
                    : undefined;
                const payload = reactivate
                  ? customerReactivationSchema.safeParse({
                      reason: values.reason,
                    })
                  : customerSuspensionSchema.safeParse({
                      type: values.type,
                      reason: values.reason,
                      context: values.context,
                      ...(expiresAt ? { expiresAt } : {}),
                    });
                if (!payload.success) {
                  for (const issue of payload.error.issues) {
                    const key = issue.path[0];
                    if (key === 'expiresAt')
                      setError('expiry', {
                        message: 'Enter a valid expiry date.',
                      });
                    else if (
                      key === 'reason' ||
                      key === 'context' ||
                      key === 'type'
                    )
                      setError(key, { message: issue.message });
                  }
                  return;
                }
                if (
                  await state.submit({
                    action: reactivate ? 'reactivate' : 'suspensions',
                    body: payload.data,
                  })
                ) {
                  setOpen(false);
                  reset();
                }
              })}
            >
              <fieldset
                disabled={pending || state.uncertain}
                className="space-y-4 disabled:opacity-60"
              >
                {!reactivate && (
                  <>
                    <label className="block text-sm text-slate-600">
                      Suspension type
                      <select
                        {...register('type')}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                      >
                        <option value="temporary">Temporary</option>
                        <option value="permanent">Permanent</option>
                      </select>
                    </label>
                    <label className="block text-sm text-slate-600">
                      Reason
                      <select
                        {...register('reason')}
                        aria-invalid={!!errors.reason}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                      >
                        <option value="">Select reason</option>
                        {[
                          'Policy Violation',
                          'Suspicious Activity',
                          'Fraudulent Activity',
                          'Abusive Behavior',
                          'Spam',
                          'Customer Request',
                          'Account Review',
                          'Other',
                        ].map((reason) => (
                          <option key={reason} value={reason}>
                            {reason}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                {reactivate && (
                  <label className="block text-sm text-slate-600">
                    Reason
                    <textarea
                      {...register('reason')}
                      aria-invalid={!!errors.reason}
                      maxLength={1000}
                      className="mt-2 h-28 w-full rounded-lg bg-neutral-100 p-3 outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </label>
                )}
                {errors.reason && (
                  <p role="alert" className="text-xs text-rose-600">
                    {errors.reason.message}
                  </p>
                )}
                {!reactivate && (
                  <>
                    <label className="block text-sm text-slate-600">
                      Supporting context
                      <textarea
                        {...register('context')}
                        aria-invalid={!!errors.context}
                        maxLength={1000}
                        className="mt-2 h-28 w-full rounded-lg bg-neutral-100 p-3 outline-none focus:ring-2 focus:ring-emerald-600/30"
                      />
                    </label>
                    {errors.context && (
                      <p role="alert" className="text-xs text-rose-600">
                        {errors.context.message}
                      </p>
                    )}
                    {type === 'temporary' && (
                      <Controller
                        name="expiry"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            label="Expiry date (optional)"
                            value={field.value ?? ''}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            invalid={!!errors.expiry}
                          />
                        )}
                      />
                    )}{' '}
                    {errors.expiry && (
                      <p role="alert" className="text-xs text-rose-600">
                        {errors.expiry.message}
                      </p>
                    )}
                  </>
                )}
              </fieldset>
              {state.error && (
                <p role="alert" className="text-xs text-rose-600">
                  {state.error}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={close}
                  disabled={pending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={pending || mutating || state.uncertain}
                >
                  {pending
                    ? 'Submitting…'
                    : reactivate
                      ? 'Reactivate Account'
                      : 'Suspend Account'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
