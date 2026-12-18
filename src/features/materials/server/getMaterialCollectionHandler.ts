import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  materialOrdersFiltersSchema,
  materialOrderDetailsFiltersSchema,
} from '@/features/materials/schemas/materialOrdersApiSchemas';
import { materialProductsFiltersSchema } from '@/features/materials/schemas/materialProductsApiSchemas';

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
export async function handleGetMaterialCollection(
  request: NextRequest,
  token: string | undefined,
  collection: 'products' | 'orders',
  entityId?: string,
  productOrders = false,
) {
  if (
    entityId !== undefined &&
    (!entityId ||
      entityId.length > 200 ||
      ['.', '..'].includes(entityId) ||
      entityId.includes('/') ||
      entityId.includes('\\'))
  )
    return json(
      {
        message:
          collection === 'orders'
            ? 'Invalid order identifier.'
            : 'Invalid product identifier.',
      },
      400,
    );
  if (!token || token.length > 3500 || /\s/.test(token))
    return json({ message: 'Authentication required.' }, 401);
  const filters = (
    productOrders
      ? materialOrdersFiltersSchema.omit({ page: true, limit: true })
      : collection === 'orders'
        ? entityId
          ? materialOrderDetailsFiltersSchema
          : materialOrdersFiltersSchema
        : materialProductsFiltersSchema
  ).safeParse(
    Object.fromEntries(
      [...request.nextUrl.searchParams].filter(
        ([key]) =>
          !entityId ||
          productOrders ||
          (collection === 'orders'
            ? ['productId', 'page', 'limit', 'search']
            : ['page', 'limit', 'search']
          ).includes(key),
      ),
    ),
  );
  if (!filters.success)
    return json(
      {
        message:
          collection === 'orders'
            ? 'Invalid order filters.'
            : 'Invalid product filters.',
      },
      400,
    );
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json(
      {
        message:
          collection === 'orders'
            ? 'Material orders are not configured.'
            : 'Product catalog is not configured.',
      },
      503,
    );
  }
  const url = new URL(
    `${settings.apiUrl.replace(/\/$/, '')}/admin/materials/${collection}${entityId ? `/${encodeURIComponent(entityId)}/${productOrders ? 'orders' : 'details'}` : ''}`,
  );
  for (const [key, value] of Object.entries(filters.data)) {
    if (value !== '') url.searchParams.set(key, String(value));
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    // The upstream endpoint independently validates the session and access rights.
    const response = await fetch(url, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal,
    });
    if (!response.ok)
      return json(
        {
          message:
            collection === 'orders'
              ? 'Unable to load material orders.'
              : 'Unable to load the product catalog.',
        },
        [400, 401, 403, 404, 429].includes(response.status)
          ? response.status
          : 502,
      );
    const body: unknown = await response.json();
    return json(body, response.status);
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json(
      {
        message:
          collection === 'orders'
            ? 'Unable to load material orders.'
            : 'Unable to load the product catalog.',
      },
      signal.aborted ? 504 : 502,
    );
  }
}
