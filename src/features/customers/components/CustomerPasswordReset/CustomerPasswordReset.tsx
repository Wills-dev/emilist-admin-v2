'use client';
import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useIsMutating } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { useCustomerAccountAction } from '@/features/customers/hooks/useCustomerAccountAction/useCustomerAccountAction';
export function CustomerPasswordReset({
  customer,
}: {
  customer: { id: string; fullName?: string; email?: string };
}) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useCustomerAccountAction(customer.id);
  const mutating =
    useIsMutating({ mutationKey: ['customer-account-action', customer.id] }) >
    0;
  function close() {
    if (!state.pending) setOpen(false);
  }
  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        className="rounded-xl text-[11px]"
        disabled={mutating || state.uncertain || sent}
        onClick={() => setOpen(true)}
      >
        Trigger Password Reset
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
              if (state.pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (state.pending) event.preventDefault();
            }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 rounded-2xl bg-white p-5 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-lg font-semibold">
                Send Password Reset
              </Dialog.Title>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close password reset"
                disabled={state.pending}
                onClick={close}
              >
                <X />
              </Button>
            </div>
            <Dialog.Description className="mt-3 text-sm leading-6 text-slate-500">
              Send a one-time password reset link to{' '}
              {customer.fullName || 'this customer'}
              {customer.email ? ` (${customer.email})` : ''}? The link expires
              in 30 minutes.
            </Dialog.Description>
            {state.error && (
              <p role="alert" className="mt-4 text-sm text-rose-600">
                {state.error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                disabled={state.pending}
                onClick={close}
              >
                Cancel
              </Button>
              <Button
                disabled={state.pending || mutating || state.uncertain || sent}
                onClick={async () => {
                  if (
                    await state.submit({ action: 'password-reset', body: {} })
                  ) {
                    setSent(true);
                    setOpen(false);
                  }
                }}
              >
                {state.pending ? 'Sending…' : 'Send Reset Link'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {sent && (
        <span role="status" className="self-center text-xs text-emerald-700">
          Reset email requested.
        </span>
      )}
    </>
  );
}
