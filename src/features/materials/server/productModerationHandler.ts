import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import {
  productModerationSchema,
  type ProductModerationAction,
} from '@/features/materials/schemas/productModerationSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleProductModeration(
  request: NextRequest,
  token: string | undefined,
  productId: string,
  action: ProductModerationAction,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json('Authentication required.', 401);
  if (
    !productId ||
    productId.length > 200 ||
    ['.', '..'].includes(productId) ||
    /[/\\]/.test(productId)
  )
    return json('Invalid product identifier.', 400);
  let body: unknown;
  try {
    body = await readSameOriginJsonRequest(request);
  } catch (error) {
    return json(
      error instanceof JsonRequestError
        ? error.message
        : 'Unable to read product request.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = productModerationSchema.safeParse(body);
  if (!parsed.success) return json('Enter a valid optional reason.', 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Product moderation are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/materials/products/${encodeURIComponent(productId)}/${action}`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(
          action === 'list'
            ? {}
            : parsed.data.reason
              ? { reason: parsed.data.reason }
              : {},
        ),
        cache: 'no-store',
        redirect: 'error',
        signal,
      },
    );
    if (!response.ok)
      return json(
        'Unable to submit this product action.',
        [400, 401, 403, 404, 409, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    await response.body?.cancel();
    // Unknown successful response payloads are not schema-rejected.
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return json(
      'The product action result could not be confirmed.',
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
