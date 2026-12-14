import 'server-only';
import { customerSubscriptionsFiltersSchema } from '@/features/customers/schemas/customerSubscriptionsFilters';
import { customerTransactionsFiltersSchema } from '@/features/customers/schemas/customerTransactionsFilters';
import { customerOrdersFiltersSchema } from '@/features/customers/schemas/customerOrdersFilters';
import { customerJobsFiltersSchema } from '@/features/customers/schemas/customerJobsFilters';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
export function handleGetCustomerDetails(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'details');
}
export function handleGetCustomerServices(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'services');
}
export function handleGetCustomerJobs(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'jobs');
}
export function handleGetCustomerListings(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'listings');
}
export function handleGetCustomerOrders(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'orders');
}
export function handleGetCustomerSales(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'sales');
}
export function handleGetCustomerTransactions(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'transactions');
}
export function handleGetCustomerSubscriptions(
  request: NextRequest,
  token: string | undefined,
  id: string,
) {
  return handleCustomerProfileRequest(request, token, id, 'subscriptions');
}
async function handleCustomerProfileRequest(
  request: NextRequest,
  token: string | undefined,
  id: string,
  section:
    | 'details'
    | 'services'
    | 'jobs'
    | 'listings'
    | 'orders'
    | 'sales'
    | 'transactions'
    | 'subscriptions',
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json({ message: 'Authentication required.' }, 401);
  if (!id || id.length > 200 || ['.', '..'].includes(id) || /[/\\]/.test(id))
    return json({ message: 'Invalid customer identifier.' }, 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json({ message: 'Customer details are not configured.' }, 503);
  }
  const url = new URL(
    `${settings.apiUrl.replace(/\/$/, '')}/admin/customers/${encodeURIComponent(id)}/${section}`,
  );
  if (
    section === 'jobs' ||
    section === 'listings' ||
    section === 'orders' ||
    section === 'sales' ||
    section === 'transactions' ||
    section === 'subscriptions'
  ) {
    const parsed = (
      section === 'subscriptions'
        ? customerSubscriptionsFiltersSchema
        : section === 'transactions'
          ? customerTransactionsFiltersSchema
          : section === 'orders'
            ? customerOrdersFiltersSchema
            : customerJobsFiltersSchema
    ).safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success)
      return json({ message: 'Invalid customer table filters.' }, 400);
    for (const [key, value] of Object.entries(parsed.data))
      if (String(value) !== '') url.searchParams.set(key, String(value));
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal,
    });
    if (!response.ok)
      return json(
        { message: 'Unable to load customer details.' },
        [400, 401, 403, 404, 429].includes(response.status)
          ? response.status
          : 502,
      );
    const body: unknown = await response.json();
    return json(body, response.status);
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json(
      { message: 'Unable to load customer details.' },
      signal.aborted ? 504 : 502,
    );
  }
}
