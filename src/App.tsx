import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { guestStore } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';
import { ChunkBoundary } from '@/components/layout/ChunkBoundary';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { LandingPage } from '@/pages/LandingPage';

const loadDiscover = () => import('@/pages/DiscoveryHomePage');
const loadConcept = () => import('@/pages/ConceptLearningPage');
const loadExplore = () => import('@/pages/ExplorePage');
const loadPractice = () => import('@/pages/PracticePage');
const loadPaths = () => import('@/pages/PathsPage');

// Ask for the opened page at once, not after the session check. A failure is shown when the page renders.
const FIRST_PAGE: Record<string, (() => Promise<unknown>) | undefined> = {
  discover: loadDiscover,
  concept: loadConcept,
  concepts: loadConcept,
  explore: loadExplore,
  practice: loadPractice,
  paths: loadPaths,
};
const opened = window.location.pathname.split('/')[1] ?? '';
FIRST_PAGE[opened]?.().catch(() => undefined);
// Someone who has learned here before needs the whole library on these pages: ask for it now, not after the session check.
if (['discover', 'inventory', 'calendar', 'insights'].includes(opened) && guestStore().hasProgress()) guestStore().preload();

const DiscoveryHomePage = lazy(() => loadDiscover().then((m) => ({ default: m.DiscoveryHomePage })));
const ConceptLearningPage = lazy(() => loadConcept().then((m) => ({ default: m.ConceptLearningPage })));
const ExplorePage = lazy(() => loadExplore().then((m) => ({ default: m.ExplorePage })));
const PracticePage = lazy(() => loadPractice().then((m) => ({ default: m.PracticePage })));
const PathsPage = lazy(() => loadPaths().then((m) => ({ default: m.PathsPage })));
const AuthStudioPage = lazy(() =>
  import('@/pages/AuthPages').then((m) => ({ default: m.AuthStudioPage }))
);
const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const InventoryPage = lazy(() =>
  import('@/pages/InventoryPage').then((m) => ({ default: m.InventoryPage }))
);
const CalendarPage = lazy(() =>
  import('@/pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const StatisticsPage = lazy(() =>
  import('@/pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminStudioPage = lazy(() =>
  import('@/pages/AdminStudioPage').then((m) => ({ default: m.AdminStudioPage }))
);

/** Nobody at all, not even a guest, means the server did not answer. */
function UnreachablePage() {
  const { refreshUser } = useAuth();
  const [trying, setTrying] = useState(false);
  return (
    <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-8 py-20 space-y-6">
      <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[0.95]">SpeakUI can’t be reached.</h1>
      <p className="text-lg max-w-[52ch]">You may be offline, or our server is resting. What you have learned is safe.</p>
      <button
        type="button"
        disabled={trying}
        onClick={() => {
          setTrying(true);
          void refreshUser().then(() => setTrying(false));
        }}
        className="inline-flex items-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold disabled:opacity-60"
      >
        <RotateCcw className="w-4 h-4" />
        {trying ? 'Trying…' : 'Try again'}
      </button>
    </div>
  );
}

function ProtectedRoute({
  children,
  adminOnly = false,
  allowUnonboarded = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
  allowUnonboarded?: boolean;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <SpeakUILoader label="Opening SpeakUI studio…" />;
  }

  if (!user) {
    return <UnreachablePage />;
  }

  if (!allowUnonboarded && !user.onboardingCompleted && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  if (allowUnonboarded && user.onboardingCompleted && location.pathname === '/onboarding') {
    return <Navigate to="/discover" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/discover" replace />;
  }

  return <>{children}</>;
}

function NotFoundPage() {
  // The host answers every address with the app, so this is what tells a search engine there is no page here.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.append(meta);
    return () => meta.remove();
  }, []);
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
      <span className="inline-block px-2.5 py-1 bg-[#F5E642] text-[#101010] border border-[#101010] font-mono text-xs font-semibold">
        404 / UNMAPPED ROUTE
      </span>
      <h1 className="font-display text-3xl font-bold uppercase">Nothing framed at this address.</h1>
      <p className="text-sm text-[var(--text-secondary)]">
        The route you requested is outside the SpeakUI catalog.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border border-[var(--ink-primary)] transition-colors"
      >
        Return to SpeakUI
      </Link>
    </div>
  );
}

/** A page whose file cannot be fetched says so, and another page still opens. */
function Pages({ children }: { children: React.ReactNode }) {
  return (
    <ChunkBoundary resetKey={useLocation().pathname}>
      <Suspense fallback={<SpeakUILoader />}>{children}</Suspense>
    </ChunkBoundary>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell>
          <Pages>
            <Routes>
              <Route path="/" element={<LandingPage />} />

              {/* Single persistent AuthStudioPage layout route across /auth, /login, /register, /forgot-password
                  so Sign-Up <-> Sign-In transitions preserve typed form inputs and run continuous 60fps FLIP motion */}
              <Route element={<AuthStudioPage />}>
                <Route path="/auth" element={null} />
                <Route path="/login" element={null} />
                <Route path="/register" element={null} />
                <Route path="/forgot-password" element={null} />
              </Route>

              {/* Public & Authenticated UI Reference Exhibition */}
              <Route path="/explore" element={<ExplorePage />} />

              <Route path="/about" element={<AboutPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/paths" element={<PathsPage />} />
              <Route path="/paths/:id" element={<PathsPage />} />

              {/* Public & Authenticated Concept Design Laboratory */}
              <Route path="/concept/:slug" element={<ConceptLearningPage />} />
              <Route path="/concepts/:slug" element={<ConceptLearningPage />} />

              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute allowUnonboarded>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/discover"
                element={
                  <ProtectedRoute>
                    <DiscoveryHomePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventory"
                element={
                  <ProtectedRoute>
                    <InventoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventory/:slug"
                element={
                  <ProtectedRoute>
                    <ConceptLearningPage fromInventory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/calendar"
                element={
                  <ProtectedRoute>
                    <CalendarPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/insights"
                element={
                  <ProtectedRoute>
                    <StatisticsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/statistics" element={<Navigate to="/insights" replace />} />

              {/* Persistent Settings layout route across /settings, /settings/profile, /settings/preferences */}
              <Route
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              >
                <Route path="/settings" element={null} />
                <Route path="/settings/profile" element={null} />
                <Route path="/settings/preferences" element={null} />
              </Route>

              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminStudioPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Pages>
        </AppShell>
      </AuthProvider>
    </BrowserRouter>
  );
}
