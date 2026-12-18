import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiClient,
  type AuthSessionResponse,
  type AuthUser,
  authService,
  safeStorage,
} from '../services';

const AUTH_STORAGE_KEY = 'dd_auth_session_v1';

interface PersistedSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  tenantId: string | null;
  shopId: string | null;
  shopName: string;
  branchName: string;
  businessCategory?: string;
}

export interface AuthContextValue {
  isHydrating: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  tenantId: string | null;
  shopId: string | null;
  shopName: string;
  branchName: string;
  businessCategory: string;
  signInWithPassword: (identifier: string, password: string) => Promise<void>;
  registerBusiness: (input: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    businessName: string;
    businessCategory?: string;
    shopName?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [session, setSession] = useState<PersistedSession | null>(null);

  const persistSession = useCallback(async (next: PersistedSession | null) => {
    setSession(next);
    if (next) {
      apiClient.setCredentials({
        accessToken: next.accessToken,
        refreshToken: next.refreshToken,
        tenantId: next.tenantId,
        shopId: next.shopId,
      });
      await safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    } else {
      apiClient.clearCredentials();
      await safeStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    apiClient.configureAuthCallbacks(
      async (refreshToken) => {
        try {
          const rotated = await authService.refresh(refreshToken);
          setSession((prev) => {
            if (!prev) return null;
            const updated: PersistedSession = {
              ...prev,
              accessToken: rotated.accessToken,
              refreshToken: rotated.refreshToken,
            };
            apiClient.setCredentials({
              accessToken: rotated.accessToken,
              refreshToken: rotated.refreshToken,
            });
            void safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
            return updated;
          });
          return rotated;
        } catch {
          return null;
        }
      },
      () => {
        void persistSession(null);
      },
    );
  }, [persistSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await safeStorage.getItem(AUTH_STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as PersistedSession;
          setSession(parsed);
          apiClient.setCredentials({
            accessToken: parsed.accessToken,
            refreshToken: parsed.refreshToken,
            tenantId: parsed.tenantId,
            shopId: parsed.shopId,
          });
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const applyAuthResponse = useCallback(
    async (res: AuthSessionResponse, categoryOverride?: string) => {
      apiClient.setCredentials({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });

      let tenantId = res.tenant?.id ?? null;
      let shopId = res.shop?.id ?? null;
      let shopName = res.tenant?.name ?? 'My Shop';
      let branchName = res.shop?.name ?? 'Main Branch';
      let businessCategory = categoryOverride ?? 'general';

      try {
        const tenants = await authService.listTenants();
        const matched = tenants.find((t) => t.tenantId === tenantId) ?? tenants[0];
        if (matched) {
          businessCategory = categoryOverride ?? matched.businessCategory ?? 'general';
          if (!tenantId) {
            tenantId = matched.tenantId;
            shopName = matched.name;
            apiClient.setCredentials({ tenantId });
            const shops = await authService.listShops();
            const firstShop = shops[0];
            if (firstShop) {
              shopId = firstShop.id;
              branchName = firstShop.name;
            }
          }
        }
      } catch {
        // Keep defaults if offline
      }

      await persistSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
        tenantId,
        shopId,
        shopName,
        branchName,
        businessCategory,
      });
    },
    [persistSession],
  );

  const signInWithPassword = useCallback(
    async (identifier: string, password: string) => {
      const res = await authService.login(identifier, password);
      await applyAuthResponse(res);
    },
    [applyAuthResponse],
  );

  const registerBusiness = useCallback(
    async (input: {
      fullName: string;
      email?: string;
      phone?: string;
      password: string;
      businessName: string;
      businessCategory?: string;
      shopName?: string;
    }) => {
      const res = await authService.register(input);
      await applyAuthResponse(res, input.businessCategory);
    },
    [applyAuthResponse],
  );

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server is offline
    }
    await persistSession(null);
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isHydrating,
      isAuthenticated: Boolean(session?.accessToken),
      user: session?.user ?? null,
      tenantId: session?.tenantId ?? null,
      shopId: session?.shopId ?? null,
      shopName: session?.shopName ?? 'My Shop',
      branchName: session?.branchName ?? 'Main Branch',
      businessCategory: session?.businessCategory ?? 'general',
      signInWithPassword,
      registerBusiness,
      signOut,
    }),
    [isHydrating, registerBusiness, session, signInWithPassword, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext) ?? null;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
