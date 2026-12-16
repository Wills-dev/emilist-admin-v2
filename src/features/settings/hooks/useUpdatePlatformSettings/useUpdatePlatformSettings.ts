'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { updatePlatformSettings } from '@/features/settings/services/updatePlatformSettings';
import type { UpdatePlatformSettings } from '@/features/settings/schemas/updatePlatformSettingsSchema';
export function useUpdatePlatformSettings() {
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
    mutationKey: ['settings-platform-update'],
    mutationFn: ({
      values,
      signal,
    }: {
      values: UpdatePlatformSettings;
      signal: AbortSignal;
    }) => updatePlatformSettings(values, signal),
    retry: false,
    onSuccess: async () => {
      await refresh();
      toast.success('Platform settings updated.');
    },
  });
  async function submit(values: UpdatePlatformSettings) {
    if (
      locked.current ||
      uncertain ||
      client.isMutating({ mutationKey: ['settings-platform-update'] }) > 0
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
          ? 'Sign in again to update platform settings.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to update platform settings.'
            : 'Unable to update platform settings. Check the configuration values and try again.'
      : undefined,
  };
}
