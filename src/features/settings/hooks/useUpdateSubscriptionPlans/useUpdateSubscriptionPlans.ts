'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { updateSubscriptionPlans } from '@/features/settings/services/updateSubscriptionPlans';
import type { UpdateSubscriptionPlans } from '@/features/settings/schemas/updateSubscriptionPlansSchema';
export function useUpdateSubscriptionPlans() {
  const client = useQueryClient();
  const locked = useRef(false);
  const active = useRef<AbortController | null>(null);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => () => active.current?.abort(), []);
  async function refresh() {
    await Promise.all(
      ['settings', 'customers'].map((domain) =>
        client.invalidateQueries({ queryKey: [domain] }),
      ),
    );
  }
  const mutation = useMutation({
    mutationKey: ['settings-subscription-update'],
    mutationFn: ({
      values,
      signal,
    }: {
      values: UpdateSubscriptionPlans;
      signal: AbortSignal;
    }) => updateSubscriptionPlans(values, signal),
    retry: false,
    onSuccess: async () => {
      await refresh();
      toast.success('Subscription plans updated.');
    },
  });
  async function submit(values: UpdateSubscriptionPlans) {
    if (
      locked.current ||
      uncertain ||
      client.isMutating({ mutationKey: ['settings-subscription-update'] }) > 0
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
          ? 'Sign in again to update subscription plans.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to update subscription plans.'
            : 'Unable to update subscription plans. Check the plan values and try again.'
      : undefined,
  };
}
