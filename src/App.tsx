import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { LandingPage } from '@/pages/LandingPage';
import { AuthStudioPage } from '@/pages/AuthPages';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DiscoveryHomePage } from '@/pages/DiscoveryHomePage';
import { ConceptLearningPage } from '@/pages/ConceptLearningPage';

const ExplorePage = lazy(() =>
  import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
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
const AdminStudioPage = lazy(() =>
  import('@/pages/AdminStudioPage').then((m) => ({ default: m.AdminStudioPage }))
);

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
    return <Navigate to="/login" replace />;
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
        className="inline-flex items-center px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#101010] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border border-[#101010] transition-colors"
      >
        Return to SpeakUI
      </Link>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell>
          <Suspense fallback={<SpeakUILoader />}>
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
          </Suspense>
        </AppShell>
      </AuthProvider>
    </BrowserRouter>
  );
}
