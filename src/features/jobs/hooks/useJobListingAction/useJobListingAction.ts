'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { submitJobListingAction } from '@/features/jobs/services/submitJobListingAction';
import type { JobListingActionRequest } from '@/features/jobs/schemas/jobListingActionSchema';
export function useJobListingAction(id?: string) {
  const client = useQueryClient();
  const locked = useRef(false);
  const active = useRef<AbortController | null>(null);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => () => active.current?.abort(), []);
  async function refresh() {
    await Promise.all(
      ['jobs', 'job-summary', 'customers'].map((domain) =>
        client.invalidateQueries({ queryKey: [domain] }),
      ),
    );
  }
  const mutation = useMutation({
    mutationKey: ['job-listing-action', id],
    mutationFn: ({
      values,
      signal,
    }: {
      values: JobListingActionRequest;
      signal: AbortSignal;
    }) => submitJobListingAction(id ?? '', values, signal),
    retry: false,
    onSuccess: async () => {
      await refresh();
      toast.success('Job listing updated.');
    },
  });
  async function submit(values: JobListingActionRequest) {
    if (
      !id ||
      locked.current ||
      uncertain ||
      client.isMutating({ mutationKey: ['job-listing-action', id] }) > 0
    )
      return false;
    locked.current = true;
    const controller = new AbortController();
    active.current = controller;
    try {
      await mutation.mutateAsync({ values, signal: controller.signal });
      locked.current = false;
      return true;
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server', 'cancelled'].includes(error.code)
      )
        setUncertain(true);
      else {
        locked.current = false;
        if (error.status === 409) await refresh();
      }
      return false;
    } finally {
      active.current = null;
    }
  }
  const error = mutation.error;
  return {
    submit,
    pending: mutation.isPending,
    uncertain,
    error: error
      ? uncertain
        ? 'The result could not be confirmed. Reload before trying again.'
        : error instanceof ApiError && error.code === 'unauthorized'
          ? 'Sign in again to update this job.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to update this job.'
            : 'Unable to update this listing. Check the job status and try again.'
      : undefined,
  };
}
