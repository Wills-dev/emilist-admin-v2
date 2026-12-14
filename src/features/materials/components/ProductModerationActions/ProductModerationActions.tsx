'use client';
import { useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import * as Dialog from '@radix-ui/react-dialog';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { Button } from '@/components/ui/Button/Button';
import { useProductModeration } from '@/features/materials/hooks/useProductModeration/useProductModeration';
import {
  productModerationSchema,
  type ProductModerationAction,
} from '@/features/materials/schemas/productModerationSchema';
export function ProductModerationActions({
  product,
  variant = 'menu',
  viewHref,
  links = [],
}: {
  product: { id?: string; name?: string; status?: string };
  variant?: 'menu' | 'buttons';
  viewHref?: string;
  links?: readonly { label: string; href: string }[];
}) {
  const [action, setAction] = useState<ProductModerationAction>();
  const state = useProductModeration(product.id);
  const mutating =
    useIsMutating({ mutationKey: ['product-moderation', product.id] }) > 0;
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ reason: string }>({ defaultValues: { reason: '' } });
  const pending = state.pending || isSubmitting;
  const status = product.status?.toLowerCase();
  const actions: ProductModerationAction[] =
    status === 'pending'
      ? ['list', 'delist']
      : status === 'listed' || status === 'active'
        ? ['delist']
        : status === 'delisted' || status === 'unlisted'
          ? ['list']
          : [];
  function close() {
    if (pending) return;
    setAction(undefined);
    reset();
  }
  return (
    <>
      <div className="flex items-center gap-2">
        {variant === 'menu' ? (
          <RecordActions
            name={product.name ?? product.id ?? 'product'}
            viewHref={viewHref}
            viewLabel="View Info"
            links={links}
            actions={[]}
            notice="Product actions"
            commands={actions.map((action) => ({
              label: action === 'list' ? 'List Product' : 'Delist Product',
              onSelect: () => {
                reset();
                setAction(action);
              },
              disabled: !product.id || mutating || state.uncertain,
            }))}
          />
        ) : (
          actions.map((action) => (
            <Button
              key={action}
              disabled={!product.id || mutating || state.uncertain}
              onClick={() => {
                reset();
                setAction(action);
              }}
              className="rounded-xl bg-emerald-500 text-xs text-white"
            >
              {action === 'list' ? 'List Item' : 'De-List Item'}
            </Button>
          ))
        )}
      </div>
      <Dialog.Root
        open={!!action}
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
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-lg font-semibold">
                {action === 'list' ? 'List Product' : 'Delist Product'}
              </Dialog.Title>
              <button
                type="button"
                aria-label="Close product action"
                disabled={pending}
                onClick={close}
                className="rounded p-1 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <X className="size-5" />
              </button>
            </div>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              {action === 'list'
                ? `List ${product.name ?? 'this product'} on the marketplace?`
                : `Delist ${product.name ?? 'this product'} from the marketplace.`}
            </Dialog.Description>
            <form
              onSubmit={handleSubmit(async (values) => {
                if (!action || pending || state.uncertain) return;
                const parsed = productModerationSchema.safeParse(values);
                if (
                  parsed.success &&
                  (await state.submit(action, parsed.data.reason))
                ) {
                  setAction(undefined);
                  reset();
                }
              })}
              className="mt-5 space-y-4"
            >
              {action === 'delist' && (
                <label className="block text-sm text-slate-600">
                  Reason (optional)
                  <textarea
                    {...register('reason', {
                      validate: (value) =>
                        productModerationSchema.safeParse({ reason: value })
                          .success || 'Keep the reason under 1,000 characters.',
                    })}
                    disabled={pending || state.uncertain}
                    maxLength={1000}
                    className="mt-2 h-36 w-full rounded-xl bg-neutral-100 p-3 focus-visible:outline-2 focus-visible:outline-emerald-600"
                  />
                </label>
              )}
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
                  onClick={close}
                  disabled={pending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={pending || state.uncertain || mutating}
                  className={
                    action === 'delist'
                      ? 'bg-rose-500 text-white'
                      : 'bg-emerald-500 text-white'
                  }
                >
                  {pending
                    ? 'Submitting…'
                    : action === 'list'
                      ? 'Confirm List'
                      : 'Delist Product'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
