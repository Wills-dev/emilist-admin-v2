'use client';
import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useIsMutating } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button/Button';
import { SearchInput } from '@/components/molecules/SearchInput/SearchInput';
import { SettingsSection } from '@/features/settings/components/SettingsSection/SettingsSection';
import { LiveSpotlightCandidates } from '@/features/settings/components/LiveSpotlightCandidates/LiveSpotlightCandidates';
import { usePublishSpotlight } from '@/features/settings/hooks/usePublishSpotlight/usePublishSpotlight';
import {
  publishSpotlightSchema,
  type PublishSpotlight,
} from '@/features/settings/schemas/publishSpotlightSchema';
import type { SettingsPresentation } from '@/features/settings/helpers/readSettings';
export function LiveSpotlightSettings({
  data,
  allowed,
  search,
  onSearch,
}: {
  data: SettingsPresentation;
  allowed: boolean;
  search: string;
  onSearch: (value: string) => void;
}) {
  const [draft, setDraft] = useState<Partial<PublishSpotlight>>({});
  const [confirmation, setConfirmation] = useState<{
    values: PublishSpotlight;
    expert: string;
    merchant: string;
  }>();
  const trigger = useRef<HTMLButtonElement>(null);
  const state = usePublishSpotlight();
  const mutating =
    useIsMutating({ mutationKey: ['settings-spotlight-update'] }) > 0;
  const selected = {
    expertUserId: draft.expertUserId ?? data.expertUserId ?? '',
    merchantUserId: draft.merchantUserId ?? data.merchantUserId ?? '',
  };
  // Keep selected names when a subsequent server search removes their cards.
  const names = useRef<Record<string, string>>({});
  function choose(category: 'expert' | 'merchant', id: string) {
    if (!allowed) {
      toast.error('Only super admins can publish spotlight customers.');
      return;
    }
    const candidate = data.candidates.find(
      (row) => row.id === id && row[category],
    );
    if (!candidate) return;
    names.current[id] = candidate.name;
    setDraft((current) => ({
      ...current,
      [category === 'expert' ? 'expertUserId' : 'merchantUserId']: id,
    }));
  }
  function close() {
    if (!state.pending) setConfirmation(undefined);
  }
  return (
    <>
      <SettingsSection
        title="Spotlight Customers of the Week"
        description="Select the best service providers and merchants on the platform"
        action={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <SearchInput
              label="Search spotlight candidates"
              value={search}
              onSearch={onSearch}
              placeholder="Search name, ID, username"
              className="w-full sm:w-52"
            />
            <Button
              ref={trigger}
              disabled={mutating || state.uncertain}
              className="h-9 text-xs"
              onClick={() => {
                if (!allowed) {
                  toast.error(
                    'Only super admins can publish spotlight customers.',
                  );
                  return;
                }
                const parsed = publishSpotlightSchema.safeParse(selected);
                if (!parsed.success) {
                  toast.error(
                    'Select one expert and one merchant before publishing.',
                  );
                  return;
                }
                const name = (id: string) =>
                  data.candidates.find((row) => row.id === id)?.name ??
                  names.current[id] ??
                  id;
                setConfirmation({
                  values: parsed.data,
                  expert: name(parsed.data.expertUserId),
                  merchant: name(parsed.data.merchantUserId),
                });
              }}
            >
              Publish
            </Button>
          </div>
        }
      >
        <LiveSpotlightCandidates
          data={data}
          selected={selected}
          onSelect={choose}
          disabled={mutating || state.uncertain}
        />
      </SettingsSection>
      <Dialog.Root
        open={!!confirmation}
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
            <Dialog.Title className="text-lg font-semibold">
              Publish Spotlight Customers
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              Publish these customers as the expert and merchant of the week?
            </Dialog.Description>
            <dl className="my-5 space-y-3 rounded-lg bg-neutral-50 p-3 text-sm">
              <dt className="text-slate-500">Expert</dt>
              <dd>{confirmation?.expert}</dd>
              <dt className="text-slate-500">Merchant</dt>
              <dd>{confirmation?.merchant}</dd>
            </dl>
            {state.error && (
              <p role="alert" className="mb-4 text-xs text-rose-600">
                {state.error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                disabled={state.pending}
                onClick={close}
              >
                Cancel
              </Button>
              <Button
                disabled={state.pending || mutating || state.uncertain}
                onClick={async () => {
                  if (!allowed) {
                    toast.error(
                      'Only super admins can publish spotlight customers.',
                    );
                    return;
                  }
                  if (
                    confirmation &&
                    (await state.submit(confirmation.values))
                  ) {
                    setConfirmation(undefined);
                    setDraft({});
                  }
                }}
              >
                {state.pending ? 'Publishing…' : 'Confirm Publish'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
