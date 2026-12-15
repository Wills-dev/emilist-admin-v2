'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { publishSpotlight } from '@/features/settings/services/publishSpotlight';
import type { PublishSpotlight } from '@/features/settings/schemas/publishSpotlightSchema';
export function usePublishSpotlight() {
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
    mutationKey: ['settings-spotlight-update'],
    mutationFn: ({
      values,
      signal,
    }: {
      values: PublishSpotlight;
      signal: AbortSignal;
    }) => publishSpotlight(values, signal),
    retry: false,
    onSuccess: async () => {
      await refresh();
      toast.success('Spotlight published.');
    },
  });
  async function submit(values: PublishSpotlight) {
    if (
      locked.current ||
      uncertain ||
      client.isMutating({ mutationKey: ['settings-spotlight-update'] }) > 0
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
          ? 'Sign in again to update spotlight.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to update spotlight.'
            : 'Unable to update spotlight. Check the customer selections and try again.'
      : undefined,
  };
}
