import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { DomainSlug, ProgressStatus } from '@shared/types';
import { apiFetch, getBrowserTimezone } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { MOTION_EASE, useSpeakMotionSafe } from '@/lib/motion';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { AnimatedNumber } from '@/components/motion/AnimatedNumber';
import { TypewriterText } from '@/components/motion/TypewriterText';
import { KineticText } from '@/components/motion/KineticText';

interface StatsResponse {
  totalAcknowledged: number;
  totalLearned: number;
  totalAlreadyKnown: number;
  totalPublishedLibrary: number;
  mostExploredDomain: { domainSlug: DomainSlug; domainName: string; count: number } | null;
  domainBreakdown: Array<{
    domainSlug: DomainSlug;
    domainName: string;
    learnedCount: number;
    alreadyKnownCount: number;
    totalAcknowledged: number;
    publishedInDomain: number;
  }>;
  weeklyActivity: Array<{ date: string; learnedCount: number; alreadyKnownCount: number }>;
  monthlyActivity: Array<{ month: string; learnedCount: number; alreadyKnownCount: number }>;
  recentActivity: Array<{
    id: string;
    slug: string;
    title: string;
    domainName: string;
    action: ProgressStatus;
    occurredAt: string;
  }>;
}

const fmtDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmtMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

