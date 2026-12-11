'use client';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { initiateOrderReturn } from '@/features/materials/services/initiateOrderReturn';
import type { OrderReturnBody } from '@/features/materials/schemas/orderReturnSchema';
export function useInitiateOrderReturn(orderId: string) {
  const client = useQueryClient();
  const active = useRef(false);
  const complete = useRef(false);
  const uncertain = useRef(false);
  const [isUncertain, setUncertain] = useState(false);
  const mutation = useMutation({
    mutationFn: (body: OrderReturnBody) => initiateOrderReturn(orderId, body),
    retry: false,
    onSuccess: async () => {
      complete.current = true;
      await Promise.all(
        ['material-orders', 'material-products', 'material-summary'].map(
          (domain) =>
            client.invalidateQueries({ queryKey: queryKeys.domain(domain) }),
        ),
      );
      toast.success('Return request submitted.');
    },
    onError: (error) => {
      if (
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server', 'cancelled'].includes(error.code)
      ) {
        uncertain.current = true;
        setUncertain(true);
      }
    },
  });
  async function submit(body: OrderReturnBody) {
    if (active.current || uncertain.current || complete.current) return false;
    active.current = true;
    try {
      await mutation.mutateAsync(body);
      return true;
    } catch {
      return false;
    } finally {
      active.current = false;
    }
  }
  const error = mutation.error;
  const message = !error
    ? undefined
    : isUncertain
      ? 'The return result could not be confirmed. Refresh this order before trying again.'
      : error instanceof ApiError && error.code === 'unauthorized'
        ? 'Sign in again before initiating a return.'
        : error instanceof ApiError && error.code === 'forbidden'
          ? 'You do not have permission to return this order.'
          : error instanceof ApiError && error.status === 409
            ? 'This order cannot be returned in its current state. Refresh the order to review it.'
            : error instanceof ApiError &&
                [400, 422].includes(error.status ?? 0)
              ? 'The return reason could not be accepted. Review it and try again.'
              : 'Unable to submit the return. Please try again.';
  return {
    submit,
    isPending: mutation.isPending,
    isComplete: mutation.isSuccess,
    isUncertain,
    error: message,
  };
}
