import { beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

it('allows confirmed details reads but blocks unconfirmed mutations', async () => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn().mockResolvedValue({
    data: {},
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {},
  });
  await apiClient.get('/api/admin/materials/products/sample/details', {
    adapter,
  });
  await expect(
    apiClient.post(
      '/api/admin/materials/products/sample/details',
      {},
      { adapter },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  await expect(
    apiClient.post(
      '/api/admin/materials/products/sample/delist',
      {},
      { adapter },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/details', { adapter });
  await expect(
    apiClient.post('/api/admin/jobs/sample/details', {}, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/applicants', { adapter });
  await expect(
    apiClient.post('/api/admin/jobs/sample/applicants', {}, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/invoices', { adapter });
  await expect(
    apiClient.post('/api/admin/jobs/sample/invoices', {}, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/invoices/invoice/download', {
    adapter,
  });
  await expect(
    apiClient.post(
      '/api/admin/jobs/sample/invoices/invoice/download',
      {},
      { adapter },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/payments', { adapter });
  await expect(
    apiClient.post('/api/admin/jobs/sample/payments', {}, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/jobs/sample/payments/payment/receipt', {
    adapter,
  });
  await expect(
    apiClient.post(
      '/api/admin/jobs/sample/payments/payment/receipt',
      {},
      { adapter },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  await apiClient.get('/api/admin/materials/orders/sample/details', {
    adapter,
  });
  await expect(
    apiClient.post(
      '/api/admin/materials/orders/sample/details',
      {},
      { adapter },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).toHaveBeenCalledTimes(8);
});

it.each([
  '/api/admin/jobs',
  '/api/admin/jobs/summary',
  '/api/admin/materials/products',
  '/api/admin/materials/orders',
  '/api/admin/materials/summary',
])('allows only the exact same-origin collection GET %s', async (endpoint) => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn().mockResolvedValue({
    data: {},
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {},
  });
  await apiClient.get(endpoint, { adapter });
  expect(adapter).toHaveBeenCalledTimes(1);
  for (const method of ['post', 'patch', 'delete'] as const) {
    await expect(
      apiClient.request({ method, url: endpoint, adapter }),
    ).rejects.toMatchObject({ code: 'configuration' });
  }
  await expect(
    apiClient.get(`${endpoint}/other`, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  await expect(
    apiClient.get(endpoint, {
      baseURL: 'https://other.example.invalid',
      adapter,
    }),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).toHaveBeenCalledTimes(1);
});

it('fails closed before dispatch when no backend is configured', async () => {
  vi.doMock('@/config/env', () => ({
    publicEnv: { apiBaseUrl: undefined, apiTimeoutMs: 15000 },
  }));
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn();
  await expect(
    apiClient.get('/unconfirmed', { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).not.toHaveBeenCalled();
});

it('rejects absolute endpoint URLs before dispatch', async () => {
  vi.doMock('@/config/env', () => ({
    publicEnv: { apiBaseUrl: 'https://api.example.com', apiTimeoutMs: 15000 },
  }));
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn();
  await expect(
    apiClient.get('https://other.example.com/private', { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).not.toHaveBeenCalled();
});

it('blocks administrative reads and writes in every deployment before the adapter runs', async () => {
  vi.doMock('@/config/env', () => ({
    publicEnv: {
      apiBaseUrl: 'https://admin.example.invalid',
      apiTimeoutMs: 15000,
    },
  }));
  try {
    const { apiClient } = await import('./apiClient');
    const adapter = vi.fn();
    for (const method of ['get', 'post', 'patch', 'delete'] as const) {
      await expect(
        apiClient.request({ method, url: '/private', adapter }),
      ).rejects.toMatchObject({ code: 'configuration' });
    }
    expect(adapter).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllEnvs();
  }
});

it('allows only confirmed authentication POSTs through same-origin handlers', async () => {
  vi.doMock('@/config/env', () => ({
    publicEnv: {
      apiBaseUrl: 'https://api.example.com',
      apiTimeoutMs: 15000,
    },
  }));
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn().mockResolvedValue({
    data: {},
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {},
  });
  for (const path of [
    '/api/admin-auth/login',
    '/api/admin-auth/verify',
    '/api/admin-auth/logout',
  ]) {
    await apiClient.post(path, {}, { adapter });
  }
  expect(adapter).toHaveBeenCalledTimes(3);
  adapter.mockClear();
  for (const config of [
    { method: 'get', url: '/admin/login' },
    { method: 'get', url: '/admin/login/mfa' },
    { method: 'post', url: '/admin/login/mfa/unknown' },
    { method: 'post', url: '/admin/login/mfa/enroll/extra' },
    { method: 'post', url: 'https://other.example.com/admin/login' },
    {
      method: 'post',
      url: '/admin/login',
      baseURL: 'https://other.example.com',
    },
  ]) {
    await expect(
      apiClient.request({ ...config, adapter }),
    ).rejects.toMatchObject({ code: 'configuration' });
  }
  expect(adapter).not.toHaveBeenCalled();
});

it('allows invitation inspection GETs while rejecting other administrative GETs', async () => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn().mockResolvedValue({
    data: {},
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {},
  });
  await apiClient.get('/api/admin-auth/invitation', { adapter });
  expect(adapter).toHaveBeenCalledOnce();
  adapter.mockClear();
  await expect(
    apiClient.get('/api/admin-auth/invitation/password', { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).not.toHaveBeenCalled();
});

it('allows only GET current-user requests through the same-origin session handler', async () => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi
    .fn()
    .mockResolvedValue({ data: {}, status: 200, headers: {}, config: {} });
  await apiClient.get('/api/admin-auth/current-user', { adapter });
  expect(adapter).toHaveBeenCalledOnce();
  adapter.mockClear();
  await expect(
    apiClient.post('/api/admin-auth/current-user', {}, { adapter }),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).not.toHaveBeenCalled();
});

it('allows support list requests with query parameters', async () => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi
    .fn()
    .mockResolvedValue({ data: {}, status: 200, headers: {}, config: {} });

  await apiClient.get('/api/admin/support-requests?page=1&limit=10', {
    adapter,
  });

  expect(adapter).toHaveBeenCalledOnce();
});

it('allows only the exact same-origin return POST', async () => {
  const { apiClient } = await import('./apiClient');
  const adapter = vi.fn().mockResolvedValue({
    data: undefined,
    status: 204,
    statusText: 'No Content',
    headers: {},
    config: {},
  });
  await apiClient.post(
    '/api/admin/materials/orders/sample/returns',
    { reason: 'Sample return' },
    { adapter },
  );
  for (const method of ['get', 'put', 'delete'] as const)
    await expect(
      apiClient.request({
        url: '/api/admin/materials/orders/sample/returns',
        method,
        adapter,
      }),
    ).rejects.toMatchObject({ code: 'configuration' });
  await expect(
    apiClient.post(
      '/api/admin/materials/orders/sample/returns',
      {},
      { adapter, baseURL: 'https://other.example.invalid' },
    ),
  ).rejects.toMatchObject({ code: 'configuration' });
  expect(adapter).toHaveBeenCalledTimes(1);
});
