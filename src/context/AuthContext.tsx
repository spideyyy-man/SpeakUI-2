import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DomainSlug, ExperienceLevel, UserDTO, UserPreferences } from '@shared/types';
import { apiFetch } from '@/lib/api';

type SyncMessage =
  | { type: 'AUTH_CHANGED' }
  | { type: 'PROGRESS_UPDATED'; timestamp: number };

interface AuthContextValue {
  user: UserDTO | null;
  loading: boolean;
  lastProgressTick: number;
  pendingVerificationToken: string | null;
  refreshUser: () => Promise<UserDTO | null>;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (email: string, password: string, displayName: string) => Promise<UserDTO>;
  logout: () => Promise<void>;
  completeOnboarding: (input: {
    displayName: string;
    experienceLevel?: ExperienceLevel | null;
    interests?: DomainSlug[];
  }) => Promise<UserDTO>;
  updateProfile: (input: {
    displayName?: string;
    avatarUrl?: string | null;
    experienceLevel?: ExperienceLevel | null;
    preferences?: UserPreferences;
  }) => Promise<UserDTO>;
  verifyEmail: (token: string) => Promise<UserDTO>;
  notifyProgressUpdated: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const CHANNEL_NAME = 'speak-ui-tab-sync';

function applyDocumentPreferences(prefs?: UserPreferences | null) {
  const theme = prefs?.theme === 'dark' ? 'dark' : 'light';
  const reduced = Boolean(prefs?.reducedMotion);
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#101010' : '#F7F7F2');
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastProgressTick, setLastProgressTick] = useState(0);
  const [pendingVerificationToken, setPendingVerificationToken] = useState<string | null>(null);

  const broadcast = useCallback((msg: SyncMessage) => {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(msg);
      ch.close();
    } catch {
      // Ignore unsupported environments
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserDTO | null }>('/api/auth/me');
      setUser(data.user);
      applyDocumentPreferences(data.user?.preferences);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (ev: MessageEvent<SyncMessage>) => {
        if (ev.data?.type === 'AUTH_CHANGED') {
          void refreshUser();
        } else if (ev.data?.type === 'PROGRESS_UPDATED') {
          setLastProgressTick(ev.data.timestamp);
        }
      };
    } catch {
      ch = null;
    }
    return () => {
      ch?.close();
    };
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await apiFetch<{ user: UserDTO }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
      applyDocumentPreferences(data.user.preferences);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast]
  );

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const data = await apiFetch<{ user: UserDTO; verificationPreviewToken?: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ email, password, displayName }),
        }
      );
      setUser(data.user);
      if (data.verificationPreviewToken) {
        setPendingVerificationToken(data.verificationPreviewToken);
      }
      applyDocumentPreferences(data.user.preferences);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast]
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setPendingVerificationToken(null);
    applyDocumentPreferences({ theme: 'light', reducedMotion: false, timezone: 'UTC' });
    broadcast({ type: 'AUTH_CHANGED' });
  }, [broadcast]);

  const completeOnboarding = useCallback(
    async (input: {
      displayName: string;
      experienceLevel?: ExperienceLevel | null;
      interests?: DomainSlug[];
    }) => {
      const data = await apiFetch<{ user: UserDTO }>('/api/auth/onboarding', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      setUser(data.user);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast]
  );

  const updateProfile = useCallback(
    async (input: {
      displayName?: string;
      avatarUrl?: string | null;
      experienceLevel?: ExperienceLevel | null;
      preferences?: UserPreferences;
    }) => {
      const data = await apiFetch<{ user: UserDTO }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      setUser(data.user);
      applyDocumentPreferences(data.user.preferences);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast]
  );

  const verifyEmail = useCallback(
    async (token: string) => {
      const data = await apiFetch<{ user: UserDTO }>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      setUser(data.user);
      setPendingVerificationToken(null);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast]
  );

  const notifyProgressUpdated = useCallback(() => {
    const ts = Date.now();
    setLastProgressTick(ts);
    broadcast({ type: 'PROGRESS_UPDATED', timestamp: ts });
  }, [broadcast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        lastProgressTick,
        pendingVerificationToken,
        refreshUser,
        login,
        register,
        logout,
        completeOnboarding,
        updateProfile,
        verifyEmail,
        notifyProgressUpdated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
