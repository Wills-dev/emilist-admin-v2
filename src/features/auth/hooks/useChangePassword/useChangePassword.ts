'use client';
import { useRef, useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { changePassword } from '@/features/auth/services/changePassword';
import type { ChangePasswordRequest } from '@/features/auth/schemas/changePasswordRequestSchema';
import { ApiError } from '@/lib/api/apiError';
export function useChangePassword() {
  const active = useRef<AbortController | null>(null);
  const values = useRef<ChangePasswordRequest | null>(null);
  const [error, setError] = useState<string>();
  const [blocked, setBlocked] = useState(false);
  useEffect(
    () => () => {
      active.current?.abort();
      values.current = null;
    },
    [],
  );
  // Passwords stay out of TanStack mutation variables and persisted UI state.
  const mutation = useMutation({
    mutationFn: async (signal: AbortSignal) => {
      if (!values.current) return;
      await changePassword(values.current, signal);
    },
    retry: false,
    gcTime: 0,
  });
  async function submit(payload: ChangePasswordRequest) {
    if (active.current || blocked) return false;
    const controller = new AbortController();
    active.current = controller;
    values.current = payload;
    setError(undefined);
    try {
      await mutation.mutateAsync(controller.signal);
      setBlocked(true);
      toast.success('Password updated.');
      return true;
    } catch (error) {
      const uncertain =
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server', 'cancelled'].includes(error.code);
      if (uncertain) setBlocked(true);
      setError(
        uncertain
          ? 'The result could not be confirmed. Reload before trying again.'
          : error instanceof ApiError && error.code === 'unauthorized'
            ? 'Your session is unavailable. Sign in again.'
            : error instanceof ApiError && error.code === 'forbidden'
              ? 'You do not have permission to change this password.'
              : 'Unable to change your password. Check the fields and try again.',
      );
      return false;
    } finally {
      values.current = null;
      active.current = null;
      mutation.reset();
    }
  }
  return { submit, pending: mutation.isPending, error, blocked };
}
