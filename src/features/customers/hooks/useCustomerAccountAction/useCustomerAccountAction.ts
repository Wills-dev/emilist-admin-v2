'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { submitCustomerAccountAction } from '@/features/customers/services/submitCustomerAccountAction';
import type {
  CustomerAccountAction,
  CustomerAccountPayload,
} from '@/features/customers/schemas/customerAccountActionSchema';
type AccountRequest = {
  action: CustomerAccountAction;
  body: CustomerAccountPayload;
};
export function useCustomerAccountAction(id?: string) {
  const client = useQueryClient();
  const locked = useRef(false);
  const active = useRef<AbortController | null>(null);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => () => active.current?.abort(), []);
  async function refresh() {
    await Promise.all(
      ['customers', 'customer-summary'].map((domain) =>
        client.invalidateQueries({ queryKey: [domain] }),
      ),
    );
  }
  const mutation = useMutation({
    mutationKey: ['customer-account-action', id],
    mutationFn: ({
      values,
      signal,
    }: {
      values: AccountRequest;
      signal: AbortSignal;
    }) =>
      submitCustomerAccountAction(id ?? '', values.action, values.body, signal),
    retry: false,
    onSuccess: async (_data, { values }) => {
      if (!['password-reset', 'messages'].includes(values.action))
        await refresh();
      toast.success(
        values.action === 'messages'
          ? 'Customer message sent.'
          : values.action === 'password-reset'
            ? 'Password reset email requested.'
            : 'Customer account updated.',
      );
    },
  });
  async function submit(values: AccountRequest) {
    if (
      !id ||
      locked.current ||
      uncertain ||
      client.isMutating({ mutationKey: ['customer-account-action', id] }) > 0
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
          ? 'Sign in again to update this account.'
          : error instanceof ApiError && error.code === 'forbidden'
            ? 'You do not have permission to update this account.'
            : 'Unable to update this account. Check the account status and try again.'
      : undefined,
  };
}
