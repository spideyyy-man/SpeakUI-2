import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { ConceptDetailDTO, DomainSlug, ProgressStatus } from '@shared/types';
import { apiFetch, getBrowserTimezone } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { LessonPlate, SpecimenPreviewThumbnail } from '@/components/learn/LessonPlate';
import { hasLesson } from '@/lessons';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { KineticText } from '@/components/motion/KineticText';

interface InventoryItem {
  conceptId: string;
  slug: string;
  title: string;
  shortDescription: string;
  plainIntent: string;
  domainSlug: DomainSlug;
  domainName: string;
  importanceScore: number;
  difficulty: string;
  status: ProgressStatus;
  firstAcknowledgedAt: string;
  lastAcknowledgedAt: string;
  acknowledgedContentVersion: number;
  latestContentVersion: number;
}

interface InventoryPayload {
  summary: {
    totalConcepts: number;
    learnedCount: number;
    alreadyKnownCount: number;
    byDomain: Array<{
      domainSlug: DomainSlug;
      domainName: string;
      count: number;
      learnedCount?: number;
      alreadyKnownCount?: number;
    }>;
  };
  items: InventoryItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalFiltered: number;
    totalPages: number;
  };
}

interface InventoryDetail {
  concept: ConceptDetailDTO;
  inventoryMeta: {
    status: ProgressStatus;
    firstAcknowledgedAt: string;
    lastAcknowledgedAt: string;
    contentUpdatedSinceAck: boolean;
  };
}

type SortKey = 'recent' | 'alphabetical' | 'importance';

const VALID_STATUSES = new Set(['all', 'learned', 'already_known']);
const VALID_DOMAINS = new Set([
  'all',
  'ui-components',
  'motion-animation',
  'visual-effects',
  'layout-principles',
]);
const VALID_SORTS = new Set(['recent', 'alphabetical', 'importance']);
// shortcut: the lexicon asks for the API maximum (60) so letter sections are rarely split across pages; add letter-aware paging if collections grow past it.
const PAGE_SIZE = 60;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const fmtDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

function statusLabel(status: ProgressStatus): string {
  return status === 'learned' ? 'Learned' : 'Already knew';
}

/** Square origin mark: Signal Yellow = learned here, solid ink = brought with you. */
function OriginMark({ status, reducedMotion }: { status: ProgressStatus; reducedMotion: boolean }) {
  return (
    <motion.span
      key={status}
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0.4, rotate: -45 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={MOTION_TOKENS.drop}
      className={`inline-block w-3.5 h-3.5 shrink-0 border-2 border-[var(--ink-primary)] ${
        status === 'learned' ? 'bg-[#F5E642]' : 'bg-[var(--ink-primary)]'
      }`}
    />
  );
}

