import { apiClient, ApiError, offlineQueueService } from '../src/services';

describe('API Client & Offline Queue', () => {
  beforeEach(() => {
    apiClient.clearCredentials();
    jest.restoreAllMocks();
  });

  test('attaches auth, tenant, shop headers and unwraps response envelope', async () => {
    apiClient.setCredentials({
      accessToken: 'acc-token-1',
      refreshToken: 'ref-token-1',
      tenantId: 'tenant-123',
      shopId: 'shop-456',
    });

    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: { salesCount: 5 },
        timestamp: '2026-12-09T00:00:00.000Z',
      }),
    } as unknown as Response);

    const data = await apiClient.get<{ salesCount: number }>('/reports/dashboard');
    expect(data.salesCount).toBe(5);

    const [, init] = fetchMock.mock.calls[0]!;
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer acc-token-1');
    expect(headers['X-Tenant-Id']).toBe('tenant-123');
    expect(headers['X-Shop-Id']).toBe('shop-456');
  });

  test('refreshes token once on 401 and retries original request', async () => {
    apiClient.setCredentials({
      accessToken: 'expired-token',
      refreshToken: 'valid-refresh',
    });

    const refreshMock = jest.fn(async () => {
      apiClient.setCredentials({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
      return { accessToken: 'new-access-token', refreshToken: 'new-refresh-token' };
    });

    apiClient.configureAuthCallbacks(refreshMock, jest.fn());

    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          success: false,
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Token expired',
          timestamp: '2026-12-09T00:00:00.000Z',
          path: '/api/v1/shops',
        }),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: [{ id: 'shop-1' }],
          timestamp: '2026-12-09T00:00:00.000Z',
        }),
      } as unknown as Response);

    const shops = await apiClient.get<Array<{ id: string }>>('/shops');
    expect(shops).toEqual([{ id: 'shop-1' }]);
    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test('throws ApiError on server error envelope', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        success: false,
        statusCode: 409,
        error: 'ConflictException',
        message: 'Insufficient stock',
        correlationId: 'corr-99',
        timestamp: '2026-12-09T00:00:00.000Z',
        path: '/api/v1/sales',
      }),
    } as unknown as Response);

    await expect(apiClient.post('/sales', {})).rejects.toThrow(ApiError);
  });

  test('enqueues offline operations and removes synced ones', async () => {
    await offlineQueueService.enqueue({
      operationId: 'op-offline-1',
      entityType: 'sale',
      payload: { items: [] },
      createdAt: '2026-12-09T00:00:00.000Z',
    });

    const before = await offlineQueueService.getQueue();
    expect(before.length).toBe(1);

    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        success: true,
        data: {
          serverTime: '2026-12-09T00:01:00.000Z',
          results: [{ operationId: 'op-offline-1', status: 'applied', serverEntityId: 's-1' }],
        },
        timestamp: '2026-12-09T00:01:00.000Z',
      }),
    } as unknown as Response);

    const res = await offlineQueueService.syncNow();
    expect(res?.results[0]?.status).toBe('applied');

    const after = await offlineQueueService.getQueue();
    expect(after.length).toBe(0);
  });
});
