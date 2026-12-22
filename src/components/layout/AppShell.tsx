import React, { useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import {
  BarChart2,
  BookMarked,
  Calendar,
  Compass,
  Grid2x2,
  LogOut,
  Search,
  Settings,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SpeakUIWordmark } from '@/components/brand/SpeakUIMark';
import { MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { WorldTransition } from '@/components/layout/WorldTransition';

const PRIMARY_DESTINATIONS = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/explore', label: 'Explore', icon: Grid2x2 },
  { to: '/inventory', label: 'Inventory', icon: BookMarked },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/insights', label: 'Insights', icon: BarChart2 },
];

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
  if (pathname === '/inventory') return 'inventory';
  if (pathname === '/calendar') return 'calendar';
  if (pathname.startsWith('/concept/') || pathname.startsWith('/inventory/')) return 'lab';
  return undefined;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const routeFamily = getRouteFamily(location.pathname);

  // Scroll to top only when moving between distinct top-level route families
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [routeFamily]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isAuthPage = routeFamily === 'auth';
  const world = getWorld(location.pathname);

  return (
    // In-app reduced motion reaches every framer animation, not only the ones that check it themselves.
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div
      data-world={world}
      className={`min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-500 motion-reduce:transition-none ${
        user ? 'pb-16 lg:pb-0' : ''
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-15 flex items-center justify-between gap-4">
          <Link
            to={user ? '/discover' : '/'}
            aria-label="SpeakUI Home"
            className="inline-flex items-center min-h-[42px]"
          >
            <SpeakUIWordmark size="md" />
          </Link>

          {user ? (
            <>
              {/* Center: Four Primary Destinations with Traveling Signal Yellow Indicator */}
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-7 h-full"
              >
                {PRIMARY_DESTINATIONS.map((item) => {
                  const active =
                    location.pathname === item.to ||
                    location.pathname.startsWith(`${item.to}/`);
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
                  to="/inventory?focus=search"
                  aria-label="Search inventory"
                  title="Search your design memory"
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
                  aria-label="Account and settings"
                  title={
                    !user.emailVerified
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
                  <span className="hidden sm:inline max-w-[115px] truncate">
                    {user.displayName}
                  </span>
                  {!user.emailVerified && (
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0"
                    />
                  )}
                </NavLink>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors min-h-[36px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Out</span>
                </button>
              </div>
            </>
          ) : (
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
                  <Link
                    to="/login"
                    className="inline-flex items-center whitespace-nowrap px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] transition-colors min-h-[40px]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center whitespace-nowrap px-4 py-2 text-xs font-semibold bg-[#101010] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border border-[#101010] transition-colors min-h-[40px]"
                  >
                    Start discovering
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Calm, Persistent Main Stage (no unnecessary full-tree remounting on route clicks) */}
      <main id="main-content" className="flex-1 overflow-x-clip">
        {children}
      </main>

      {/* Mobile Compact Bottom Navigation (5 Primary Destinations, 54px touch targets) */}
      {user && (
        <nav
          aria-label="Mobile navigation"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-canvas)] transition-colors duration-500 motion-reduce:transition-none border-t-2 border-[var(--border-strong)] grid grid-cols-5"
        >
          {PRIMARY_DESTINATIONS.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[54px] text-[10px] sm:text-[11px] transition-colors ${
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
        </nav>
      )}

      <WorldTransition worldKey={world ?? (location.pathname === '/insights' ? 'insights' : undefined)} disabled={reducedMotion} />
    </div>
    </MotionConfig>
  );
}
