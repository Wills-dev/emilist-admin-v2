'use client';
import { useState, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { toast } from 'sonner';
import { useIsMutating } from '@tanstack/react-query';
import { useCreateAdmin } from '@/features/settings/hooks/useCreateAdmin/useCreateAdmin';
import { Button } from '@/components/ui/Button/Button';
import { ActionDialog } from '@/components/molecules/ActionDialog/ActionDialog';
import { InviteAdminForm } from '@/features/settings/components/InviteAdminForm/InviteAdminForm';
export function InviteAdminDialog({
  live = false,
  allowed = false,
}: {
  live?: boolean;
  allowed?: boolean;
}) {
  if (live) return <LiveInviteAdminDialog allowed={allowed} />;
  return (
    <ActionDialog
      title="Invite New Admin"
      width="sm"
      trigger={
        <button
          type="button"
          className="rounded-lg bg-[#20c46b] px-3 py-2 text-xs text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
        >
          + Invite new admin
        </button>
      }
      confirmLabel="Invite Admin"
    >
      <InviteAdminForm />
    </ActionDialog>
  );
}

function LiveInviteAdminDialog({ allowed }: { allowed: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useCreateAdmin();
  const mutating =
    useIsMutating({ mutationKey: ['settings-create-admin'] }) > 0;
  function close() {
    if (!state.pending) setOpen(false);
  }
  return (
    <>
      <Button
        ref={trigger}
        disabled={mutating || state.uncertain}
        className="h-auto rounded-lg px-3 py-2 text-xs"
        onClick={() => {
          if (!allowed) {
            toast.error('Only super admins can invite administrators.');
            return;
          }
          setOpen(true);
        }}
      >
        + Invite new admin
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
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <Dialog.Title className="text-xl font-semibold">
              Invite New Admin
            </Dialog.Title>
            <Dialog.Description className="mt-2 mb-5 text-sm text-slate-500">
              Send an administrator invitation.
            </Dialog.Description>
            <InviteAdminForm
              pending={state.pending}
              blocked={state.uncertain}
              error={state.error}
              allowed={allowed}
              onCancel={close}
              onInvite={async (values) => {
                if (!allowed) {
                  toast.error('Only super admins can invite administrators.');
                  return false;
                }
                const success = await state.submit(values);
                if (success) setOpen(false);
                return success;
              }}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