function letterOf(title: string): string {
  const c = title.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

/** The entry's illustration plate: the live specimen, related words, provenance, and an explicit status correction. */
function SpecimenDrawer({
  item,
  reducedMotion,
  onStatusChanged,
}: {
  item: InventoryItem;
  reducedMotion: boolean;
  onStatusChanged: (slug: string, status: ProgressStatus, lastAcknowledgedAt: string) => void;
}) {
  const { user } = useAuth();
  const location = useLocation();
  const [detail, setDetail] = useState<InventoryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<ProgressStatus | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    apiFetch<InventoryDetail>(`/api/inventory/${encodeURIComponent(item.slug)}`)
      .then(setDetail)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not open this drawer.'));
  }, [item.slug]);

  useEffect(load, [load]);

  const correctStatus = async (next: ProgressStatus) => {
    if (!detail || saving || detail.inventoryMeta.status === next) return;
    setSaving(next);
    setNotice(null);
    try {
      const res = await apiFetch<{ status: ProgressStatus; lastAcknowledgedAt: string }>(
        `/api/inventory/${encodeURIComponent(item.slug)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: next,
            timezone: user?.preferences.timezone || getBrowserTimezone(),
          }),
        }
      );
      setDetail({
        ...detail,
        inventoryMeta: { ...detail.inventoryMeta, status: res.status, lastAcknowledgedAt: res.lastAcknowledgedAt },
      });
      setNotice(`Recorded as ${statusLabel(res.status)}.`);
      onStatusChanged(item.slug, res.status, res.lastAcknowledgedAt);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not update the status. Nothing was changed.');
    } finally {
      setSaving(null);
    }
  };

  if (error) {
    return (
      <div role="alert" className="py-6 flex flex-wrap items-center gap-3 text-sm">
        <AlertCircle className="w-4 h-4" />
        <span>{error}</span>
        <button type="button" onClick={load} className="underline underline-offset-4 font-semibold">
          Try again
        </button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div aria-busy="true" className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
        <div className="lg:col-span-7 h-[280px] bg-[var(--bg-surface)] animate-pulse" />
        <div className="lg:col-span-5 space-y-3">
          <div className="h-4 w-4/5 bg-[var(--bg-surface)] animate-pulse" />
          <div className="h-4 w-3/5 bg-[var(--bg-surface)] animate-pulse" />
        </div>
      </div>
    );
  }

  const { concept, inventoryMeta } = detail;
  const firstVariation = concept.variations[0];
  // A concept whose demo is its lesson has no playground specimen to show.
  const lessonIsDemo = concept.playground.configuration.specimen === 'lesson' && hasLesson(concept.slug);
  const previewProps = {
    ...concept.playground.configuration,
    ...concept.playground.defaultProperties,
    ...(firstVariation?.configuration ?? {}),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-2 pb-8">
      <figure className="m-0 lg:col-span-7 border border-[var(--border-strong)]">
        {lessonIsDemo ? (
          <LessonPlate slug={concept.slug} title={concept.title} still={reducedMotion} className="h-full min-h-[260px] sm:min-h-[320px]" />
        ) : (
          <SpecimenPreviewThumbnail
            rendererType={firstVariation?.rendererType ?? concept.playground.rendererType}
            props={previewProps}
            title={concept.title}
            featured
            interactive
            heightClass="h-full min-h-[260px] sm:min-h-[320px]"
          />
        )}
      </figure>

      <div className="lg:col-span-5 flex flex-col gap-5">
        {concept.vocabulary.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Words that come with it</h3>
            <ul className="m-0 p-0 list-none flex flex-wrap gap-x-4 gap-y-1">
              {concept.vocabulary.map((v) => (
                <li key={v.term} className="text-sm italic text-[var(--ink-secondary)]">
                  {v.term}
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-xs border-t border-[var(--border-subtle)] pt-4">
          <div>
            <dt className="uppercase tracking-wider text-[var(--text-secondary)]">First collected</dt>
            <dd className="mt-0.5 tabular-nums">{fmtDay.format(new Date(inventoryMeta.firstAcknowledgedAt))}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-[var(--text-secondary)]">Last recorded</dt>
            <dd className="mt-0.5 tabular-nums">{fmtDay.format(new Date(inventoryMeta.lastAcknowledgedAt))}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-[var(--text-secondary)]">Field</dt>
            <dd className="mt-0.5">{concept.domain.name}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-[var(--text-secondary)]">Level</dt>
            <dd className="mt-0.5 capitalize">
              {concept.difficulty} · ~{concept.estimatedDuration} min
            </dd>
          </div>
        </dl>

        {inventoryMeta.contentUpdatedSinceAck && (
          <p className="text-xs text-[var(--ink-primary)] bg-[#F5E642]/30 px-3 py-2">
            This concept was updated after you collected it. Reopen the lab to see what changed.
          </p>
        )}

        <div className="space-y-2">
          <div id={`origin-${item.slug}`} className="text-xs font-semibold">
            Recorded as
          </div>
          <div
            role="group"
            aria-labelledby={`origin-${item.slug}`}
            className="relative inline-grid grid-cols-2 border-2 border-[var(--border-strong)]"
          >
            {(['learned', 'already_known'] as const).map((st) => {
              const active = inventoryMeta.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Mark as ${statusLabel(st)}`}
                  disabled={saving !== null}
                  onClick={() => void correctStatus(st)}
                  className={`relative px-4 py-2.5 text-sm font-semibold min-h-[44px] transition-colors disabled:cursor-wait ${
                    active
                      ? st === 'learned'
                        ? 'text-[#101010]'
                        : 'text-[var(--bg-canvas)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : `origin-pill-${item.slug}`}
                      transition={MOTION_TOKENS.indicatorSpring}
                      className={`absolute inset-0 ${st === 'learned' ? 'bg-[#F5E642]' : 'bg-[var(--ink-primary)]'}`}
                    />
                  )}
                  <span className="relative">
                    {saving === st ? 'Saving…' : statusLabel(st)}
                  </span>
                </button>
              );
            })}
          </div>
          <p role="status" aria-live="polite" className="text-xs text-[var(--text-secondary)] min-h-[1rem]">
            {notice}
          </p>
        </div>

        <Link
          to={`/inventory/${item.slug}`}
          state={{ back: location.pathname + location.search }}
          data-testid={`inventory-card-${item.slug}`}
          className="group self-start inline-flex items-center gap-3 px-5 py-3 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] text-sm font-semibold transition-colors min-h-[44px]"
        >
          Reopen in the lab
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

export function InventoryPage() {
  const { user, lastProgressTick, notifyProgressUpdated } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const search = searchParams.get('q') ?? '';
  const rawStatus = searchParams.get('status') ?? 'all';
  const statusFilter = (VALID_STATUSES.has(rawStatus) ? rawStatus : 'all') as 'all' | ProgressStatus;
  const rawDomain = searchParams.get('domain') ?? 'all';
  const domainFilter = (VALID_DOMAINS.has(rawDomain) ? rawDomain : 'all') as 'all' | DomainSlug;
  const rawSort = searchParams.get('sort') ?? 'alphabetical';
  const sort = (VALID_SORTS.has(rawSort) ? rawSort : 'alphabetical') as SortKey;
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [data, setData] = useState<InventoryPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const updateQuery = useCallback(
    (patch: Partial<{ q: string; status: 'all' | ProgressStatus; domain: 'all' | DomainSlug; sort: SortKey; page: number }>, push = false) => {
      // Read the live URL: router renders run in a transition, so the hook snapshot can lag a fast second click.
      const next = new URLSearchParams(window.location.search);
      next.delete('focus');
      const set = (key: string, value: string | undefined, fallback: string) => {
        if (value === undefined) return;
        if (value && value !== fallback) next.set(key, value);
        else next.delete(key);
      };
      set('q', patch.q, '');
      set('status', patch.status, 'all');
      set('domain', patch.domain, 'all');
      set('sort', patch.sort, 'alphabetical');
      set('page', patch.page !== undefined ? String(patch.page) : undefined, '1');
      setSearchParams(next, { replace: !push });
    },
    [searchParams, setSearchParams]
  );

  // The header's search button. The box exists once the words have loaded; with none, there is only the library to search.
  const loadedTotal = data?.summary.totalConcepts;
  useEffect(() => {
    if (searchParams.get('focus') !== 'search' || loadedTotal === undefined) return;
    if (loadedTotal === 0) {
      navigate('/explore?focus=search', { replace: true });
      return;
    }
    searchInputRef.current?.focus();
    updateQuery({}); // done once, so coming back later does not jump to the box again
  }, [searchParams, location.key, loadedTotal, navigate, updateQuery]);

  /** A page is a place of its own, so the browser's Back returns to the one before. */
  const turnTo = (target: number) => {
    updateQuery({ page: target }, true);
    listRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  // Follows the address when it changes by browser navigation, not when it is this box's own text coming back trimmed.
  const sentQuery = useRef<string | null>(null);
  useEffect(() => {
    if (search !== sentQuery.current) setSearchInput(search);
    sentQuery.current = null;
  }, [search]);

  // Debounce typing so the register settles instead of re-filtering on every keystroke.
  useEffect(() => {
    if (searchInput.trim() === search.trim()) return;
    const timer = window.setTimeout(() => {
      sentQuery.current = searchInput.trim();
      updateQuery({ q: searchInput.trim(), page: 1 });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput, search, updateQuery]);

  const run = useRef(0);
  const loadInventory = useCallback(async () => {
    const mine = ++run.current; // a slow answer to an older search must not replace a newer one
    setLoadError(null);
    try {
      const qs = new URLSearchParams({
        status: statusFilter,
        domain: domainFilter,
        sort,
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      if (search.trim()) qs.set('search', search.trim());
      const res = await apiFetch<InventoryPayload>(`/api/inventory?${qs.toString()}`);
      if (mine === run.current) setData(res);
    } catch (err) {
      if (mine === run.current) setLoadError(err instanceof Error ? err.message : 'Your collection could not be loaded.');
    }
  }, [search, statusFilter, domainFilter, sort, page]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory, lastProgressTick]);

  const handleStatusChanged = (slug: string, status: ProgressStatus, lastAcknowledgedAt: string) => {
    setData((prev) =>
      prev
        ? { ...prev, items: prev.items.map((it) => (it.slug === slug ? { ...it, status, lastAcknowledgedAt } : it)) }
        : prev
    );
    notifyProgressUpdated();
  };

  const summary = data?.summary;
  const total = summary?.totalConcepts ?? 0;
  const items = data?.items ?? [];

  // A–Z reads as letter sections, newest-first as month sections; importance order is one run.
  const sectionOf = (it: InventoryItem) =>
    sort === 'alphabetical' ? letterOf(it.title) : sort === 'recent' ? fmtMonth.format(new Date(it.lastAcknowledgedAt)) : '';
  const sections: Array<{ key: string; items: InventoryItem[] }> = [];
  for (const it of items) {
    const key = sectionOf(it);
    const last = sections[sections.length - 1];
    if (last && last.key === key) last.items.push(it);
    else sections.push({ key, items: [it] });
  }
  const lettersPresent = new Set(sort === 'alphabetical' ? sections.map((sec) => sec.key) : []);
  const guideWords = items.length > 1 ? `${items[0]!.title} — ${items[items.length - 1]!.title}` : null;

  const jumpTo = (key: string) => {
    const section = document.getElementById(`section-${key}`);
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-[calc(100vh-3.75rem)] text-[var(--ink-primary)]">
      <p role="status" className="sr-only">
        {search && data ? `${data.pagination.totalFiltered} ${data.pagination.totalFiltered === 1 ? 'entry matches' : 'entries match'} “${search}”` : ''}
      </p>
      {/* Title page */}
      <header className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-12 sm:pt-20 pb-10 sm:pb-14 text-center">
        <h1
          style={{ fontSize: 'clamp(2.8rem, 7vw, 6rem)' }}
          className="font-display font-bold leading-[0.9] tracking-[-0.04em]"
        >
          <KineticText text="Your Design Memory" delay={0.15} />
        </h1>
        <p className="mt-5 text-lg sm:text-xl italic text-[var(--ink-secondary)]">
          a personal lexicon of interface language
        </p>
        <div className="mx-auto mt-8 w-16 h-[3px] bg-[var(--ink-primary)]" aria-hidden="true" />
        <p className="mt-8 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-[52ch] mx-auto">
          {summary && total > 0 ? (
            <>
              <strong className="font-semibold text-[var(--ink-primary)] tabular-nums">{total}</strong>{' '}
              {total === 1 ? 'word' : 'words'} you can now speak —{' '}
              <span className="bg-[#F5E642] text-[#101010] px-1 tabular-nums whitespace-nowrap">
                {summary.learnedCount} learned here
              </span>{' '}
              and{' '}
              <span className="bg-[var(--ink-primary)] text-[var(--bg-canvas)] px-1 tabular-nums whitespace-nowrap">
                {summary.alreadyKnownCount} you already knew
              </span>
              .
            </>
          ) : (
            'Every concept you mark as learned or already known is entered here, with the day you recorded it.'
          )}
        </p>
      </header>

      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 pb-20">
        {loadError && (
          <div role="alert" className="mb-6 p-4 bg-[#101010] text-[#F5E642] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {loadError}
            </span>
            <button type="button" onClick={() => void loadInventory()} className="px-3 py-1.5 bg-[#F5E642] text-[#101010] font-semibold">
              Retry
            </button>
          </div>
        )}

        {!data ? (
          !loadError && <SpeakUILoader label="Opening your lexicon…" />
        ) : total === 0 ? (
          /* An empty dictionary page: ruled, headed, with the outline of the entry still to come and a thumb index with no letter used yet */
          <div className="py-6 sm:py-10 mx-auto max-w-[920px] flex gap-4 sm:gap-8">
            <div className="flex-1 min-w-0 border-y-2 border-[var(--border-strong)]">
              <div aria-hidden="true" className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)] font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                <span>Your first word</span>
                <span className="tabular-nums">p. 1</span>
              </div>
              <div className="px-1 sm:px-8 pt-10 sm:pt-14 pb-12 bg-[repeating-linear-gradient(to_bottom,transparent_0_31px,var(--border-subtle)_31px_32px)]">
                <div aria-hidden="true" className="max-w-[460px] mx-auto p-5 sm:p-6 bg-[var(--bg-canvas)] border-2 border-dashed border-[var(--text-secondary)]">
                  <div className="flex items-baseline gap-3">
                    <span className="h-7 w-40 bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
                    <span className="font-mono text-xs text-[var(--text-secondary)]">noun</span>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    <div className="h-2.5 w-full bg-[var(--bg-surface)]" />
                    <div className="h-2.5 w-11/12 bg-[var(--bg-surface)]" />
                    <div className="h-2.5 w-3/5 bg-[var(--bg-surface)]" />
                  </div>
                  <p className="m-0 mt-5 font-mono text-[11px] text-[var(--text-secondary)]">
                    Entered {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · learned
                  </p>
                </div>
                <div className="mt-12 max-w-2xl mx-auto px-4 py-6 text-center space-y-6 bg-[var(--bg-canvas)]">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em]">Nothing collected yet.</h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              The first entry arrives when you mark a concept as learned or already known—on Discover or in any lab.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/discover"
                className="inline-flex items-center gap-3 px-6 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] text-sm font-semibold transition-colors min-h-[48px]"
              >
                Open today’s discovery
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center px-5 py-3.5 border-2 border-[var(--border-strong)] hover:bg-[var(--bg-surface)] text-sm font-semibold transition-colors min-h-[48px]"
              >
                Walk the exhibition
              </Link>
            </div>
                </div>
              </div>
            </div>
            <ol aria-hidden="true" className="hidden sm:flex m-0 p-0 list-none flex-col justify-between py-1 font-mono text-[11px] leading-none text-[var(--text-secondary)] opacity-60">
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          </div>
        ) : (
          <>
            {/* Running head: filters on the left, guide words on the right, like the top of a dictionary page */}
            <div className="md:sticky md:top-[60px] z-20 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-y-2 border-[var(--border-strong)] py-3 flex flex-col gap-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div role="group" aria-label="Filter by origin" className="inline-flex self-start border border-[var(--border-strong)]">
                  {(['all', 'learned', 'already_known'] as const).map((st) => {
                    const active = statusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateQuery({ status: st, page: 1 })}
                        className={`relative px-3.5 py-1.5 text-xs sm:text-sm font-semibold min-h-[38px] transition-colors ${
                          active ? 'text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={reducedMotion ? undefined : 'inventory-origin-filter'}
                            transition={MOTION_TOKENS.indicatorSpring}
                            className="absolute inset-0 bg-[var(--ink-primary)]"
                          />
                        )}
                        <span className="relative">{st === 'all' ? 'All statuses' : statusLabel(st)}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px] md:w-72">
                    <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-0 top-1/2 -translate-y-1/2" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      aria-label="Search inventory concepts"
                      placeholder="Look up a word"
                      className="w-full pl-6 pr-7 py-1.5 text-base sm:text-sm bg-transparent text-[var(--ink-primary)] border-0 border-b border-[var(--border-strong)] focus:outline-none focus:border-b-2 placeholder:text-[var(--text-secondary)] min-h-[38px]"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setSearchInput('');
                          updateQuery({ q: '', page: 1 });
                          searchInputRef.current?.focus();
                        }}
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <select
                    aria-label="Sort inventory"
                    value={sort}
                    onChange={(e) => updateQuery({ sort: e.target.value as SortKey, page: 1 })}
                    className="px-1 py-1.5 text-sm bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b border-[var(--border-strong)] min-h-[38px]"
                  >
                    <option value="alphabetical">A–Z, like a dictionary</option>
                    <option value="recent">Newest words first</option>
                    <option value="importance">Most foundational first</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div role="group" aria-label="Filter by field" className="flex items-stretch gap-1 overflow-x-auto no-scrollbar -mx-1 lg:overflow-visible lg:shrink-0">
                  {[{ domainSlug: 'all' as const, domainName: 'Every field', count: total }, ...(summary?.byDomain ?? [])].map((d) => {
                    const active = domainFilter === d.domainSlug;
                    return (
                      <button
                        key={d.domainSlug}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateQuery({ domain: d.domainSlug, page: 1 })}
                        className={`relative shrink-0 px-2 py-1 text-xs sm:text-sm whitespace-nowrap transition-colors min-h-[34px] ${
                          active ? 'font-semibold text-[var(--ink-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {d.domainName}
                        <span className="ml-1.5 font-mono text-[11px] tabular-nums opacity-70">{d.count}</span>
                        {active && (
                          <motion.span
                            layoutId={reducedMotion ? undefined : 'inventory-field-underline'}
                            transition={MOTION_TOKENS.indicatorSpring}
                            className="absolute left-2 right-2 bottom-0 h-[3px] bg-[#F5E642]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                {guideWords && (
                  <span className="hidden lg:block min-w-0 text-right text-sm italic text-[var(--text-secondary)] truncate">
                    {guideWords}
                  </span>
                )}
              </div>
            </div>

            {data.items.length === 0 ? (
              <div className="py-14 space-y-4">
                <p className="font-display text-2xl font-bold">No entry matches that.</p>
                {search && (
                  <p className="m-0">
                    <Link
                      to={`/explore?q=${encodeURIComponent(search)}`}
                      className="inline-flex items-center min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
                    >
                      Search all words for “{search}”
                    </Link>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSearchParams(new URLSearchParams(), { replace: true });
                    searchInputRef.current?.focus();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-2 border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear search and filters
                </button>
              </div>
            ) : (
              <div ref={listRef} data-testid="inventory-list" className="md:scroll-mt-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_44px] gap-x-10">
                <div>
                  {/* Thumb index on phones: a row of letters */}
                  {sort === 'alphabetical' && (
                    <nav aria-label="Jump to letter" className="lg:hidden flex gap-1 overflow-x-auto no-scrollbar py-3 border-b border-[var(--border-subtle)]">
                      {ALPHABET.filter((l) => lettersPresent.has(l)).map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => jumpTo(l)}
                          aria-label={`Jump to ${l}`}
                          className="shrink-0 w-11 h-11 font-display font-bold border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010]"
                        >
                          {l}
                        </button>
                      ))}
                    </nav>
                  )}

                  {sections.map((sec) => (
                    <section key={sec.key || 'all'} id={sec.key ? `section-${sec.key}` : undefined} aria-label={sec.key || undefined} tabIndex={-1} className="scroll-mt-32 focus:outline-none">
                      {sec.key && (
                        <div className="pt-10">
                          <h2
                            className={`pb-2 font-display font-bold tracking-[-0.04em] leading-none ${
                              sort === 'alphabetical' ? 'text-6xl sm:text-7xl' : 'text-3xl sm:text-4xl'
                            }`}
                          >
                            {sec.key}
                          </h2>
                          {/* The section rule draws as the letter arrives; the letter itself is always visible */}
                          <motion.div
                            aria-hidden="true"
                            initial={reducedMotion ? false : { scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease: MOTION_EASE.editorial }}
                            style={{ transformOrigin: 'left' }}
                            className="h-[3px] bg-[var(--ink-primary)]"
                          />
                        </div>
                      )}
                      <ol className="list-none m-0 p-0">
                        {sec.items.map((item) => {
                          const open = openSlug === item.slug;
                          const drawerId = `drawer-${item.slug}`;
                          return (
                            <motion.li
                              key={item.conceptId}
                              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.3 }}
                              transition={{ duration: 0.7, ease: MOTION_EASE.editorial }}
                              className="border-b border-[var(--border-subtle)] py-6"
                            >
                              <button
                                type="button"
                                aria-expanded={open}
                                aria-controls={drawerId}
                                onClick={() => setOpenSlug(open ? null : item.slug)}
                                className="group w-full text-left flex items-start justify-between gap-4"
                              >
                                <span className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                  {/* A flat highlighter stroke sweeps under the word on hover: SpeakUI's discovery marker */}
                                  <span className="font-display text-2xl sm:text-[1.8rem] font-bold tracking-[-0.03em] leading-tight bg-[linear-gradient(var(--marker),var(--marker))] bg-no-repeat bg-[length:0%_0.42em] bg-[position:0_88%] group-hover:bg-[length:100%_0.42em] group-focus-visible:bg-[length:100%_0.42em] transition-[background-size] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none">
                                    {item.title}
                                  </span>
                                  <span className="italic text-sm text-[var(--text-secondary)]">
                                    n. · {item.domainName.toLowerCase()}
                                  </span>
                                </span>
                                <span className="shrink-0 flex items-center gap-3 pt-2">
                                  <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] tabular-nums">
                                    <OriginMark status={item.status} reducedMotion={reducedMotion} />
                                    <span>
                                      {statusLabel(item.status)} · {fmtDay.format(new Date(item.lastAcknowledgedAt))}
                                    </span>
                                  </span>
                                  <span className="sm:hidden inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                                    <OriginMark status={item.status} reducedMotion={reducedMotion} />
                                    {statusLabel(item.status)}
                                  </span>
                                  <ChevronDown
                                    aria-hidden="true"
                                    className={`w-5 h-5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                                  />
                                </span>
                              </button>
                              <p className="mt-2 text-base text-[var(--ink-secondary)] leading-relaxed max-w-[68ch]">{item.shortDescription}</p>
                              <p className="mt-1.5 text-sm italic text-[var(--text-secondary)] leading-relaxed max-w-[68ch]">
                                as in “{item.plainIntent}”
                              </p>

                              <AnimatePresence initial={false}>
                                {open && (
                                  <motion.div
                                    id={drawerId}
                                    role="region"
                                    aria-label={`${item.title} specimen`}
                                    initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                    transition={MOTION_TOKENS.shift}
                                    className="overflow-hidden"
                                  >
                                    <div className="pt-5">
                                      <SpecimenDrawer item={item} reducedMotion={reducedMotion} onStatusChanged={handleStatusChanged} />
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.li>
                          );
                        })}
                      </ol>
                    </section>
                  ))}
                </div>

                {/* Thumb index: the dictionary's notched edge */}
                {sort === 'alphabetical' && (
                  <nav aria-label="Jump to letter" className="hidden lg:block">
                    <ol className="sticky top-[200px] list-none m-0 p-0 flex flex-col items-stretch border-l border-[var(--border-strong)]">
                      {ALPHABET.map((l) =>
                        lettersPresent.has(l) ? (
                          <li key={l}>
                            <button
                              type="button"
                              onClick={() => jumpTo(l)}
                              aria-label={`Jump to ${l}`}
                              className="w-full h-6 font-display text-xs font-bold hover:bg-[#F5E642] hover:text-[#101010] transition-colors"
                            >
                              {l}
                            </button>
                          </li>
                        ) : (
                          <li key={l} aria-hidden="true" className="h-6 text-center font-display text-xs text-[var(--border-subtle)] leading-6">
                            {l}
                          </li>
                        )
                      )}
                    </ol>
                  </nav>
                )}
              </div>
            )}

            {data.pagination.totalPages > 1 && (
              <nav aria-label="Lexicon pages" className="flex items-center justify-between pt-8">
                <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                  Page {data.pagination.page} of {data.pagination.totalPages} · {data.pagination.totalFiltered} entries
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous inventory page"
                    disabled={page <= 1}
                    onClick={() => turnTo(Math.max(1, page - 1))}
                    className="p-3.5 border-2 border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next inventory page"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => turnTo(page + 1)}
                    className="p-3.5 border-2 border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
