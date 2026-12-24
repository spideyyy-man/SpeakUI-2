import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import {
  BarChart2,
  BookMarked,
  Calendar,
  Compass,
  Grid2x2,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Route,
  Search,
  Settings,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { guestStore } from '@/lib/api';
import { SpeakUIWordmark } from '@/components/brand/SpeakUIMark';
import { MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { useScrollMemory } from '@/lib/useScrollMemory';
import { useTitle } from '@/lib/useTitle';
import { WorldTransition } from '@/components/layout/WorldTransition';

const PRIMARY_DESTINATIONS = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/explore', label: 'Explore', icon: Grid2x2 },
  { to: '/practice', label: 'Practice', icon: MessageCircle },
  { to: '/paths', label: 'Paths', icon: Route },
  { to: '/inventory', label: 'Inventory', icon: BookMarked },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/insights', label: 'Insights', icon: BarChart2 },
];
// A phone has room for four and a way to the rest.
const ON_BAR = ['/discover', '/explore', '/practice', '/inventory'];
const BAR_ITEMS = PRIMARY_DESTINATIONS.filter((d) => ON_BAR.includes(d.to));
const MORE_ITEMS = PRIMARY_DESTINATIONS.filter((d) => !ON_BAR.includes(d.to));

const TITLES: Record<string, string> = {
  '/': 'SpeakUI',
  auth: 'Sign in',
  settings: 'Settings',
  '/onboarding': 'Welcome',
  '/admin': 'Studio',
  '/about': 'About',
  ...Object.fromEntries(PRIMARY_DESTINATIONS.filter((d) => d.to !== '/paths').map((d) => [d.to, d.label])),
};
/** Lessons and paths name themselves; everything else is named here. */
const titleFor = (family: string) => TITLES[family] ?? (/^\/(concepts?|inventory|paths)(\/|$)/.test(family) ? undefined : 'Not found');

const isAt = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);

function getRouteFamily(pathname: string): string {
  if (
    pathname === '/auth' ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password'
  ) {
    return 'auth';
  }
  if (pathname.startsWith('/settings')) {
    return 'settings';
  }
  return pathname;
}

