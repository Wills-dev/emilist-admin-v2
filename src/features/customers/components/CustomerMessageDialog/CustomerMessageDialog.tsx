'use client';
import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useForm } from 'react-hook-form';
import { useIsMutating } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Input } from '@/components/ui/Input/Input';
import {
  customerMessageSchema,
  type CustomerMessage,
} from '@/features/customers/schemas/customerAccountActionSchema';
import { useCustomerAccountAction } from '@/features/customers/hooks/useCustomerAccountAction/useCustomerAccountAction';
export function CustomerMessageDialog({
  customer,
}: {
  customer: { id: string; fullName?: string; email?: string };
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useCustomerAccountAction(customer.id);
  const mutating =
    useIsMutating({ mutationKey: ['customer-account-action', customer.id] }) >
    0;
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerMessage>({ defaultValues: { subject: '', message: '' } });
  const pending = state.pending || isSubmitting;
  function close() {
    if (!pending) setOpen(false);
  }
  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        className="rounded-xl text-[11px]"
        disabled={mutating || state.uncertain}
        onClick={() => setOpen(true)}
      >
        Send Message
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
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
            onEscapeKeyDown={(event) => {
              if (pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (pending) event.preventDefault();
            }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-lg font-semibold">
                Send Message
              </Dialog.Title>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close customer message"
                onClick={close}
                disabled={pending}
              >
                <X />
              </Button>
            </div>
            <Dialog.Description className="mt-2 text-sm leading-6 text-slate-500">
              Send an in-app notification and email to{' '}
              {customer.fullName || 'this customer'}
              {customer.email ? ` (${customer.email})` : ''}.
            </Dialog.Description>
            <form
              noValidate
              className="mt-5 space-y-4"
              onSubmit={handleSubmit(async (values) => {
                const payload = customerMessageSchema.safeParse(values);
                if (
                  payload.success &&
                  (await state.submit({
                    action: 'messages',
                    body: payload.data,
                  }))
                ) {
                  reset();
                  setOpen(false);
                }
              })}
            >
              <fieldset
                disabled={pending || state.uncertain}
                className="space-y-4 disabled:opacity-60"
              >
                <label className="block text-sm text-slate-600">
                  Subject
                  <Input
                    {...register('subject', {
                      validate: (value) =>
                        customerMessageSchema.shape.subject.safeParse(value)
                          .success ||
                        'Enter a subject of up to 200 characters.',
                    })}
                    maxLength={200}
                    aria-invalid={!!errors.subject}
                    aria-describedby={
                      errors.subject
                        ? 'customer-message-subject-error'
                        : undefined
                    }
                    className="mt-2 h-10"
                  />
                </label>
                {errors.subject && (
                  <p
                    id="customer-message-subject-error"
                    role="alert"
                    className="text-xs text-rose-600"
                  >
                    {errors.subject.message}
                  </p>
                )}
                <label className="block text-sm text-slate-600">
                  Message
                  <textarea
                    {...register('message', {
                      validate: (value) =>
                        customerMessageSchema.shape.message.safeParse(value)
                          .success ||
                        'Enter a message of up to 1,000 characters.',
                    })}
                    maxLength={1000}
                    aria-invalid={!!errors.message}
                    aria-describedby={
                      errors.message ? 'customer-message-body-error' : undefined
                    }
                    className="mt-2 h-40 w-full resize-y rounded-xl bg-neutral-100 p-3 outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </label>
                {errors.message && (
                  <p
                    id="customer-message-body-error"
                    role="alert"
                    className="text-xs text-rose-600"
                  >
                    {errors.message.message}
                  </p>
                )}
              </fieldset>
              {state.error && (
                <p role="alert" className="text-sm text-rose-600">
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
                  {pending ? 'Sending…' : 'Send Message'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
