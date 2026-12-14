'use client';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/apiError';
import { moderateProduct } from '@/features/materials/services/moderateProduct';
import type { ProductModerationAction } from '@/features/materials/schemas/productModerationSchema';
export function useProductModeration(id?: string) {
  const client = useQueryClient();
  const locked = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const mutation = useMutation({
    mutationKey: ['product-moderation', id],
    mutationFn: ({
      action,
      reason,
    }: {
      action: ProductModerationAction;
      reason?: string;
    }) => moderateProduct(id ?? '', action, reason),
    retry: false,
    onSuccess: async () => {
      await Promise.all(
        ['material-products', 'material-summary', 'customers'].map((domain) =>
          client.invalidateQueries({ queryKey: [domain] }),
        ),
      );
      toast.success('Product listing updated.');
    },
  });
  async function submit(action: ProductModerationAction, reason?: string) {
    if (
      !id ||
      locked.current ||
      client.isMutating({ mutationKey: ['product-moderation', id] }) > 0
    )
      return false;
    locked.current = true;
    try {
      await mutation.mutateAsync({ action, reason });
      locked.current = false;
      return true;
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        ['network', 'timeout', 'server', 'cancelled'].includes(error.code)
      )
        setUncertain(true);
      else locked.current = false;
      return false;
    }
  }
  return {
    submit,
    pending: mutation.isPending,
    uncertain,
    error: mutation.error
      ? uncertain
        ? 'The result could not be confirmed. Reload before trying again.'
        : 'Unable to update this product. Review its status or try again.'
      : undefined,
  };
}
