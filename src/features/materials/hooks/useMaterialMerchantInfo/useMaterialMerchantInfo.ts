'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { readMaterialProductsPresentation } from '@/features/materials/helpers/readMaterialProductsPresentation';
import { getMaterialProducts } from '@/features/materials/services/getMaterialProducts';

export function useMaterialMerchantInfo(merchantId: string) {
  const client = useQueryClient();
  const cached = client
    .getQueriesData<unknown>({
      queryKey: [...queryKeys.domain('material-products'), 'list'],
    })
    .flatMap(([, body]) => readMaterialProductsPresentation(body).rows)
    .find((row) => row.merchantId === merchantId);
  return useQuery({
    queryKey: [
      ...queryKeys.domain('material-products'),
      'merchant',
      merchantId,
    ],
    queryFn: async ({ signal }) => {
      const body = await getMaterialProducts(
        {
          page: 1,
          limit: 10,
          search: '',
          status: '',
          category: '',
          merchantId,
        },
        signal,
      );
      return (
        readMaterialProductsPresentation(body).rows.find(
          (row) => row.merchantId === merchantId,
        ) ?? null
      );
    },
    initialData: cached,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
}