// Each primary destination is its own world; tokens live in styles/index.css.
function getWorld(pathname: string): string | undefined {
  if (pathname === '/discover') return 'discover';
  if (pathname === '/explore') return 'explore';
  if (pathname === '/practice') return 'practice';
  if (isAt(pathname, '/paths')) return 'paths';
  if (pathname === '/inventory') return 'inventory';
  if (pathname === '/calendar') return 'calendar';
  if (/^\/(concepts?|inventory)\//.test(pathname)) return 'lab';
  return undefined;
}

/** The destinations that do not fit on the phone bar, opened above it. Remounted, so closed, on every move. */
function MoreDestinations({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const active = MORE_ITEMS.some((d) => isAt(pathname, d.to));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="contents"
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="more-destinations"
        onClick={() => setOpen((o) => !o)}
        className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[54px] text-[11px] sm:text-xs transition-colors ${
          active || open ? 'font-bold text-[var(--ink-primary)] bg-[#F5E642]/20' : 'font-medium text-[var(--text-secondary)]'
        }`}
      >
        {active && <span className="absolute top-0 left-2 right-2 h-[3px] bg-[#F5E642] border-b border-x border-[#101010]" />}
        <MoreHorizontal className="w-4 h-4" />
        <span>More</span>
      </button>
      <ul
        id="more-destinations"
        hidden={!open}
        className="absolute right-0 bottom-full m-0 p-0 list-none w-56 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] divide-y divide-[var(--border-subtle)]"
      >
        {MORE_ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink to={to} className="flex items-center gap-3 px-4 min-h-[52px] text-base font-semibold hover:bg-[var(--bg-surface)]">
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isGuest, accountsAvailable, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const routeFamily = getRouteFamily(location.pathname);

  useScrollMemory(routeFamily);

  // The link that led here is gone with its page: start keyboards and screen readers at the new one, unless it took the focus itself.
  const shownPath = useRef(location.pathname);
  useEffect(() => {
    if (shownPath.current === location.pathname) return;
    shownPath.current = location.pathname;
    if (document.activeElement === document.body) document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [location.pathname]);

  const [logoutFailed, setLogoutFailed] = useState(false);
  const handleLogout = async () => {
    setLogoutFailed(false);
    try {
      await logout();
      navigate('/');
    } catch {
      setLogoutFailed(true);
    }
  };

  // Ctrl+K or Cmd+K searches the library from anywhere, except while typing or with something open on top.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.defaultPrevented) return;
      const at = e.target as HTMLElement;
      if (at.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('[role="dialog"], dialog[open]')) return;
      e.preventDefault();
      navigate('/explore?focus=search');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  const isAuthPage = routeFamily === 'auth';
  const world = getWorld(location.pathname);
  // A visitor meets the public header first; inside the app a guest gets the same navigation as anyone.
  const isPublicPage = isAuthPage || location.pathname === '/';
  const inApp = user !== null && !(isGuest && isPublicPage);
  useTitle(titleFor(routeFamily));

  // A phone's browser bar takes the colour of the section under it.
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ground = getComputedStyle(shellRef.current!).getPropertyValue('--bg-canvas').trim();
    if (ground) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground);
  }, [world, user]);

  return (
    // In-app reduced motion reaches every framer animation, not only the ones that check it themselves.
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div
      ref={shellRef}
      data-world={world}
      className={`min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-500 motion-reduce:transition-none ${
        inApp ? 'pb-16 lg:pb-0' : ''
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#F5E642] focus:text-[#101010] focus:border-2 focus:border-[#101010] focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Slim Cohesive Editorial Top Navigation */}
      <header className="sticky top-0 z-40 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-b border-[var(--border-strong)] transition-colors duration-500 motion-reduce:transition-none">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-15 flex items-center justify-between gap-4">
          <Link
            to={inApp ? '/discover' : '/'}
            aria-label="SpeakUI Home"
            className="inline-flex items-center min-h-[42px]"
          >
            <SpeakUIWordmark size="md" />
          </Link>

          {inApp ? (
            <>
              {/* Center: primary destinations with the travelling yellow marker */}
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-4 xl:gap-7 h-full"
              >
                {PRIMARY_DESTINATIONS.map((item) => {
                  const active = isAt(location.pathname, item.to);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={`relative h-full inline-flex items-center px-1 text-sm transition-colors ${
                        active
                          ? 'font-bold text-[var(--ink-primary)]'
                          : 'font-medium text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <motion.span
                          layoutId={reducedMotion ? undefined : 'speakui-desktop-nav-marker'}
                          transition={MOTION_TOKENS.indicatorSpring}
                          className="absolute bottom-0 left-0 right-0 h-[3.5px] bg-[#F5E642] border-t border-x border-[#101010]"
                        />
                      )}
                    </NavLink>
                  );
                })}
              </nav>

              {/* Right: Secondary Search, Profile/Settings, Admin & Logout */}
              <div className="flex items-center gap-2">
                <Link
                  to="/explore?focus=search"
                  aria-label="Search the library"
                  aria-keyshortcuts="Control+K Meta+K"
                  title="Search the library (Ctrl K)"
                  className="inline-flex items-center justify-center w-9 h-9 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors"
                >
                  <Search className="w-4 h-4" />
                </Link>

                {user.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors min-h-[36px] ${
                        isActive
                          ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                          : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      }`
                    }
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Studio</span>
                  </NavLink>
                )}

                <NavLink
                  to="/settings"
                  aria-label={isGuest ? 'Settings' : 'Account and settings'}
                  title={
                    !isGuest && !user.emailVerified
                      ? 'Account & settings (email verification available)'
                      : 'Account & settings'
                  }
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium border transition-colors min-h-[36px] ${
                      isActive
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-[var(--border-strong)]'
                        : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`
                  }
                >
                  <Settings className="w-3.5 h-3.5" />
                  {!isGuest && (
                    <span className="hidden sm:inline lg:hidden xl:inline max-w-[115px] truncate">
                      {user.displayName}
                    </span>
                  )}
                  {!isGuest && !user.emailVerified && (
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0"
                    />
                  )}
                </NavLink>

                {isGuest && accountsAvailable && (
                  <Link
                    to="/login"
                    className="inline-flex items-center whitespace-nowrap px-3 text-xs font-semibold border border-[var(--border-strong)] hover:bg-[var(--bg-surface)] transition-colors min-h-[36px]"
                  >
                    Sign in
                  </Link>
                )}
                {!isGuest && (
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors min-h-[36px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Out</span>
                </button>
                )}
              </div>
            </>
          ) : loading && !isPublicPage ? null : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/explore"
                className={`${isAuthPage ? 'inline-flex' : 'hidden sm:inline-flex'} items-center px-3 py-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] transition-colors min-h-[40px]`}
              >
                Explore
              </Link>
              <Link
                to="/concept/dropdown-menu"
                className="hidden md:inline-flex items-center px-3 py-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] transition-colors min-h-[40px]"
              >
                Example Lab
              </Link>
              {!isAuthPage && (
                <>
                  {accountsAvailable && (
                  <Link
                    to="/login"
                    className="inline-flex items-center whitespace-nowrap px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] transition-colors min-h-[40px]"
                  >
                    Sign in
                  </Link>
                  )}
                  <Link
                    to="/discover"
                    className="inline-flex items-center whitespace-nowrap px-4 py-2 text-xs font-semibold bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border border-[var(--ink-primary)] transition-colors min-h-[40px]"
                  >
                    Start discovering
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {logoutFailed && (
        <p role="alert" className="m-0 px-4 sm:px-6 lg:px-8 py-2.5 bg-[#101010] text-[#F5E642] text-sm font-semibold">
          You are still signed in: SpeakUI couldn’t be reached. Please try again.
        </p>
      )}

      {isGuest && guestStore().isUnsaved() && (
        <p role="alert" data-testid="unsaved-notice" className="m-0 px-4 sm:px-6 lg:px-8 py-2.5 bg-[#101010] text-[#F5E642] text-sm font-semibold">
          This browser won’t store your progress, so it will be gone when you close this tab.{' '}
          <Link to="/settings" className="underline underline-offset-4">Download a copy in Settings</Link>
        </p>
      )}

      {/* Calm, Persistent Main Stage (no unnecessary full-tree remounting on route clicks) */}
      <main id="main-content" tabIndex={-1} className="flex-1 overflow-x-clip focus:outline-none focus-visible:shadow-none">
        {children}
      </main>

      {/* Mobile bottom navigation: four destinations and the rest, 54px touch targets */}
      {inApp && (
        <nav
          aria-label="Mobile navigation"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-canvas)] transition-colors duration-500 motion-reduce:transition-none border-t-2 border-[var(--border-strong)] grid grid-cols-5"
        >
          {BAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isAt(location.pathname, item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[54px] text-[11px] sm:text-xs transition-colors ${
                  active
                    ? 'font-bold text-[var(--ink-primary)] bg-[#F5E642]/20'
                    : 'font-medium text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-2 right-2 h-[3px] bg-[#F5E642] border-b border-x border-[#101010]" />
                )}
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </NavLink>
            );
          })}
          <MoreDestinations key={location.pathname} pathname={location.pathname} />
        </nav>
      )}

      <WorldTransition worldKey={world ?? (location.pathname === '/insights' ? 'insights' : undefined)} disabled={reducedMotion} />
    </div>
    </MotionConfig>
  );
}
