'use client';
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  getPaymentDetails,
  submitWithdrawalDecision,
} from '@/features/payments/services/paymentActions';
import type { WithdrawalDecision } from '@/features/payments/schemas/withdrawalDecisionSchema';
export function usePaymentActions(id: string | undefined, open: boolean) {
  const client = useQueryClient();
  const lock = useRef(false);
  const [blocked, setBlocked] = useState(false);
  const details = useQuery({
    queryKey: queryKeys.detail('payments', id ?? ''),
    queryFn: ({ signal }) => getPaymentDetails(id ?? '', signal),
    enabled: open && !!id,
    meta: { private: true },
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: ({
      action,
      reason,
    }: {
      action: WithdrawalDecision;
      reason: string;
    }) => submitWithdrawalDecision(id ?? '', action, reason),
    retry: false,
    onSuccess: async () => {
      setBlocked(true);
      await Promise.all(
        ['payments', 'withdrawals', 'payment-summary'].map((domain) =>
          client.invalidateQueries({ queryKey: queryKeys.domain(domain) }),
        ),
      );
      toast.success('Withdrawal decision submitted.');
    },
  });
  async function submit(action: WithdrawalDecision, reason: string) {
    if (!id || lock.current || blocked) return false;
    lock.current = true;
    try {
      await mutation.mutateAsync({ action, reason });
      return true;
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server', 'cancelled'].includes(error.code)
      ) {
        setBlocked(true);
      } else {
        lock.current = false;
      }
      return false;
    }
  }
  const uncertain = blocked && !mutation.isSuccess;
  return {
    details,
    submit,
    blocked,
    pending: mutation.isPending,
    error: mutation.error
      ? uncertain
        ? 'The decision result could not be confirmed. Refresh before trying again.'
        : 'Unable to submit this decision. Refresh to review eligibility or try again.'
      : undefined,
  };
}