export function StatisticsPage() {
  const { user, lastProgressTick } = useAuth();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const load = useCallback(() => {
    setError(null);
    const tz = encodeURIComponent(user?.preferences.timezone || getBrowserTimezone());
    apiFetch<StatsResponse>(`/api/statistics?timezone=${tz}`).then(setStats, (err: unknown) =>
      setError(err instanceof Error ? err.message : 'Please try again.')
    );
  }, [user?.preferences.timezone]);
  useEffect(load, [load, lastProgressTick]);

  if (error && !stats) {
    return (
      <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-8 py-20 space-y-6">
        <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[0.95]">Your insights didn’t arrive.</h1>
        <p className="text-lg max-w-[52ch]">{error} What you have learned is safe.</p>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold"
        >
          <RotateCcw className="w-4 h-4" />
          Try again
        </button>
      </div>
    );
  }
  if (!stats) {
    return <SpeakUILoader label="Compiling editorial insights…" />;
  }

  const maxWeekly = Math.max(
    1,
    ...stats.weeklyActivity.map((w) => w.learnedCount + w.alreadyKnownCount)
  );
  const maxMonthly = Math.max(
    1,
    ...stats.monthlyActivity.map((m) => m.learnedCount + m.alreadyKnownCount)
  );

  // Bars draw in the first time they scroll into view.
  const draw = (axis: 'x' | 'y', delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { [axis === 'x' ? 'scaleX' : 'scaleY']: 0 },
          whileInView: { [axis === 'x' ? 'scaleX' : 'scaleY']: 1 },
          viewport: { once: true, amount: 0.4 },
          transition: { duration: 0.9, ease: MOTION_EASE.editorial, delay },
          style: { transformOrigin: axis === 'x' ? 'left' : 'bottom' },
        };
  const bigNumber = { fontSize: 'clamp(3.4rem, 6.6vw, 6.25rem)' };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-10">
      {/* Editorial Report Masthead (Section 12) */}
      <header className="pb-8 space-y-4">
        <p className="m-0 font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
          Editorial report · from your own answers
        </p>
        <h1
          style={{ fontSize: 'clamp(2.8rem, 7vw, 6rem)', lineHeight: 0.92 }}
          className="font-display font-bold tracking-[-0.04em]"
        >
          <KineticText text="Learning Insights" delay={0.1} />
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl">
          <TypewriterText
            text="Counted from your own answers. A word you already knew is never counted as one you learned here."
            reducedMotion={reducedMotion}
          />
        </p>
      </header>

      {/* The numbers, set like a printed report: big figures on hairlines, no boxes */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y-2 border-[var(--ink-primary)] tabular-nums">
        <div className="py-7 pr-4 lg:pr-6 space-y-3 border-b lg:border-b-0 border-[var(--border-subtle)]">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">01 / Words you know</div>
          <div style={bigNumber} className="font-display font-bold leading-[0.85] tracking-[-0.05em]">
            <AnimatedNumber value={stats.totalAcknowledged} reducedMotion={reducedMotion} />
            <span className="text-lg sm:text-xl font-medium tracking-normal text-[var(--text-secondary)]">
              {' '}
              / <AnimatedNumber value={stats.totalPublishedLibrary} reducedMotion={reducedMotion} />
            </span>
          </div>
        </div>

        <div className="py-7 pl-4 lg:px-6 space-y-3 border-l border-b lg:border-b-0 border-[var(--border-subtle)]">
          <div className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-primary)]">02 / Newly learned</div>
          <div style={bigNumber} className="font-display font-bold leading-[0.85] tracking-[-0.05em]">
            {/* Learned is the number SpeakUI exists for, so it carries the yellow marker */}
            <span className="bg-[linear-gradient(var(--marker),var(--marker))] bg-no-repeat bg-[length:100%_0.28em] bg-[position:0_76%] px-[0.04em]">
              <AnimatedNumber value={stats.totalLearned} reducedMotion={reducedMotion} />
            </span>
          </div>
        </div>

        <div className="py-7 pr-4 lg:px-6 space-y-3 lg:border-l border-[var(--border-subtle)]">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">03 / Already knew</div>
          <div style={bigNumber} className="font-display font-bold leading-[0.85] tracking-[-0.05em]">
            <AnimatedNumber value={stats.totalAlreadyKnown} reducedMotion={reducedMotion} />
          </div>
        </div>

        <div className="py-7 pl-4 lg:pl-6 space-y-3 border-l border-[var(--border-subtle)]">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">04 / Most explored</div>
          <div className="font-display text-2xl sm:text-3xl font-bold leading-[1.05] tracking-[-0.03em]">
            {stats.mostExploredDomain ? stats.mostExploredDomain.domainName : 'None yet'}
          </div>
        </div>
      </section>

      {/* Domain Distribution Horizontal Compositions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
        <div className="lg:col-span-7 border-t-2 border-[var(--ink-primary)] pt-6 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em]">Your words by field</h2>
            <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#F5E642] border border-[#101010]" />
                LEARNED
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[var(--ink-primary)]" />
                ALREADY KNEW
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {stats.domainBreakdown.map((d, idx) => {
              const total = Math.max(1, d.publishedInDomain);
              const learnedPct = Math.min(100, (d.learnedCount / total) * 100);
              const knownPct = Math.min(100 - learnedPct, (d.alreadyKnownCount / total) * 100);

              return (
                <div key={d.domainSlug} className="space-y-2">
                  <div className="flex items-baseline justify-between text-xs tabular-nums">
                    <span className="font-bold text-[var(--ink-primary)]">
                      0{idx + 1} · {d.domainName}
                    </span>
                    <span className="font-mono text-[var(--text-secondary)]">
                      <AnimatedNumber value={d.learnedCount} reducedMotion={reducedMotion} /> learned ·{' '}
                      <AnimatedNumber value={d.alreadyKnownCount} reducedMotion={reducedMotion} /> knew (
                      <AnimatedNumber value={d.totalAcknowledged} reducedMotion={reducedMotion} />/
                      <AnimatedNumber value={d.publishedInDomain} reducedMotion={reducedMotion} />)
                    </span>
                  </div>
                  <motion.div {...draw('x', idx * 0.08)} className="h-4 bg-[var(--bg-canvas)] border border-[var(--ink-primary)] overflow-hidden flex">
                    {learnedPct > 0 && (
                      <div
                        style={{ width: `${learnedPct}%` }}
                        className="h-full bg-[#F5E642] border-r border-[#101010]"
                      />
                    )}
                    {knownPct > 0 && (
                      <div
                        style={{ width: `${knownPct}%` }}
                        className="h-full bg-[var(--ink-primary)]"
                      />
                    )}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Consistent Stacked Weekly & Monthly Activity Charts (Fixes Audit A.10!) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border-t-2 border-[var(--ink-primary)] pt-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em]">Past 7 days</h2>
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {stats.weeklyActivity.map((day) => {
                const total = day.learnedCount + day.alreadyKnownCount;
                const learnedH = (day.learnedCount / maxWeekly) * 100;
                const knownH = (day.alreadyKnownCount / maxWeekly) * 100;
                return (
                  <div
                    key={day.date}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="font-mono text-[10px] text-[var(--text-secondary)] tabular-nums">
                      <AnimatedNumber value={total} reducedMotion={reducedMotion} />
                    </span>
                    <motion.div {...draw('y')} className="w-full max-w-[26px] flex flex-col justify-end h-full">
                      {total === 0 ? (
                        <div className="h-1.5 w-full bg-[var(--border-subtle)]" />
                      ) : (
                        <>
                          {knownH > 0 && (
                            <div
                              style={{ height: `${Math.max(8, knownH)}%` }}
                              className="w-full bg-[var(--ink-primary)]"
                            />
                          )}
                          {learnedH > 0 && (
                            <div
                              style={{ height: `${Math.max(8, learnedH)}%` }}
                              className="w-full bg-[#F5E642] border border-[#101010]"
                            />
                          )}
                        </>
                      )}
                    </motion.div>
                    <span className="text-[11px] whitespace-nowrap text-[var(--text-secondary)] tabular-nums">
                      {fmtDay.format(new Date(day.date))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t-2 border-[var(--ink-primary)] pt-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em]">Past 6 months</h2>
            <div className="grid grid-cols-6 gap-3 items-end h-32 pt-3">
              {stats.monthlyActivity.map((m) => {
                const total = m.learnedCount + m.alreadyKnownCount;
                const learnedH = (m.learnedCount / maxMonthly) * 100;
                const knownH = (m.alreadyKnownCount / maxMonthly) * 100;
                return (
                  <div
                    key={m.month}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="font-mono text-[10px] text-[var(--text-secondary)] tabular-nums">
                      <AnimatedNumber value={total} reducedMotion={reducedMotion} />
                    </span>
                    <motion.div {...draw('y')} className="w-full max-w-[32px] flex flex-col justify-end h-full">
                      {total === 0 ? (
                        <div className="h-1.5 w-full bg-[var(--border-subtle)]" />
                      ) : (
                        <>
                          {knownH > 0 && (
                            <div
                              style={{ height: `${Math.max(8, knownH)}%` }}
                              className="w-full bg-[var(--ink-primary)]"
                            />
                          )}
                          {learnedH > 0 && (
                            <div
                              style={{ height: `${Math.max(8, learnedH)}%` }}
                              className="w-full bg-[#F5E642] border border-[#101010]"
                            />
                          )}
                        </>
                      )}
                    </motion.div>
                    <span className="text-[11px] whitespace-nowrap text-[var(--text-secondary)] tabular-nums">
                      {fmtMonth.format(new Date(`${m.month}-01`))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Discovery Log */}
      <section className="border-t-2 border-[var(--ink-primary)] pt-6 space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em]">Recent discoveries</h2>
        {stats.recentActivity.length === 0 ? (
          <div className="space-y-4">
            <p className="m-0 text-base text-[var(--text-secondary)]">Nothing here yet. Your first word fills this page.</p>
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold"
            >
              Open today’s word
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {stats.recentActivity.map((act) => (
              <Link
                key={act.id}
                to={`/inventory/${act.slug}`}
                className="group py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-display text-lg font-bold tracking-[-0.02em] truncate">
                    <span className="bg-[linear-gradient(var(--marker),var(--marker))] bg-no-repeat bg-[length:0%_0.4em] bg-[position:0_88%] group-hover:bg-[length:100%_0.4em] group-focus-visible:bg-[length:100%_0.4em] transition-[background-size] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none">
                      {act.title}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[var(--text-secondary)]">
                    {act.domainName}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                      act.action === 'learned'
                        ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                        : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {act.action === 'learned' ? 'Learned' : 'Already knew'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-primary)]" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
