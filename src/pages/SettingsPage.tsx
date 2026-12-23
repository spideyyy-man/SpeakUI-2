import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Download, ShieldCheck, Trash2 } from 'lucide-react';
import type { ExperienceLevel } from '@shared/types';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const BASE_TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function SettingsPage({
  section: sectionProp,
}: {
  section?: 'all' | 'profile' | 'preferences';
}) {
  const { user, isGuest, accountsAvailable, pendingVerificationToken, verifyEmail, updateProfile, refreshUser } =
    useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const section: 'all' | 'profile' | 'preferences' =
    sectionProp ??
    (location.pathname === '/settings/profile'
      ? 'profile'
      : location.pathname === '/settings/preferences'
        ? 'preferences'
        : 'all');

  const handleVerifyNow = async () => {
    setProfileError(null);
    try {
      let token = pendingVerificationToken;
      if (!token) {
        const res = await apiFetch<{ verificationPreviewToken?: string }>(
          '/api/auth/resend-verification',
          { method: 'POST' }
        );
        token = res.verificationPreviewToken ?? null;
      }
      if (token) {
        await verifyEmail(token);
        setProfileMsg('Email address verified.');
      }
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Could not verify email.');
    }
  };

  const browserTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  const timezoneOptions = useMemo(() => {
    return BASE_TIMEZONES.includes(browserTz)
      ? BASE_TIMEZONES
      : [browserTz, ...BASE_TIMEZONES];
  }, [browserTz]);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | ''>(
    user?.experienceLevel ?? ''
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(user?.preferences.theme ?? 'light');
  const [reducedMotion, setReducedMotion] = useState(Boolean(user?.preferences.reducedMotion));
  const [timezone, setTimezone] = useState(user?.preferences.timezone ?? browserTz);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Sync local form fields with persisted user record (Fixes Audit A.9 — never leak unsaved theme to DOM)
  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setExperienceLevel(user.experienceLevel ?? '');
    setTheme(user.preferences.theme === 'dark' ? 'dark' : 'light');
    setReducedMotion(Boolean(user.preferences.reducedMotion));
    setTimezone(user.preferences.timezone || browserTz);
  }, [user, browserTz]);

  const handleSaveProfileAndPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileError(null);
    try {
      await updateProfile({
        displayName,
        experienceLevel: experienceLevel === '' ? null : experienceLevel,
        preferences: { theme, reducedMotion, timezone },
      });
      setProfileMsg('Studio profile and preferences saved.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordError(null);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setPasswordMsg('Password updated. Other active sessions were signed out.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Could not update password.');
    }
  };

  const handleExportData = async () => {
    const data = await apiFetch<Record<string, unknown>>('/api/auth/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speakui-inventory-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (deleteConfirm !== 'DELETE') {
      setDeleteError('Type DELETE in uppercase to confirm.');
      return;
    }
    try {
      await apiFetch('/api/auth/account', {
        method: 'DELETE',
        body: JSON.stringify({ confirmText: 'DELETE' }),
      });
      await refreshUser();
      navigate('/');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Account deletion failed.');
    }
  };

  const showProfile = section === 'all' || section === 'profile';
  const showPreferences = section === 'all' || section === 'preferences';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Quiet Editorial Header & Sub-Navigation */}
      <header className="pb-6 border-b border-[var(--border-strong)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 bg-[#F5E642] border border-[#101010]" />
            <span>{isGuest ? 'Studio Preferences' : 'Account & Studio Preferences'}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight uppercase">
            Settings
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl">
            {isGuest
              ? 'Your progress and these settings are kept in this browser. Clearing its site data removes them, and other devices do not see them.'
              : 'Manage your identity, visual studio palette, motion comfort, timezone, portable data export, and account security.'}
          </p>
          {isGuest && accountsAvailable && (
            <p className="text-sm">
              <Link to="/register" className="font-semibold underline underline-offset-4">
                Create an account
              </Link>{' '}
              to keep your progress on every device.
            </p>
          )}
        </div>

        <nav
          aria-label="Settings sections"
          className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1 self-start"
        >
          {[
            { key: 'all', label: 'Overview', to: '/settings' },
            { key: 'profile', label: 'Profile', to: '/settings/profile' },
            { key: 'preferences', label: 'Preferences', to: '/settings/preferences' },
          ].map((tab) => {
            const active = section === tab.key;
            return (
              <Link
                key={tab.key}
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-[#F5E642] text-[#101010] font-semibold border border-[#101010]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Unified Profile & Preferences Form */}
      <form
        onSubmit={handleSaveProfileAndPreferences}
        className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-8"
      >
        {showProfile && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-tight">
                01 / Studio Identity
              </h2>
              {!isGuest && (
                <div className="inline-flex items-center gap-2 font-mono text-[11px]">
                  <span
                    className={`px-2 py-0.5 border ${
                      user?.emailVerified
                        ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {user?.emailVerified ? 'Verified Email' : 'Unverified Email'}
                  </span>
                  {!user?.emailVerified && (
                    <button
                      type="button"
                      onClick={() => void handleVerifyNow()}
                      className="px-2.5 py-0.5 bg-[#101010] text-[#F7F7F2] font-mono text-[11px] hover:bg-[#F5E642] hover:text-[#101010] border border-[#101010] transition-colors"
                    >
                      Verify email now
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-name"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  Display name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                />
              </div>

              {!isGuest && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-email"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    Account email
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    readOnly
                    value={user?.email ?? ''}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] min-h-[44px] cursor-not-allowed"
                  />
                </div>
              )}

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="settings-exp"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  Experience background
                </label>
                <select
                  id="settings-exp"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel | '')}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                >
                  <option value="">Unspecified</option>
                  <option value="beginner">Curious Explorer</option>
                  <option value="builder">AI / Vibe Builder</option>
                  <option value="developer">Frontend / Full-Stack Developer</option>
                  <option value="designer">Product Designer / Hybrid</option>
                </select>
              </div>
            </div>
          </section>
        )}

        {showPreferences && (
          <section className="space-y-5">
            <div className="border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-tight">
                {showProfile ? '02 / Visual & Motion Preferences' : '01 / Visual & Motion Preferences'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-theme"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  Color theme
                </label>
                <select
                  id="settings-theme"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                >
                  <option value="light">Warm White Editorial (#F7F7F2 — Default)</option>
                  <option value="dark">Near-Black Studio (#101010)</option>
                </select>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Applied across SpeakUI once saved.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-timezone"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  Activity journal timezone
                </label>
                <select
                  id="settings-timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                >
                  {timezoneOptions.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 flex items-center justify-between gap-4 p-4 bg-[var(--bg-canvas)] border border-[var(--border-strong)]">
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold">Reduced motion</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Replaces Drop, Shift, and Follow transitions with calm instant settles while keeping playgrounds interactive.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Reduced motion"
                  aria-checked={reducedMotion}
                  onClick={() => setReducedMotion((prev) => !prev)}
                  className={`w-12 h-6 p-0.5 border border-[var(--border-strong)] flex items-center transition-colors shrink-0 ${
                    reducedMotion ? 'bg-[#F5E642]' : 'bg-[var(--bg-surface)]'
                  }`}
                >
                  <span
                    className={`w-4.5 h-4.5 transition-transform border border-[#101010] ${
                      reducedMotion
                        ? 'translate-x-5.5 bg-[#101010]'
                        : 'translate-x-0 bg-[var(--ink-primary)]'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <div aria-live="polite" className="text-xs font-mono">
            {profileMsg && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold">
                <Check className="w-3.5 h-3.5" />
                {profileMsg}
              </span>
            )}
            {profileError && (
              <span className="text-[var(--danger-text)] font-semibold">{profileError}</span>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#101010] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border border-[#101010] transition-colors min-h-[44px]"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save preferences</span>
          </button>
        </div>
      </form>

      {/* Account Security, Export & Deletion */}
      {showProfile && (
        <>
          {!isGuest && (
            <form
              onSubmit={handlePasswordChange}
              className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                <ShieldCheck className="w-4 h-4 text-[var(--text-primary)]" />
                <h2 className="font-display text-lg font-bold uppercase tracking-tight">
                  Account Security
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cur-pw"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    Current password
                  </label>
                  <input
                    id="cur-pw"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-pw"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    New password (8+ characters)
                  </label>
                  <input
                    id="new-pw"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div aria-live="polite" className="text-xs font-mono">
                  {passwordMsg && (
                    <span className="px-2.5 py-1 bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold">
                      {passwordMsg}
                    </span>
                  )}
                  {passwordError && (
                    <span className="text-[var(--danger-text)] font-semibold">{passwordError}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[var(--bg-canvas)] border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] hover:border-[#101010] transition-colors min-h-[42px]"
                >
                  Update password
                </button>
              </div>
            </form>
          )}

          <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold uppercase tracking-tight">
                Portable Data Export
              </h2>
              <p className="text-xs text-[var(--text-secondary)] max-w-lg">
                Download your complete design vocabulary inventory and timestamped discovery journal as portable JSON.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleExportData()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#F5E642] text-[#101010] border border-[#101010] hover:bg-[#101010] hover:text-[#F7F7F2] transition-colors shrink-0 min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
          </div>

          <form
            onSubmit={handleDeleteAccount}
            className="border border-[var(--danger-border)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold uppercase tracking-tight text-[var(--danger-text)]">
                {isGuest ? 'Clear This Browser' : 'Delete Account'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {isGuest
                  ? 'Permanently deletes your saved design memory, activity history and settings from this browser.'
                  : 'Permanently deletes your account, sessions, saved design memory, and activity history.'}{' '}
                Type{' '}
                <code className="font-mono font-semibold text-[var(--text-primary)]">DELETE</code> to confirm.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                aria-label={isGuest ? 'Type DELETE to confirm' : 'Type DELETE to confirm account deletion'}
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="Type DELETE"
                className="px-3.5 py-2.5 text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[var(--danger-surface)] text-[var(--danger-text)] border border-[var(--danger-border)] min-h-[44px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isGuest ? 'Clear my progress' : 'Permanently delete account'}</span>
              </button>
            </div>
            {deleteError && (
              <p className="text-xs font-mono text-[var(--danger-text)]">{deleteError}</p>
            )}
          </form>
        </>
      )}
    </div>
  );
}
