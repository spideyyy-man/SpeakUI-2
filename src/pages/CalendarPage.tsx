import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DomainSlug, ProgressStatus } from '@shared/types';
import { apiFetch, getBrowserTimezone } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';

interface CalendarDayActivity {
  date: string;
  totalEvents: number;
  learnedCount: number;
  alreadyKnownCount: number;
  concepts: Array<{
    id: string;
    conceptId: string;
    slug: string;
    title: string;
    domainSlug: DomainSlug;
    domainName: string;
    action: ProgressStatus;
    occurredAt: string;
  }>;
}

interface CalendarResponse {
  year: number;
  month: number;
  timezone: string;
  days: CalendarDayActivity[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// shortcut: a day cell stacks at most this many tiles and labels the rest "+N"; fine while daily totals stay small.
const MAX_TILES = 6;

/** Today's date in the timezone the calendar groups entries by, so "today" and its entries always agree. */
// A page-a-day leaf turns over its binding: forward days flip the old page up and away, earlier days bring it back down.
const TURNING_LEAF = {
  enter: (dir: number) => (dir === 1 ? { opacity: 0, y: 8, rotateX: 0 } : { opacity: 1, y: 0, rotateX: 100 }),
  center: { opacity: 1, y: 0, rotateX: 0 },
  exit: (dir: number) => (dir === 1 ? { opacity: 1, y: 0, rotateX: 100 } : { opacity: 0, y: 36, rotateX: -12 }),
};
const STILL_LEAF = { enter: { opacity: 1 }, center: { opacity: 1 }, exit: { opacity: 0 } };

function formatTodayIn(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch {
    const d = new Date(); // unknown zone name: fall back to the device clock
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}

/** Entry times in the zone the days are grouped by, so a time always belongs to the day it is under. */
function timeFormatIn(timeZone: string): Intl.DateTimeFormat {
  const style = { hour: 'numeric', minute: '2-digit' } as const;
  try {
    return new Intl.DateTimeFormat('en-US', { ...style, timeZone });
  } catch {
    return new Intl.DateTimeFormat('en-US', style); // unknown zone name: fall back to the device clock
  }
}

function parseIsoDateParts(iso: string): { year: number; month: number; day: number; label: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const safeY = y || new Date().getFullYear();
  const safeM = m || new Date().getMonth() + 1;
  const safeD = d || new Date().getDate();
  const dateObj = new Date(safeY, safeM - 1, safeD);
  const label = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dateObj);
  return { year: safeY, month: safeM, day: safeD, label };
}

export function CalendarPage() {
  const { user, lastProgressTick } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const activeTz = user?.preferences.timezone || getBrowserTimezone();
  const [todayIso, setTodayIso] = useState(() => formatTodayIn(activeTz));
  // A tab left open past midnight learns the new date when it is looked at again.
  useEffect(() => {
    const refresh = () => setTodayIso(formatTodayIn(activeTz));
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [activeTz]);
  const [year, setYear] = useState(() => Number(todayIso.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(todayIso.slice(5, 7)));
  const [monthDirection, setMonthDirection] = useState<1 | -1>(1);
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [leafDirection, setLeafDirection] = useState<1 | -1>(1);
  const [data, setData] = useState<CalendarResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);

  const loadMonth = useCallback(async () => {
    const mine = ++run.current; // months turned quickly answer in any order
    setLoading(true);
    setLoadError(null);
    try {
      const tz = encodeURIComponent(activeTz);
      const res = await apiFetch<CalendarResponse>(
        `/api/calendar?year=${year}&month=${month}&timezone=${tz}`
      );
      if (mine === run.current) setData(res);
    } catch (err) {
      if (mine === run.current) setLoadError(err instanceof Error ? err.message : 'This month could not be loaded.');
    } finally {
      if (mine === run.current) setLoading(false);
    }
  }, [year, month, activeTz]);

  useEffect(() => {
    void loadMonth();
  }, [loadMonth, lastProgressTick]);

  // Another month's answer stays in `data` until this one's arrives, or for good when it fails.
  const shown = data?.year === year && data.month === month ? data : null;
  const dayLookup = useMemo(() => {
    const map = new Map<string, CalendarDayActivity>();
    for (const d of shown?.days ?? []) {
      map.set(d.date, d);
    }
    return map;
  }, [shown]);

  const daysInMonth = useMemo(() => new Date(year, month, 0).getDate(), [year, month]);

  const allMonthDays = useMemo(() => {
    const list: Array<{ day: number; dateStr: string }> = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(
        day
      ).padStart(2, '0')}`;
      list.push({ day, dateStr });
    }
    return list;
  }, [year, month, daysInMonth]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (const item of allMonthDays) {
      cells.push(item);
    }
    return cells;
  }, [year, month, allMonthDays]);

  const stepMonth = (delta: 1 | -1) => {
    setMonthDirection(delta);
    const target = new Date(year, month - 1 + delta, 1);
    setYear(target.getFullYear());
    setMonth(target.getMonth() + 1);
  };

  const selectDay = (dateStr: string) => {
    if (dateStr === selectedDate) return;
    setLeafDirection(dateStr > selectedDate ? 1 : -1);
    setSelectedDate(dateStr);
  };

  /** On a phone the day's page is above the month, so opening a day goes up to it. */
  const openDay = (dateStr: string) => {
    selectDay(dateStr);
    if (window.matchMedia('(min-width: 1024px)').matches) return;
    leafRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const jumpToToday = () => {
    const targetY = Number(todayIso.slice(0, 4));
    const targetM = Number(todayIso.slice(5, 7));
    setMonthDirection(targetY > year || (targetY === year && targetM >= month) ? 1 : -1);
    setYear(targetY);
    setMonth(targetM);
    selectDay(todayIso);
  };

  const monthOnlyLabel = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(
    new Date(year, month - 1, 1)
  );
  const selectedParts = useMemo(() => parseIsoDateParts(selectedDate), [selectedDate]);
  const selectedActivity = dayLookup.get(selectedDate) ?? null;
  const leafDate = new Date(selectedParts.year, selectedParts.month - 1, selectedParts.day);
  const leafWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(leafDate);
  const leafMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(leafDate);
  // Days in another month keep their own leaf; their entries arrive when that month is loaded.
  const leafInLoadedMonth = selectedParts.year === year && selectedParts.month === month;

  const activeDays = shown?.days ?? [];
  const activeDaysCount = activeDays.length;
  const monthTotalEvents = useMemo(
    () => activeDays.reduce((sum, d) => sum + d.totalEvents, 0),
    [activeDays]
  );
  const fmtTime = timeFormatIn(activeTz);
  const fmtDayLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="min-h-[calc(100vh-3.75rem)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Activity Journal</h1>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-x-14 gap-y-12 items-start">
        {/* The leaf: one day of the pad, torn away when you pick another */}
        <div ref={leafRef} className="scroll-mt-4 lg:col-span-5 lg:sticky lg:top-24">
          <div className="relative">
            {/* The pad underneath */}
            <div aria-hidden="true" className="absolute inset-x-3 -bottom-3 h-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
            <div aria-hidden="true" className="absolute inset-x-1.5 -bottom-1.5 h-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />

            <AnimatePresence mode="wait" initial={false} custom={leafDirection}>
              <motion.article
                key={selectedDate}
                data-testid="calendar-day-detail"
                aria-live="polite"
                custom={leafDirection}
                variants={reducedMotion ? STILL_LEAF : TURNING_LEAF}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reducedMotion ? 0.15 : 0.42, ease: MOTION_EASE.shift }}
                style={{ transformOrigin: 'top center', transformPerspective: 1200, backfaceVisibility: 'hidden' }}
                className="relative bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[0_24px_40px_-28px_rgba(16,16,16,0.5)]"
              >
                {/* Binding */}
                <div aria-hidden="true" className="h-4 bg-[var(--ink-primary)] flex items-center justify-center gap-24">
                  <span className="w-2 h-2 rounded-full bg-[var(--bg-canvas)]" />
                  <span className="w-2 h-2 rounded-full bg-[var(--bg-canvas)]" />
                </div>

                <div className="px-6 sm:px-8 pt-6 pb-8 text-center border-b border-dashed border-[var(--border-subtle)]">
                  <p className="font-display text-xl sm:text-2xl font-semibold">{leafWeekday}</p>
                  <p
                    style={{ fontSize: 'clamp(6.5rem, 13vw, 10.5rem)' }}
                    className="font-display font-bold leading-[0.82] tracking-[-0.05em] tabular-nums my-2"
                  >
                    {selectedParts.day}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold">{leafMonth}</h2>
                  <p className="mt-4 inline-flex items-center gap-2 text-sm">
                    {selectedDate === todayIso && (
                      <span className="px-1.5 py-0.5 bg-[#F5E642] text-[#101010] text-xs font-semibold">Today</span>
                    )}
                    <span className="tabular-nums">
                      {selectedActivity ? `${selectedActivity.totalEvents} recorded` : 'A quiet day'}
                    </span>
                  </p>
                </div>

                <div className="px-6 sm:px-8 py-6">
                  {selectedActivity ? (
                    <ol className="list-none m-0 p-0 space-y-1">
                      {selectedActivity.concepts.map((ev) => {
                        const isLearned = ev.action === 'learned';
                        return (
                          <li key={ev.id}>
                            <Link
                              to={`/inventory/${ev.slug}`}
                              className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-3 py-2.5 border-b border-[var(--border-subtle)] last:border-b-0"
                            >
                              <span
                                aria-hidden="true"
                                className={`w-2.5 h-2.5 translate-y-[-1px] border border-[var(--ink-primary)] ${
                                  isLearned ? 'bg-[#F5E642]' : 'bg-[var(--ink-primary)]'
                                }`}
                              />
                              <span className="min-w-0">
                                <span className="block font-display text-lg font-bold leading-snug group-hover:underline underline-offset-4">
                                  {ev.title}
                                </span>
                                <span className="block text-xs text-[var(--text-secondary)]">
                                  {isLearned ? 'Learned' : 'Already knew'} · {ev.domainName}
                                </span>
                              </span>
                              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] inline-flex items-center gap-1">
                                {fmtTime.format(new Date(ev.occurredAt))}
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed text-center max-w-[36ch] mx-auto">
                      {leafInLoadedMonth
                        ? 'Nothing was recorded on this day, and nothing is owed. Your next discovery waits whenever curiosity returns.'
                        : 'This day sits in another month. Turn the month to see what it holds.'}{' '}
                      {leafInLoadedMonth && (
                        <Link to="/discover" className="font-semibold text-[var(--ink-primary)] underline underline-offset-4">Go to it</Link>
                      )}
                    </p>
                  )}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>

        {/* The month: every day, with what it holds stacked like a skyline */}
        <section aria-label={`${monthOnlyLabel} ${year}`} className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${year}-${month}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: monthDirection * 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: monthDirection * -28 }}
                transition={MOTION_TOKENS.shift}
                className="flex items-baseline gap-3"
              >
                <span
                  style={{ fontSize: 'clamp(2.4rem, 5vw, 4.25rem)' }}
                  className="font-display font-bold leading-[0.9] tracking-[-0.04em]"
                >
                  {monthOnlyLabel}
                </span>
                <span className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-secondary)] tabular-nums">
                  {year}
                </span>
              </motion.p>
            </AnimatePresence>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => stepMonth(-1)}
                className="w-11 h-11 inline-flex items-center justify-center border border-[var(--border-strong)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={jumpToToday}
                className="h-11 px-4 text-sm font-semibold border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => stepMonth(1)}
                className="w-11 h-11 inline-flex items-center justify-center border border-[var(--border-strong)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[var(--text-secondary)]" aria-live="polite">
            <span className="tabular-nums">
              {loading
                ? 'Turning the page…'
                : shown
                  ? `${activeDaysCount} active ${activeDaysCount === 1 ? 'day' : 'days'} · ${monthTotalEvents} ${monthTotalEvents === 1 ? 'word' : 'words'} recorded`
                  : 'Not loaded'}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#F5E642] border border-[var(--ink-primary)]" /> learned
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[var(--ink-primary)]" /> already knew
            </span>
          </p>

          {loadError && (
            <div role="alert" className="p-4 bg-[#101010] text-[#F7F7F2] flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#F5E642]" />
                {loadError}
              </span>
              <button type="button" onClick={() => void loadMonth()} className="px-3 py-1.5 bg-[#F5E642] text-[#101010] font-semibold min-h-[36px]">
                Try again
              </button>
            </div>
          )}

          <div>
            <div className="grid grid-cols-7 pb-2 border-b-2 border-[var(--border-strong)]">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="text-xs font-semibold text-[var(--text-secondary)] px-1 sm:px-2">
                  {wd}
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${year}-${month}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: monthDirection * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: monthDirection * -24 }}
                transition={MOTION_TOKENS.shift}
                className="grid grid-cols-7"
              >
                {calendarCells.map((cell, idx) => {
                  if (!cell.day || !cell.dateStr) {
                    return <div key={`blank-${idx}`} className="min-h-[76px] sm:min-h-[104px] border-b border-[var(--border-subtle)]" />;
                  }
                  const dayInfo = dayLookup.get(cell.dateStr);
                  const isSelected = selectedDate === cell.dateStr;
                  const isToday = todayIso === cell.dateStr;
                  const learned = dayInfo?.learnedCount ?? 0;
                  const known = dayInfo?.alreadyKnownCount ?? 0;
                  const totalTiles = learned + known;
                  // Over the cap, keep the learned/knew proportion so neither kind disappears.
                  const learnedShown =
                    totalTiles <= MAX_TILES ? learned : Math.min(MAX_TILES - (known > 0 ? 1 : 0), Math.max(learned > 0 ? 1 : 0, Math.round((MAX_TILES * learned) / totalTiles)));
                  const knownShown = totalTiles <= MAX_TILES ? known : MAX_TILES - learnedShown;
                  const shown = [
                    ...Array.from({ length: learnedShown }, () => 'learned' as const),
                    ...Array.from({ length: knownShown }, () => 'known' as const),
                  ];

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      data-testid={`calendar-day-${cell.dateStr}`}
                      aria-pressed={isSelected}
                      aria-current={isToday ? 'date' : undefined}
                      aria-label={`${fmtDayLabel.format(new Date(year, month - 1, cell.day))}${
                        dayInfo ? `, ${dayInfo.totalEvents} ${dayInfo.totalEvents === 1 ? 'word' : 'words'}` : ''
                      }`}
                      onClick={() => openDay(cell.dateStr!)}
                      className={`relative min-h-[76px] sm:min-h-[104px] p-1.5 sm:p-2 border-b border-[var(--border-subtle)] flex flex-col justify-between text-left transition-colors tabular-nums ${
                        isSelected ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]/60'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={reducedMotion ? undefined : 'calendar-selected-frame'}
                          transition={MOTION_TOKENS.indicatorSpring}
                          aria-hidden="true"
                          className="absolute inset-0 border-2 border-[var(--ink-primary)] pointer-events-none"
                        />
                      )}
                      <span
                        className={`relative self-start font-display text-sm sm:text-lg leading-none ${
                          dayInfo || isSelected ? 'font-bold' : ''
                        } ${isToday ? 'px-1 bg-[#F5E642] text-[#101010] underline underline-offset-2' : dayInfo || isSelected ? 'text-[var(--ink-primary)]' : 'text-[var(--text-secondary)]'}`}
                      >
                        {cell.day}
                      </span>
                      {shown.length > 0 && (
                        <span className="relative w-full flex flex-col-reverse gap-[2px]">
                          {shown.map((kind, i) => (
                            <motion.span
                              key={i}
                              initial={reducedMotion ? false : { scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.3, delay: reducedMotion ? 0 : 0.05 * i, ease: MOTION_EASE.settle }}
                              style={{ transformOrigin: 'bottom' }}
                              className={`block h-[5px] sm:h-[7px] w-full border border-[var(--ink-primary)] ${
                                kind === 'learned' ? 'bg-[#F5E642]' : 'bg-[var(--ink-primary)]'
                              }`}
                            />
                          ))}
                          {totalTiles > MAX_TILES && (
                            <span className="font-mono text-[10px] leading-none text-[var(--text-secondary)]">
                              {totalTiles} in all
                            </span>
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {activeDays.length > 0 && (
            <div className="pt-2 space-y-2">
              <p className="text-sm font-semibold">Days with entries in {monthOnlyLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {activeDays.map((d) => (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => openDay(d.date)}
                    aria-pressed={d.date === selectedDate}
                    className={`px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[var(--border-strong)] transition-colors min-h-[34px] ${
                      d.date === selectedDate ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]' : 'hover:bg-[#F5E642] hover:text-[#101010]'
                    }`}
                  >
                    {Number(d.date.slice(8))} · {d.totalEvents}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
