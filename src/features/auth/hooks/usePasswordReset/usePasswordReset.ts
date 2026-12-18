'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { passwordReset } from '@/features/auth/services/passwordReset';
import type {
  PasswordResetAction,
  PasswordResetPayload,
} from '@/features/auth/schemas/passwordResetSchemas';
export function usePasswordReset() {
  const active = useRef<AbortController | null>(null);
  const values = useRef<{
    action: PasswordResetAction;
    payload: PasswordResetPayload;
  } | null>(null);
  const [error, setError] = useState<string>();
  const [blocked, setBlocked] = useState(false);
  useEffect(
    () => () => {
      active.current?.abort();
      values.current = null;
    },
    [],
  );
  const mutation = useMutation({
    mutationFn: async (signal: AbortSignal) => {
      const value = values.current;
      if (!value) return;
      return passwordReset(value.action, value.payload, signal);
    },
    retry: false,
    gcTime: 0,
  });
  async function submit(
    action: PasswordResetAction,
    payload: PasswordResetPayload,
  ) {
    if (active.current || blocked) return;
    const controller = new AbortController();
    active.current = controller;
    values.current = { action, payload };
    setError(undefined);
    try {
      return await mutation.mutateAsync(controller.signal);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'cancelled') return;
      const uncertain =
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server'].includes(error.code);
      if (uncertain) setBlocked(true);
      setError(
        uncertain
          ? 'The recovery result could not be confirmed. Reload before trying again.'
          : error.message,
      );
    } finally {
      active.current = null;
      values.current = null;
      mutation.reset();
    }
  }
  return { submit, pending: mutation.isPending, error, blocked };
}
