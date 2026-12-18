import axios from 'axios';
import { publicEnv } from '@/config/env';
import { ADMIN_AUTH_ROUTES } from '@/config/adminAuth';
import { ApiError, normalizeApiError } from './apiError';

// Only explicit same-origin handlers for confirmed integrations are enabled.
export const apiClient = axios.create({
  timeout: publicEnv.apiTimeoutMs,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});
apiClient.interceptors.request.use((config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData)
    config.headers.setContentType(false);
  const changePasswordRequest =
    !config.baseURL &&
    config.method === 'patch' &&
    config.url === '/api/admin-auth/change-password';
  const passwordResetRequest =
    !config.baseURL &&
    config.method === 'post' &&
    /^\/api\/admin-auth\/password-reset\/(?:request|validate|verify-authenticator|complete)$/.test(
      config.url ?? '',
    );
  const loginRequest =
    !config.baseURL &&
    Object.values(ADMIN_AUTH_ROUTES).some((path) => path === config.url) &&
    ((config.method === 'post' &&
      config.url !== ADMIN_AUTH_ROUTES.currentUser) ||
      (config.method === 'get' &&
        [ADMIN_AUTH_ROUTES.invitation, ADMIN_AUTH_ROUTES.currentUser].some(
          (path) => path === config.url,
        )));
  const supportRequest =
    !config.baseURL &&
    (config.url === '/api/admin/support-requests' ||
      config.url?.startsWith('/api/admin/support-requests/') ||
      config.url?.startsWith('/api/admin/support-requests?'));
  const reportExportRequest =
    !config.baseURL &&
    config.method === 'post' &&
    config.url === '/api/admin/reports/export';
  const createAdminRequest =
    !config.baseURL &&
    config.method === 'post' &&
    config.url === '/api/admin/create-admin';
  const settingsSpotlightUpdate =
    !config.baseURL &&
    config.method === 'put' &&
    config.url === '/api/admin/settings/spotlight';
  const settingsSubscriptionUpdate =
    !config.baseURL &&
    config.method === 'patch' &&
    [
      '/api/admin/settings/subscriptions',
      '/api/admin/settings/platform',
    ].includes(config.url ?? '');
  const adminProfileRequest =
    !config.baseURL &&
    config.method === 'get' &&
    config.url === '/api/admin/profile';
  const settingsRequest =
    !config.baseURL &&
    config.method === 'get' &&
    config.url === '/api/admin/settings';
  const overviewRequest =
    !config.baseURL &&
    config.method === 'get' &&
    config.url === '/api/admin/overview';
  const reportsRequest =
    !config.baseURL &&
    config.method === 'get' &&
    config.url === '/api/admin/reports';
  const jobsRequest =
    !config.baseURL &&
    config.method === 'get' &&
    (config.url === '/api/admin/jobs' ||
      config.url === '/api/admin/jobs/summary' ||
      /^\/api\/admin\/jobs\/[^/?#]+\/payments\/[^/?#]+\/receipt$/.test(
        config.url ?? '',
      ) ||
      /^\/api\/admin\/jobs\/[^/?#]+\/invoices\/[^/?#]+\/download$/.test(
        config.url ?? '',
      ) ||
      /^\/api\/admin\/jobs\/[^/?#]+\/(?:details|applicants|invoices|payments)$/.test(
        config.url ?? '',
      ));
  const materialProductsRequest =
    !config.baseURL &&
    config.method === 'get' &&
    (config.url === '/api/admin/materials/orders' ||
      /^\/api\/admin\/materials\/products\/[^/?#]+\/orders$/.test(
        config.url ?? '',
      ) ||
      config.url === '/api/admin/materials/summary' ||
      config.url === '/api/admin/materials/products' ||
      /^\/api\/admin\/materials\/(?:products|orders)\/[^/?#]+\/details$/.test(
        config.url ?? '',
      ));
  const customerSummaryRequest =
    !config.baseURL &&
    config.method === 'get' &&
    (config.url === '/api/admin/customers/summary' ||
      config.url === '/api/admin/customers' ||
      /^\/api\/admin\/customers\/[^/?#]+\/(?:details|services|jobs|listings|orders|sales|transactions|subscriptions)$/.test(
        config.url ?? '',
      ));
  const paymentsRequest =
    !config.baseURL &&
    config.method === 'get' &&
    (config.url === '/api/admin/payments/summary' ||
      config.url === '/api/admin/payments' ||
      config.url === '/api/admin/payments/withdrawals');
  const paymentActionsRequest =
    !config.baseURL &&
    ((config.method === 'get' &&
      /^\/api\/admin\/payments\/[^/?#]+\/(?:details|pdf)$/.test(
        config.url ?? '',
      )) ||
      (config.method === 'post' &&
        /^\/api\/admin\/payments\/withdrawals\/[^/?#]+\/(?:approve|decline)$/.test(
          config.url ?? '',
        )));
  const customerAccountActionRequest =
    !config.baseURL &&
    config.method === 'post' &&
    /^\/api\/admin\/customers\/[^/?#]+\/(?:suspensions|reactivate|password-reset|messages)$/.test(
      config.url ?? '',
    );
  const jobListingActionRequest =
    !config.baseURL &&
    config.method === 'post' &&
    /^\/api\/admin\/jobs\/[^/?#]+\/actions$/.test(config.url ?? '');
  const productModerationRequest =
    !config.baseURL &&
    config.method === 'post' &&
    /^\/api\/admin\/materials\/products\/[^/?#]+\/(?:list|delist)$/.test(
      config.url ?? '',
    );
  const materialReturnRequest =
    !config.baseURL &&
    config.method === 'post' &&
    /^\/api\/admin\/materials\/orders\/[^/?#]+\/returns$/.test(
      config.url ?? '',
    );
  if (
    paymentActionsRequest ||
    customerSummaryRequest ||
    paymentsRequest ||
    loginRequest ||
    passwordResetRequest ||
    changePasswordRequest ||
    supportRequest ||
    jobsRequest ||
    reportsRequest ||
    overviewRequest ||
    settingsRequest ||
    adminProfileRequest ||
    settingsSubscriptionUpdate ||
    settingsSpotlightUpdate ||
    createAdminRequest ||
    reportExportRequest ||
    materialProductsRequest ||
    productModerationRequest ||
    jobListingActionRequest ||
    customerAccountActionRequest ||
    materialReturnRequest
  )
    return config;

  throw new ApiError(
    'Administrative network requests are disabled in this fixture preview.',
    'configuration',
  );
});
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
