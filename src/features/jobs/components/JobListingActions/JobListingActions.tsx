'use client';
import { useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import * as Dialog from '@radix-ui/react-dialog';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { Button } from '@/components/ui/Button/Button';
import { useJobListingAction } from '@/features/jobs/hooks/useJobListingAction/useJobListingAction';
import {
  getJobListingActions,
  type JobListingTarget,
} from '@/features/jobs/helpers/getJobListingActions';
import {
  jobListingActionSchema,
  type JobListingAction,
} from '@/features/jobs/schemas/jobListingActionSchema';
export function JobListingActions({
  job,
  variant = 'menu',
  viewHref,
  links = [],
  otherActions = [],
}: {
  job: JobListingTarget;
  otherActions?: readonly string[];
  variant?: 'menu' | 'buttons';
  viewHref?: string;
  links?: readonly { label: string; href: string }[];
}) {
  const [action, setAction] = useState<JobListingAction>();
  const state = useJobListingAction(job.id);
  const mutating =
    useIsMutating({ mutationKey: ['job-listing-action', job.id] }) > 0;
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ reason: string }>({
    defaultValues: { reason: '' },
    shouldUnregister: true,
  });
  const pending = state.pending || isSubmitting;
  const actions = getJobListingActions(job);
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
            name={job.title ?? job.id ?? 'job'}
            viewHref={viewHref}
            viewLabel="View Job"
            links={links}
            actions={otherActions}
            notice="Job actions"
            commands={actions.map((action) => ({
              label:
                action === 'approve_listing'
                  ? 'Approve Listing'
                  : 'Remove Listing',
              onSelect: () => {
                reset();
                setAction(action);
              },
              disabled: !job.id || mutating || state.uncertain,
            }))}
          />
        ) : (
          actions.map((action) => (
            <Button
              key={action}
              disabled={!job.id || mutating || state.uncertain}
              onClick={() => {
                reset();
                setAction(action);
              }}
              className="rounded-xl bg-emerald-500 text-xs text-white"
            >
              {action === 'approve_listing'
                ? 'Approve Listing'
                : 'Remove Listing'}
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
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="text-lg font-semibold">
                {action === 'approve_listing'
                  ? 'Approve Listing'
                  : 'Remove Listing'}
              </Dialog.Title>
              <button
                type="button"
                aria-label="Close job action"
                disabled={pending}
                onClick={close}
                className="rounded p-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
              >
                <X className="size-5" />
              </button>
            </div>
            <Dialog.Description className="mt-2 text-sm text-slate-500">
              {action === 'approve_listing'
                ? `Approve ${job.title ?? 'this job'} on the marketplace?`
                : `Remove ${job.title ?? 'this job'} from the marketplace.`}
            </Dialog.Description>
            <form
              noValidate
              onSubmit={handleSubmit(async (values) => {
                if (!action || pending || state.uncertain) return;
                const parsed = jobListingActionSchema.safeParse(
                  action === 'approve_listing'
                    ? { action }
                    : { action, reason: values.reason },
                );
                if (parsed.success && (await state.submit(parsed.data))) {
                  setAction(undefined);
                  reset();
                }
              })}
              className="mt-5 space-y-4"
            >
              {action === 'remove_listing' && (
                <label className="block text-sm text-slate-600">
                  Reason
                  <textarea
                    {...register('reason', {
                      validate: (value) =>
                        jobListingActionSchema.safeParse({
                          action: 'remove_listing',
                          reason: value,
                        }).success ||
                        'Enter a reason of up to 1,000 characters.',
                    })}
                    disabled={pending || state.uncertain}
                    required
                    aria-invalid={!!errors.reason}
                    aria-describedby={
                      errors.reason ? 'job-listing-reason-error' : undefined
                    }
                    maxLength={1000}
                    className="mt-2 h-36 w-full rounded-xl bg-neutral-100 p-3 focus-visible:outline-2 focus-visible:outline-emerald-600"
                  />
                </label>
              )}
              {errors.reason && (
                <p
                  id="job-listing-reason-error"
                  role="alert"
                  className="text-xs text-rose-600"
                >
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
                  className="bg-emerald-500 text-white hover:bg-emerald-600"
                >
                  {pending
                    ? 'Submitting…'
                    : action === 'approve_listing'
                      ? 'Confirm Approval'
                      : 'Remove Listing'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
