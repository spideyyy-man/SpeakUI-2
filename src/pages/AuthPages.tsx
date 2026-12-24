import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, FastForward } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { SpeakUIWordmark } from '@/components/brand/SpeakUIMark';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';

type AuthMode = 'register' | 'login' | 'forgot';

const INTRO_STORAGE_KEY = 'speakui_auth_intro_done_v1';

const STUDIO_SPECIMENS = [
  { plain: '“Something that opens below the arrow”', term: 'Dropdown Menu', tag: 'COMPONENT' },
  { plain: '“Background turns frosted behind popup”', term: 'Backdrop Blur', tag: 'VISUAL EFFECT' },
  { plain: '“Items cascade in one after another”', term: 'Staggered Motion', tag: 'CHOREOGRAPHY' },
];

function deriveModeFromPath(pathname: string, search: string): AuthMode {
  const params = new URLSearchParams(search);
  const qMode = params.get('mode');
  if (pathname === '/login' || qMode === 'login') return 'login';
  if (pathname === '/forgot-password' || qMode === 'forgot') return 'forgot';
  return 'register';
}

export function AuthStudioPage({ initialMode }: { initialMode?: AuthMode }) {
  const { user, isGuest, accountsAvailable, loading: authLoading, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const resolvedMode = initialMode ?? deriveModeFromPath(location.pathname, location.search);
  const [mode, setMode] = useState<AuthMode>(resolvedMode);

  // Keep mode synchronized with URL changes (including Browser Back / Forward)
  useEffect(() => {
    setMode(initialMode ?? deriveModeFromPath(location.pathname, location.search));
  }, [initialMode, location.pathname, location.search]);

  // Opening sequence: crisp (~0.92s), skippable, skipped automatically on reduced-motion or repeat visits
  const [introActive, setIntroActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  });

  useEffect(() => {
    if (!introActive) return;
    if (reducedMotion) {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      setIntroActive(false);
      return;
    }
    const timer = window.setTimeout(() => {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      setIntroActive(false);
    }, 920);
    return () => window.clearTimeout(timer);
  }, [introActive, reducedMotion]);

  const skipIntro = () => {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    setIntroActive(false);
  };

  // Interactive vocabulary preview inside editorial column
  const [specimenIdx, setSpecimenIdx] = useState(0);

  // Persistent form state preserved across Sign-Up <-> Sign-In <-> Recovery transitions
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<'name' | 'email' | 'password' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Forgot-password inline states
  const [resetStage, setResetStage] = useState<'request' | 'confirm' | 'done'>('request');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const switchMode = (nextMode: AuthMode) => {
    setError(null);
    setErrorField(null);
    setMode(nextMode);
    const targetPath =
      nextMode === 'login'
        ? '/login'
        : nextMode === 'forgot'
          ? '/forgot-password'
          : '/register';
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  };

  if (!authLoading && user && !isGuest) {
    return <Navigate to={user.onboardingCompleted ? '/discover' : '/onboarding'} replace />;
  }

  if (!accountsAvailable) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 space-y-5">
        <h1 className="font-display text-3xl font-bold">You don’t need an account here.</h1>
        <p className="text-base text-[var(--text-secondary)]">
          This site has no accounts. Every lesson is open, and what you learn is kept in this browser.
        </p>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-semibold bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[var(--ink-primary)] transition-colors min-h-[48px]"
        >
          Start discovering
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorField(null);

    if (mode === 'register' && !displayName.trim()) {
      setError('Enter a display name for your SpeakUI studio pass.');
      setErrorField('name');
      nameInputRef.current?.focus();
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address (for example, alex@domain.com).');
      setErrorField('email');
      emailInputRef.current?.focus();
      return;
    }

    if (mode === 'register') {
      if (password.length < 8) {
        setError('Use at least 8 characters for your password.');
        setErrorField('password');
        passwordInputRef.current?.focus();
        return;
      }
      setSubmitting(true);
      try {
        await register(email.trim(), password, displayName.trim());
        navigate('/onboarding');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Enter your password to sign in.');
        setErrorField('password');
        passwordInputRef.current?.focus();
        return;
      }
      setSubmitting(true);
      try {
        const u = await login(email.trim(), password);
        navigate(u.onboardingCompleted ? '/discover' : '/onboarding');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid email or password.');
        setErrorField('password');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Enter your account email address to request a recovery token.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ issued: boolean; resetPreviewToken?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email: email.trim() }),
        }
      );
      if (res.resetPreviewToken) setResetToken(res.resetPreviewToken);
      setResetStage('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request recovery token.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      setResetStage('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired reset token.');
    } finally {
      setSubmitting(false);
    }
  };

  // Coordinated multi-layer spatial coordinates
  const isLoginLayout = mode === 'login';
  const gridShiftX = reducedMotion ? 0 : isLoginLayout ? -36 : mode === 'forgot' ? -18 : 0;
  const activeSpecimen = STUDIO_SPECIMENS[specimenIdx] ?? STUDIO_SPECIMENS[0]!;

  return (
    <div className="relative min-h-[calc(100vh-3.75rem)] overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-center">
      {/* LAYER 1: Counter-Shifting Architectural Blueprint Grid (GPU transform only) */}
      <motion.div
        aria-hidden="true"
        animate={{ x: gridShiftX }}
        transition={reducedMotion ? { duration: 0 } : MOTION_TOKENS.shift}
        className="pointer-events-none absolute -inset-16 speak-blueprint-grid will-change-transform"
      />

      {/* Corner Registration Marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 border border-[var(--border-subtle)]/50 hidden sm:block"
      >
        <span className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t-2 border-l-2 border-[var(--border-strong)]" />
        <span className="absolute -top-1.5 -right-1.5 w-3 h-3 border-t-2 border-r-2 border-[var(--border-strong)]" />
        <span className="absolute -bottom-1.5 -left-1.5 w-3 h-3 border-b-2 border-l-2 border-[var(--border-strong)]" />
        <span className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b-2 border-r-2 border-[var(--border-strong)]" />
      </div>

      {/* OPENING SEQUENCE OVERLAY (~0.92s physical Drop + Masked Wordmark Reveal, skippable) */}
      <AnimatePresence>
        {introActive && (
          <motion.div
            key="speakui-auth-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: MOTION_EASE.settle } }}
            className="fixed inset-0 z-50 bg-[var(--bg-canvas)] speak-blueprint-grid flex flex-col items-center justify-center p-6"
          >
            <button
              type="button"
              onClick={skipIntro}
              className="absolute top-5 right-5 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] min-h-[40px]"
            >
              <span>Skip intro</span>
              <FastForward className="w-3.5 h-3.5" />
            </button>

            <div className="flex flex-col items-center gap-5">
              <div className="relative flex items-center justify-center w-20 h-20">
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.12, duration: 0.24, ease: MOTION_EASE.settle }}
                  className="absolute inset-0 border-2 border-[var(--border-strong)]"
                />
                <motion.div
                  initial={{ y: -130, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 26,
                    mass: 1,
                  }}
                  className="w-10 h-10 bg-[#F5E642] border-2 border-[#101010]"
                />
              </div>

              <motion.div
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ delay: 0.2, duration: 0.36, ease: MOTION_EASE.settle }}
              >
                <SpeakUIWordmark size="lg" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36, duration: 0.24, ease: MOTION_EASE.settle }}
                className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)] text-center"
              >
                Learn to speak the language of UI.
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN TWO-REGION INTERACTING COMPOSITION (Continuous FLIP layout across mode switches) */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
          {/* REGION A: EDITORIAL BRAND & LIVE VOCABULARY SPECIMEN (Glides Left <-> Right) */}
          <motion.section
            layout={reducedMotion ? false : 'position'}
            transition={MOTION_TOKENS.shift}
            className={`lg:col-span-7 z-10 flex flex-col justify-between p-6 sm:p-10 border border-[var(--border-strong)] bg-[var(--bg-canvas)]/95 relative ${
              isLoginLayout ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            {/* Traveling Signal Yellow Geometric Anchor Marker */}
            <motion.div
              layoutId={reducedMotion ? undefined : 'speakui-auth-yellow-block'}
              transition={MOTION_TOKENS.shift}
              aria-hidden="true"
              className={`w-8 h-8 bg-[#F5E642] border-2 border-[#101010] absolute -top-4 ${
                isLoginLayout ? 'right-8' : 'left-8'
              }`}
            />

            <div className="space-y-6 pt-2">
              <div className="flex items-center justify-between gap-4">
                <SpeakUIWordmark size="md" />
                <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                  {mode === 'register'
                    ? '01 / NEW READER'
                    : mode === 'login'
                      ? '02 / STUDIO RETURN'
                      : '03 / ACCESS RECOVERY'}
                </span>
              </div>

              {/* Clean, Non-Clipping Directional Headline Reveal */}
              <div className="overflow-hidden pb-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={mode}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: MOTION_EASE.settle }}
                    className="space-y-3"
                  >
                    <h1
                      style={{ fontSize: 'clamp(1.95rem, 3.5vw, 3.05rem)', lineHeight: 1.06 }}
                      className="font-display font-bold uppercase tracking-[-0.035em]"
                    >
                      {mode === 'register'
                        ? 'Your ideas deserve better vocabulary.'
                        : mode === 'login'
                          ? 'See beyond what you noticed yesterday.'
                          : 'Restore access to your design memory.'}
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-[48ch] leading-relaxed">
                      {mode === 'register'
                        ? 'You already have visual ideas. SpeakUI teaches you the exact components, motion, and layout terms to express them.'
                        : mode === 'login'
                          ? 'Step back into your active discovery and personal reference archive—zero streak pressure.'
                          : 'Generate a one-time recovery token below without leaving the studio.'}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Interactive Micro-Demonstration inside Auth Editorial Region */}
            <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Visual Idea → Design Language
                </span>
                <div className="flex items-center gap-1">
                  {STUDIO_SPECIMENS.map((sp, i) => (
                    <button
                      key={sp.term}
                      type="button"
                      onClick={() => setSpecimenIdx(i)}
                      aria-label={`Preview specimen ${i + 1}`}
                      className={`w-7 h-7 font-mono text-[11px] border transition-colors ${
                        i === specimenIdx
                          ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs italic text-[var(--text-secondary)]">
                    {activeSpecimen.plain}
                  </div>
                  <div className="font-display text-base font-bold text-[var(--ink-primary)]">
                    → {activeSpecimen.term}
                  </div>
                </div>
                <span className="self-start sm:self-center px-2 py-1 bg-[#101010] text-[#F5E642] font-mono text-[10px] tracking-widest uppercase">
                  {activeSpecimen.tag}
                </span>
              </div>
            </div>
          </motion.section>

          {/* REGION B: ARCHITECTURAL FORM PANEL (Glides Right <-> Left in coordination, elevated z-20) */}
          <motion.section
            layout={reducedMotion ? false : 'position'}
            transition={MOTION_TOKENS.shift}
            style={{ boxShadow: '6px 6px 0px var(--offset-shadow-color)' }}
            className={`lg:col-span-5 z-20 flex flex-col justify-between p-6 sm:p-9 border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)] relative ${
              isLoginLayout ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            {mode === 'forgot' ? (
              <motion.div
                key="form-forgot"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: MOTION_EASE.settle }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="inline-block px-2 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold uppercase tracking-widest border border-[#101010]">
                    Password recovery
                  </span>
                  <h2 className="font-display text-2xl font-bold pt-1">Reset credentials</h2>
                </div>

                {resetStage === 'request' && (
                  <form onSubmit={handleRequestReset} className="space-y-5" noValidate>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reset-email"
                        className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-primary)]"
                      >
                        Email address
                      </label>
                      <input
                        id="reset-email"
                        name="email"
                        type="email"
                        required
                        spellCheck={false}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@domain.com…"
                        className="w-full px-2.5 py-2.5 text-sm bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b-2 border-[var(--border-strong)] focus:bg-[#F5E642]/15 transition-colors focus:outline-none min-h-[44px]"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="p-3 bg-[#101010] text-[#F5E642] text-xs font-mono flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-between px-5 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[var(--ink-primary)] text-sm font-semibold transition-colors min-h-[48px]"
                    >
                      <span>{submitting ? 'Issuing token…' : 'Send recovery token'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {resetStage === 'confirm' && (
                  <form onSubmit={handleConfirmReset} className="space-y-5" noValidate>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reset-token"
                        className="block font-mono text-[11px] uppercase tracking-wider"
                      >
                        Recovery token
                      </label>
                      <input
                        id="reset-token"
                        name="resetToken"
                        type="text"
                        required
                        spellCheck={false}
                        autoComplete="off"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        className="w-full px-2.5 py-2.5 text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reset-new-pw"
                        className="block font-mono text-[11px] uppercase tracking-wider"
                      >
                        New password (8+ characters)
                      </label>
                      <input
                        id="reset-new-pw"
                        name="newPassword"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-2.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[44px]"
                      />
                    </div>
                    {error && (
                      <div role="alert" className="p-3 bg-[#101010] text-[#F5E642] text-xs font-mono">
                        {error}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-between px-5 py-3.5 bg-[#F5E642] text-[#101010] border-2 border-[#101010] text-sm font-semibold min-h-[48px]"
                    >
                      <span>{submitting ? 'Updating…' : 'Update password'}</span>
                      <Check className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {resetStage === 'done' && (
                  <div className="space-y-4">
                    <div className="p-3.5 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs font-medium flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Password updated. Sign in with your new credentials.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetStage('request');
                        switchMode('login');
                      }}
                      className="w-full py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-sm font-semibold min-h-[46px]"
                    >
                      Continue to Sign in
                    </button>
                  </div>
                )}

                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] min-h-[36px]"
                  >
                    ← Back to Sign in
                  </button>
                </div>
              </motion.div>
            ) : (
              /* Shared Persistent Form Architecture: zero input unmount or overlap during Sign-Up <-> Sign-In */
              <div className="flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={mode}
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: MOTION_EASE.settle }}
                      className="space-y-1.5"
                    >
                      <span className="inline-block px-2 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold uppercase tracking-widest border border-[#101010]">
                        {mode === 'register' ? 'Start discovering' : 'Welcome back'}
                      </span>
                      <h2 className="font-display text-2xl font-bold">
                        {mode === 'register' ? 'Create your studio pass' : 'Sign in to SpeakUI'}
                      </h2>
                    </motion.div>
                  </AnimatePresence>

                  <form onSubmit={handleAuthSubmit} className="space-y-4" noValidate>
                    <AnimatePresence initial={false}>
                      {mode === 'register' && (
                        <motion.div
                          key="display-name-row"
                          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: MOTION_EASE.settle }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-1 pb-1">
                            <label
                              htmlFor="auth-name"
                              className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-primary)]"
                            >
                              Display name
                            </label>
                            <input
                              ref={nameInputRef}
                              id="auth-name"
                              name="displayName"
                              type="text"
                              required
                              autoComplete="name"
                              aria-invalid={errorField === 'name'}
                              value={displayName}
                              onChange={(e) => {
                                setDisplayName(e.target.value);
                                if (errorField === 'name') setErrorField(null);
                              }}
                              placeholder="Alex Rivera…"
                              className={`w-full px-2.5 py-2.5 text-sm bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b-2 transition-colors focus:outline-none min-h-[44px] ${
                                errorField === 'name'
                                  ? 'border-[#101010] bg-[#F5E642]/30'
                                  : 'border-[var(--border-strong)] focus:bg-[#F5E642]/15'
                              }`}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="space-y-1">
                      <label
                        htmlFor="auth-email"
                        className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-primary)]"
                      >
                        Email address
                      </label>
                      <input
                        ref={emailInputRef}
                        id="auth-email"
                        name="email"
                        type="email"
                        required
                        spellCheck={false}
                        autoComplete="email"
                        aria-invalid={errorField === 'email'}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorField === 'email') setErrorField(null);
                        }}
                        placeholder="alex@domain.com…"
                        className={`w-full px-2.5 py-2.5 text-sm bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b-2 transition-colors focus:outline-none min-h-[44px] ${
                          errorField === 'email'
                            ? 'border-[#101010] bg-[#F5E642]/30'
                            : 'border-[var(--border-strong)] focus:bg-[#F5E642]/15'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="auth-password"
                          className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-primary)]"
                        >
                          {mode === 'register' ? 'Password (minimum 8 characters)' : 'Password'}
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setResetStage('request');
                              switchMode('forgot');
                            }}
                            className="text-xs font-mono underline underline-offset-4 text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          ref={passwordInputRef}
                          id="auth-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={mode === 'register' ? 8 : 1}
                          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                          aria-invalid={errorField === 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorField === 'password') setErrorField(null);
                          }}
                          placeholder={mode === 'register' ? 'At least 8 characters…' : '••••••••'}
                          className={`w-full px-2.5 py-2.5 pr-11 text-sm bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b-2 transition-colors focus:outline-none min-h-[44px] ${
                            errorField === 'password'
                              ? 'border-[#101010] bg-[#F5E642]/30'
                              : 'border-[var(--border-strong)] focus:bg-[#F5E642]/15'
                          }`}
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        aria-live="polite"
                        className="flex items-start gap-2 p-3 bg-[#101010] text-[#F5E642] text-xs font-mono"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-between px-5 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[var(--ink-primary)] text-sm font-semibold transition-colors disabled:opacity-70 min-h-[48px]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {submitting && (
                          <span className="relative w-5 h-3 inline-flex items-center">
                            <span className="w-full h-[1.5px] bg-current" />
                            <span className="absolute w-2 h-2 bg-[#F5E642] border border-[#101010] animate-marker-align" />
                          </span>
                        )}
                        <span>
                          {submitting
                            ? mode === 'register'
                              ? 'Creating studio pass…'
                              : 'Entering studio…'
                            : mode === 'register'
                              ? 'Create account'
                              : 'Sign in'}
                        </span>
                      </span>
                      <span className="w-6 h-6 bg-[#F5E642] text-[#101010] border border-[#101010] inline-flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </form>
                </div>

                {/* Coordinated Mode Switch Trigger */}
                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    {mode === 'register' ? 'Already have an account?' : 'New to SpeakUI?'}
                  </span>
                  <button
                    type="button"
                    data-testid="auth-mode-switch"
                    onClick={() => switchMode(mode === 'register' ? 'login' : 'register')}
                    className="px-3 py-1.5 font-mono font-semibold uppercase tracking-wider bg-[var(--bg-surface)] hover:bg-[#F5E642] hover:text-[#101010] border border-[var(--border-strong)] transition-colors min-h-[38px]"
                  >
                    {mode === 'register' ? 'Sign in ↔' : 'Create account ↔'}
                  </button>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {mode === 'register' && 'Anything you learned in this browser moves to your new account. '}
                  <Link to="/discover" className="underline underline-offset-4 hover:text-[var(--ink-primary)]">
                    Keep learning without an account
                  </Link>
                </p>
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  return <AuthStudioPage initialMode="login" />;
}

export function RegisterPage() {
  return <AuthStudioPage initialMode="register" />;
}

export function ForgotPasswordPage() {
  return <AuthStudioPage initialMode="forgot" />;
}
