import { Platform } from 'react-native';
import { apiClient } from './apiClient';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
}

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: AuthUser;
  tenant?: {
    id: string;
    name: string;
    slug: string;
  };
  shop?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface UserTenantItem {
  tenantId: string;
  name: string;
  slug: string;
  businessCategory: string;
  defaultCurrency: string;
  role: {
    id: string;
    code: string;
    name: string;
  };
}

export interface ShopItem {
  id: string;
  name: string;
  code: string;
  isMainBranch: boolean;
  city: string | null;
}

export interface SessionRecord {
  id: string;
  deviceId: string | null;
  platform: string;
  ipAddress: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export const authService = {
  async login(identifier: string, password: string): Promise<AuthSessionResponse> {
    return apiClient.post<AuthSessionResponse>(
      '/auth/login',
      {
        identifier,
        password,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      },
      { skipAuth: true },
    );
  },

  async register(input: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    businessName: string;
    businessCategory?: string;
    shopName?: string;
    city?: string;
  }): Promise<AuthSessionResponse> {
    return apiClient.post<AuthSessionResponse>(
      '/auth/register',
      {
        ...input,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      },
      { skipAuth: true },
    );
  },

  async verifyOtp(identifier: string, code: string): Promise<{ verified: true }> {
    return apiClient.post<{ verified: true }>(
      '/auth/verify-otp',
      { identifier, code },
      { skipAuth: true },
    );
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    return apiClient.post<{ accessToken: string; refreshToken: string }>(
      '/auth/refresh',
      { refreshToken },
      { skipAuth: true },
    );
  },

  async logout(): Promise<{ loggedOut: true }> {
    return apiClient.post<{ loggedOut: true }>('/auth/logout');
  },

  async listTenants(): Promise<UserTenantItem[]> {
    return apiClient.get<UserTenantItem[]>('/tenants');
  },

  async listShops(): Promise<ShopItem[]> {
    return apiClient.get<ShopItem[]>('/shops');
  },

  async listSessions(): Promise<SessionRecord[]> {
    return apiClient.get<SessionRecord[]>('/auth/sessions');
  },

  async revokeSession(sessionId: string): Promise<{ revoked: true }> {
    return apiClient.delete<{ revoked: true }>(`/auth/sessions/${sessionId}`);
  },
};
