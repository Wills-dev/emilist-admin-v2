'use client';
import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useForm } from 'react-hook-form';
import { useIsMutating } from '@tanstack/react-query';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Input } from '@/components/ui/Input/Input';
import { useUpdateSubscriptionPlans } from '@/features/settings/hooks/useUpdateSubscriptionPlans/useUpdateSubscriptionPlans';
import type { SettingsPresentation } from '@/features/settings/helpers/readSettings';
export function EditSubscriptionPlans({
  plans,
  allowed,
}: {
  plans: SettingsPresentation['plans'];
  allowed: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useUpdateSubscriptionPlans();
  const mutating =
    useIsMutating({ mutationKey: ['settings-subscription-update'] }) > 0;
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{
    plans: { name: string; price: string; isActive: boolean }[];
  }>();
  const pending = state.pending || isSubmitting;
  const ready =
    plans.length > 0 &&
    plans.every(
      (plan) =>
        plan.name !== '—' &&
        plan.price !== undefined &&
        plan.isActive !== undefined,
    );
  function close() {
    if (!pending) setOpen(false);
  }
  return (
    <>
      <Button
        ref={trigger}
        disabled={!ready || mutating || state.uncertain}
        title={!ready ? 'Subscription plan data is still loading.' : undefined}
        className="h-8 text-xs"
        onClick={() => {
          if (!allowed) {
            toast.error('Only super admins can edit subscription plans.');
            return;
          }
          reset({
            plans: plans.map((plan) => ({
              name: plan.name,
              price: plan.price!.toLocaleString('en-NG', {
                maximumFractionDigits: 20,
              }),
              isActive: plan.isActive!,
            })),
          });
          setOpen(true);
        }}
      >
        Edit Prices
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
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-xl font-semibold">
                Change Subscription Amount
              </Dialog.Title>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Close subscription editor"
                disabled={pending}
                onClick={close}
              >
                <X />
              </Button>
            </div>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              Update plan prices and availability.
            </Dialog.Description>
            <form
              noValidate
              className="mt-5 space-y-5"
              onSubmit={handleSubmit(async (values) => {
                if (!allowed) {
                  toast.error('Only super admins can edit subscription plans.');
                  return;
                }
                const payload = {
                  plans: values.plans.map((plan) => ({
                    name: plan.name,
                    price: Number(plan.price.replaceAll(',', '')),
                    isActive: plan.isActive,
                  })),
                };
                if (await state.submit(payload)) setOpen(false);
              })}
            >
              <fieldset
                disabled={pending || state.uncertain}
                className="grid gap-5 disabled:opacity-60 sm:grid-cols-2"
              >
                {plans.map((plan, index) => (
                  <div key={plan.id} className="space-y-3">
                    <label className="block text-xs text-neutral-600">
                      {plan.name} Plan
                      <Input
                        {...register(`plans.${index}.price`, {
                          validate: (value) =>
                            (/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(
                              value.trim(),
                            ) &&
                              Number.isFinite(
                                Number(value.replaceAll(',', '')),
                              )) ||
                            'Enter a valid nonnegative amount.',
                        })}
                        inputMode="decimal"
                        aria-invalid={!!errors.plans?.[index]?.price}
                        className="mt-2 h-9"
                      />
                    </label>
                    {errors.plans?.[index]?.price && (
                      <p role="alert" className="text-xs text-rose-600">
                        {errors.plans[index]?.price?.message}
                      </p>
                    )}
                    <input type="hidden" {...register(`plans.${index}.name`)} />
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        {...register(`plans.${index}.isActive`)}
                        className="size-4 accent-emerald-500 focus-visible:outline-2 focus-visible:outline-emerald-600"
                      />
                      {plan.name} available
                    </label>
                  </div>
                ))}
              </fieldset>
              {!allowed && (
                <p className="text-xs text-slate-500">
                  Saving requires super admin access. Your permissions are
                  verified when you save.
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
                  disabled={pending || mutating || state.uncertain}
                >
                  {pending ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
