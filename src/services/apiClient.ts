import { ENV } from '../config/env';

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  correlationId?: string;
  timestamp: string;
}

export interface ApiErrorEnvelope {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  correlationId?: string;
  timestamp: string;
  path: string;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly correlationId?: string;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    statusCode: number,
    correlationId?: string,
    isNetworkError = false,
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.correlationId = correlationId;
    this.isNetworkError = isNetworkError;
  }
}

export interface SessionCredentials {
  accessToken: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  shopId: string | null;
}

type TokenRefreshHandler = (
  refreshToken: string,
) => Promise<{ accessToken: string; refreshToken: string } | null>;

type UnauthorizedHandler = () => void;

class ApiClient {
  private credentials: SessionCredentials = {
    accessToken: null,
    refreshToken: null,
    tenantId: null,
    shopId: null,
  };

  private refreshHandler?: TokenRefreshHandler;
  private unauthorizedHandler?: UnauthorizedHandler;
  private refreshPromise: Promise<{ accessToken: string; refreshToken: string } | null> | null =
    null;

  setCredentials(next: Partial<SessionCredentials>): void {
    this.credentials = { ...this.credentials, ...next };
  }

  getCredentials(): SessionCredentials {
    return this.credentials;
  }

  clearCredentials(): void {
    this.credentials = {
      accessToken: null,
      refreshToken: null,
      tenantId: null,
      shopId: null,
    };
  }

  configureAuthCallbacks(
    onRefresh: TokenRefreshHandler,
    onUnauthorized: UnauthorizedHandler,
  ): void {
    this.refreshHandler = onRefresh;
    this.unauthorizedHandler = onUnauthorized;
  }

  async get<T>(path: string, options?: { skipAuth?: boolean }): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(
    path: string,
    body?: unknown,
    options?: { idempotencyKey?: string; skipAuth?: boolean },
  ): Promise<T> {
    return this.request<T>('POST', path, body, options);
  }

  async patch<T>(
    path: string,
    body?: unknown,
    options?: { skipAuth?: boolean },
  ): Promise<T> {
    return this.request<T>('PATCH', path, body, options);
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path);
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    options?: { idempotencyKey?: string; skipAuth?: boolean; isRetry?: boolean },
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (!options?.skipAuth && this.credentials.accessToken) {
      headers.Authorization = `Bearer ${this.credentials.accessToken}`;
    }
    if (this.credentials.tenantId) {
      headers['X-Tenant-Id'] = this.credentials.tenantId;
    }
    if (this.credentials.shopId) {
      headers['X-Shop-Id'] = this.credentials.shopId;
    }
    if (options?.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ENV.REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(`${ENV.API_BASE_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const detail = isAbort
        ? `Request timed out connecting to ${ENV.API_BASE_URL}. Ensure backend is running (and run "adb reverse tcp:3001 tcp:3001" for USB devices).`
        : err instanceof Error
          ? `${err.message} (${ENV.API_BASE_URL})`
          : `Network request failed (${ENV.API_BASE_URL})`;
      throw new ApiError(detail, 0, undefined, true);
    } finally {
      clearTimeout(timer);
    }

    if (
      response.status === 401 &&
      !options?.isRetry &&
      !options?.skipAuth &&
      this.credentials.refreshToken &&
      this.refreshHandler
    ) {
      const refreshed = await this.performSingleFlightRefresh();
      if (refreshed) {
        return this.request<T>(method, path, body, { ...options, isRetry: true });
      }
      this.unauthorizedHandler?.();
    }

    let json: ApiSuccessEnvelope<T> | ApiErrorEnvelope | undefined;
    try {
      json = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;
    } catch {
      throw new ApiError(`HTTP ${response.status}`, response.status);
    }

    if (!response.ok || !json || json.success === false) {
      const errBody = json as ApiErrorEnvelope | undefined;
      const msg = Array.isArray(errBody?.message)
        ? errBody.message.join(', ')
        : errBody?.message ?? `Request failed (${response.status})`;
      throw new ApiError(msg, response.status, errBody?.correlationId);
    }

    return json.data;
  }

  private async performSingleFlightRefresh(): Promise<{
    accessToken: string;
    refreshToken: string;
  } | null> {
    if (!this.refreshHandler || !this.credentials.refreshToken) {
      return null;
    }
    if (!this.refreshPromise) {
      this.refreshPromise = this.refreshHandler(this.credentials.refreshToken).finally(() => {
        this.refreshPromise = null;
      });
    }
    return this.refreshPromise;
  }
}

export const apiClient = new ApiClient();
