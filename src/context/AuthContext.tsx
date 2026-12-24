import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { DomainSlug, ExperienceLevel, UserDTO, UserPreferences } from '@shared/types';
import { apiFetch, guestStore, setGuestMode } from '@/lib/api';
import { writeStored } from '@/lib/storage';

type SyncMessage =
  | { type: 'AUTH_CHANGED' }
  | { type: 'PROGRESS_UPDATED'; timestamp: number };

interface AuthContextValue {
  /** The signed-in person or the guest; null only while loading or when the server cannot be reached. */
  user: UserDTO | null;
  /** Nobody is signed in: progress is kept in this browser (src/lib/guest.ts). */
  isGuest: boolean;
  /** False when the server runs without a database, so nobody can sign up or in. */
  accountsAvailable: boolean;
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

/** Shows a theme without saving it. AppShell then gives the browser's bar the colour of sections with their own. */
export function showTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101010' : '#F7F7F2');
}

function applyDocumentPreferences(prefs?: UserPreferences | null) {
  const theme = prefs?.theme === 'dark' ? 'dark' : 'light';
  const reduced = Boolean(prefs?.reducedMotion);
  showTheme(theme);
  document.documentElement.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
  // Read by the script in index.html, so the next visit starts in this theme. Light needs no note.
  writeStored('speakui_theme', theme === 'dark' ? theme : null);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserDTO | null>(null);
  const [accountsAvailable, setAccountsAvailable] = useState(true);
  const isGuest = user?.id === 'guest';
  const [loading, setLoading] = useState(true);
  const [lastProgressTick, setLastProgressTick] = useState(0);
  const [pendingVerificationToken, setPendingVerificationToken] = useState<string | null>(null);

  // One channel to send and to listen on, because a second one would bring this tab its own messages.
  const channel = useRef<BroadcastChannel | null>(null);
  const broadcast = useCallback((msg: SyncMessage) => channel.current?.postMessage(msg), []);
  const person = useRef<UserDTO | null>(null);

  /** Every change of person goes through here, so requests and the screen always agree on who is learning. */
  const setUser = useCallback((next: UserDTO | null) => {
    person.current = next;
    setGuestMode(next?.id === 'guest');
    setUserState(next);
  }, []);

  const notifyProgressUpdated = useCallback(() => {
    const ts = Date.now();
    setLastProgressTick(ts);
    broadcast({ type: 'PROGRESS_UPDATED', timestamp: ts });
  }, [broadcast]);

  const moveGuestProgress = useCallback(
    (accountId: string) => {
      guestStore()
        .moveTo(accountId)
        .then((moved) => moved && notifyProgressUpdated())
        // Everything is still in this browser; the next page load tries again.
        .catch((err: unknown) => console.warn('Guest progress not moved yet', err));
    },
    [notifyProgressUpdated]
  );

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserDTO | null; accounts?: boolean }>('/api/auth/me');
      setAccountsAvailable(data.accounts !== false);
      const next = data.user ?? guestStore().user();
      setUser(next);
      applyDocumentPreferences(next.preferences);
      return next;
    } catch {
      // Someone already learning carries on. Otherwise it is unknown whether this person has an account, so not a guest.
      if (!person.current) setUser(null);
      return person.current;
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    void refreshUser().then((person) => {
      // A move that was cut off after registering, finished on page load only so open tabs do not repeat it together.
      if (person && guestStore().movingTo() === person.id) moveGuestProgress(person.id);
    });
  }, [refreshUser, moveGuestProgress]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channel.current = ch;
      ch.onmessage = (ev: MessageEvent<SyncMessage>) => {
        if (ev.data?.type === 'AUTH_CHANGED') {
          void refreshUser();
        } else if (ev.data?.type === 'PROGRESS_UPDATED') {
          setLastProgressTick(ev.data.timestamp);
        }
      };
    } catch {
      // Tabs then do not hear each other until a reload.
    }
    return () => {
      channel.current?.close();
      channel.current = null;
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
    [broadcast, setUser]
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
      moveGuestProgress(data.user.id);
      broadcast({ type: 'AUTH_CHANGED' });
      return data.user;
    },
    [broadcast, setUser, moveGuestProgress]
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    const next = guestStore().user();
    setUser(next);
    setPendingVerificationToken(null);
    applyDocumentPreferences(next.preferences);
    broadcast({ type: 'AUTH_CHANGED' });
  }, [broadcast, setUser]);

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
    [broadcast, setUser]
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
    [broadcast, setUser]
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
    [broadcast, setUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest,
        accountsAvailable,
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
