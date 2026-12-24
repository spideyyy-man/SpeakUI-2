import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type {
  Difficulty,
  DomainSlug,
  ExploreConceptItemDTO,
  ExploreResponseDTO,
  ExploreSort,
  ExploreStatusFilter,
} from '@shared/types';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { LessonPlate, SpecimenPreviewThumbnail } from '@/components/learn/LessonPlate';
import { hasLesson } from '@/lessons';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { KineticText } from '@/components/motion/KineticText';

const VALID_DOMAINS = new Set([
  'all',
  'ui-components',
  'motion-animation',
  'visual-effects',
  'layout-principles',
]);
const VALID_DIFFICULTIES = new Set(['all', 'foundational', 'intermediate', 'advanced']);
const VALID_STATUSES = new Set(['all', 'learned', 'already_known', 'unacknowledged']);
const VALID_SORTS = new Set(['featured', 'importance', 'alphabetical']);

const BEGINNER_PROMPTS = [
  'The menu that opens below a button',
  'blurry glass card',
  'collapsible sidebar',
  'bouncy spring',
];

function StatusStamp({ status }: { status: ExploreConceptItemDTO['userProgressStatus'] }) {
  if (status === 'learned') {
    return (
      <span
        data-testid="explore-status-learned"
        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F5E642] text-[#101010] text-xs font-semibold shrink-0"
      >
        <Check className="w-3 h-3" />
        Learned
      </span>
    );
  }
  if (status === 'already_known') {
    return (
      <span
        data-testid="explore-status-known"
        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F7F7F2] text-[#101010] text-xs font-semibold shrink-0"
      >
        <CheckCheck className="w-3 h-3" />
        Already knew
      </span>
    );
  }
  return (
    <span
      data-testid="explore-status-unacknowledged"
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[var(--text-secondary)] border border-[var(--border-subtle)] text-xs shrink-0"
    >
      Not learned yet
    </span>
  );
}

/**
 * Determines deliberate asymmetric exhibition column span on 12-col desktop grid
 * so the floor feels like a curated UI museum rather than a flat uniform card dump.
 */
function getExhibitionSpan(index: number, totalOnPage: number): { spanClass: string; featured: boolean } {
  if (totalOnPage <= 2) {
    return { spanClass: 'md:col-span-6', featured: true };
  }
  const cycle = index % 7;
  if (cycle === 0) return { spanClass: 'lg:col-span-7 md:col-span-6', featured: true };
  if (cycle === 1) return { spanClass: 'lg:col-span-5 md:col-span-6', featured: true };
  if (cycle === 2 || cycle === 3 || cycle === 4) {
    return { spanClass: 'lg:col-span-4 md:col-span-6', featured: false };
  }
  if (cycle === 5) return { spanClass: 'lg:col-span-5 md:col-span-6', featured: true };
  return { spanClass: 'lg:col-span-7 md:col-span-6', featured: true };
}

export function ExplorePage() {
  const { user, lastProgressTick } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const urlQuery = searchParams.get('q') ?? '';
  const rawDomain = searchParams.get('domain') ?? 'all';
  const domainFilter = (VALID_DOMAINS.has(rawDomain) ? rawDomain : 'all') as 'all' | DomainSlug;
  const rawDifficulty = searchParams.get('difficulty') ?? 'all';
  const difficultyFilter = (VALID_DIFFICULTIES.has(rawDifficulty) ? rawDifficulty : 'all') as
    | 'all'
    | Difficulty;
  const rawStatus = searchParams.get('status') ?? 'all';
  const statusFilter = (VALID_STATUSES.has(rawStatus) ? rawStatus : 'all') as ExploreStatusFilter;
  const rawSort = searchParams.get('sort') ?? 'featured';
  const sort = (VALID_SORTS.has(rawSort) ? rawSort : 'featured') as ExploreSort;
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const viewMode = searchParams.get('view') === 'index' ? 'index' : 'exhibition';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [data, setData] = useState<ExploreResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Follows the address when it changes by browser navigation, not when it is this box's own text coming back trimmed.
  const sentQuery = useRef<string | null>(null);
  useEffect(() => {
    if (urlQuery !== sentQuery.current) setSearchInput(urlQuery);
    sentQuery.current = null;
  }, [urlQuery]);

  const updateQuery = useCallback(
    (patch: Partial<{
      q: string;
      domain: 'all' | DomainSlug;
      difficulty: 'all' | Difficulty;
      status: ExploreStatusFilter;
      sort: ExploreSort;
      page: number;
      view: 'exhibition' | 'index';
    }>, push = false) => {
      // Read the live URL: router renders run in a transition, so the hook snapshot can lag a fast second click.
      const next = new URLSearchParams(window.location.search);
      next.delete('focus');
      if (patch.q !== undefined) {
        if (patch.q.trim()) next.set('q', patch.q.trim());
        else next.delete('q');
      }
      if (patch.domain !== undefined) {
        if (patch.domain !== 'all') next.set('domain', patch.domain);
        else next.delete('domain');
      }
      if (patch.difficulty !== undefined) {
        if (patch.difficulty !== 'all') next.set('difficulty', patch.difficulty);
        else next.delete('difficulty');
      }
      if (patch.status !== undefined) {
        if (patch.status !== 'all') next.set('status', patch.status);
        else next.delete('status');
      }
      if (patch.sort !== undefined) {
        if (patch.sort !== 'featured') next.set('sort', patch.sort);
        else next.delete('sort');
      }
      if (patch.page !== undefined) {
        if (patch.page > 1) next.set('page', String(patch.page));
        else next.delete('page');
      }
      if (patch.view !== undefined) {
        if (patch.view === 'index') next.set('view', 'index');
        else next.delete('view');
      }
      setSearchParams(next, { replace: !push });
    },
    [searchParams, setSearchParams]
  );

  // The header's search button brings someone without saved words here.
  useEffect(() => {
    if (searchParams.get('focus') !== 'search') return;
    searchInputRef.current?.focus();
    updateQuery({}); // done once, so coming back later does not jump to the box again
  }, [searchParams, location.key, updateQuery]);

  const showResults = () =>
    resultsRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });

  /** A page is a place of its own, so the browser's Back returns to the one before. */
  const turnTo = (target: number) => {
    updateQuery({ page: target }, true);
    resultsRef.current?.focus({ preventScroll: true }); // the pressed button may be gone or disabled on the new page
    showResults();
  };

  // Debounce user typing so search never jitters or spams requests
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery.trim()) return;
    const timer = window.setTimeout(() => {
      sentQuery.current = trimmed;
      updateQuery({ q: trimmed, page: 1 });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, updateQuery]);

  const pageSize = viewMode === 'index' ? 24 : 14;

  const run = useRef(0);
  const loadCatalog = useCallback(async () => {
    const mine = ++run.current; // a slow answer to an older search must not replace a newer one
    setError(null);
    if (!data) setLoading(true);
    else setRefreshing(true);

    try {
      const qs = new URLSearchParams({
        domain: domainFilter,
        difficulty: difficultyFilter,
        status: statusFilter,
        sort,
        page: String(page),
        pageSize: String(pageSize),
      });
      if (urlQuery.trim()) qs.set('search', urlQuery.trim());
      const res = await apiFetch<ExploreResponseDTO>(`/api/explore?${qs.toString()}`);
      if (mine !== run.current) return;
      // An old link can ask for a page that is no longer there.
      if (res.items.length === 0 && page > 1 && res.pagination.totalPages > 0) updateQuery({ page: res.pagination.totalPages });
      setData(res);
    } catch (err) {
      if (mine === run.current) setError(err instanceof Error ? err.message : 'Unable to load the UI specimen exhibition.');
    } finally {
      if (mine === run.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainFilter, difficultyFilter, statusFilter, sort, page, pageSize, urlQuery]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog, lastProgressTick]);

  const resetAllFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
    resultsRef.current?.focus({ preventScroll: true }); // the button leaves with the filters
  };

  const hasActiveFilters =
    Boolean(urlQuery) ||
    domainFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all';

  const facets = data?.facets;
  const activeDomainInfo = facets?.byDomain.find((d) => d.slug === domainFilter) ?? null;

  const learnedSome = (data?.facets.byStatus.learned ?? 0) + (data?.facets.byStatus.alreadyKnown ?? 0) > 0;
  const allLearned = statusFilter === 'unacknowledged' && !urlQuery && learnedSome;
  const plateNumberFor = (idx: number) =>
    data ? String((data.pagination.page - 1) * data.pagination.pageSize + idx + 1).padStart(2, '0') : '';

  return (
    <div className="min-h-screen text-[var(--ink-primary)]">
      {/* The gallery entrance: you describe, the wall answers */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-end">
          <div className="lg:col-span-6 space-y-5">
            <h1
              style={{ fontSize: 'clamp(2.6rem, 5.6vw, 5.5rem)' }}
              className="font-display font-bold leading-[0.92] tracking-[-0.04em] text-[#F7F7F2]"
            >
              <KineticText text="Walk the exhibition." delay={0.15} />
            </h1>
            <p className="text-base sm:text-lg text-[#E8E8E2] max-w-[48ch] leading-relaxed">
              Every specimen on these walls is live. Describe one in your own words and the wall rearranges
              itself to show it.
            </p>
            <p className="font-mono text-xs text-[#A5A59D] tabular-nums">
              {facets
                ? `${facets.totalPublished} specimens · ${facets.byDomain.length} wings · looking never changes your progress`
                : 'Hanging the specimens…'}
            </p>
            <Link
              to="/paths"
              className="inline-flex items-center min-h-[44px] text-sm font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
            >
              Or follow a path through a few of them
            </Link>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <label htmlFor="explore-search-input" className="block text-sm text-[#A5A59D]">
              Describe what you’re imagining
            </label>
            <div className="flex items-center gap-3 border-b-2 border-[#F7F7F2] focus-within:border-[#F5E642] transition-colors">
              <Search className="w-6 h-6 text-[#A5A59D] shrink-0" />
              <input
                ref={searchInputRef}
                id="explore-search-input"
                data-testid="explore-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.nativeEvent.isComposing || !searchInput.trim()) return;
                  updateQuery({ q: searchInput, page: 1 });
                  resultsRef.current?.focus({ preventScroll: true }); // also puts a phone's keyboard away
                  showResults();
                }}
                placeholder="describe it in your own words…"
                style={{ fontSize: 'clamp(1.2rem, 2.4vw, 2.1rem)' }}
                className="w-full py-3 bg-transparent text-[#F7F7F2] font-display font-medium tracking-[-0.02em] caret-[#F5E642] placeholder:text-[#A5A59D] focus:outline-none focus-visible:shadow-none focus-visible:outline-none min-h-[56px]"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => {
                    setSearchInput('');
                    updateQuery({ q: '', page: 1 });
                    searchInputRef.current?.focus();
                  }}
                  className="p-2.5 text-[#F7F7F2] hover:text-[#F5E642] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            {urlQuery && data && !error && (
              <p data-testid="explore-match-count" className="m-0 flex items-center gap-4 min-h-[44px] text-base text-[#F7F7F2]">
                {refreshing || searchInput.trim() !== urlQuery ? (
                  'Looking…'
                ) : (
                  <>
                    <span className="tabular-nums">
                      {data.pagination.totalFiltered === 1 ? '1 match' : `${data.pagination.totalFiltered} matches`}
                    </span>
                    {data.pagination.totalFiltered > 0 && (
                      <button
                        type="button"
                        onClick={showResults}
                        className="lg:hidden min-h-[44px] font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
                      >
                        See {data.pagination.totalFiltered === 1 ? 'it' : 'them'}
                      </button>
                    )}
                  </>
                )}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-[#A5A59D]">Or try</span>
              {BEGINNER_PROMPTS.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    setSearchInput(phrase);
                    updateQuery({ q: phrase, page: 1 });
                  }}
                  className="text-[#F7F7F2] underline decoration-[#575750] underline-offset-4 hover:decoration-[#F5E642] transition-colors min-h-[32px]"
                >
                  “{phrase}”
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Wings and filters stay at hand while you walk the wall */}
      <div className="lg:sticky lg:top-[60px] z-30 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-y border-[var(--border-subtle)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            role="group"
            aria-label="Exhibition wings"
            className="flex items-stretch gap-1 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)]"
          >
            {[{ slug: 'all' as const, name: 'Every wing', count: facets?.totalPublished }, ...(facets?.byDomain ?? [])].map(
              (dom) => {
                const selected = domainFilter === dom.slug;
                return (
                  <button
                    key={dom.slug}
                    type="button"
                    aria-pressed={selected}
                    data-testid={dom.slug === 'all' ? undefined : `explore-wing-${dom.slug}`}
                    onClick={() => updateQuery({ domain: dom.slug, page: 1 }, true)}
                    className={`relative px-3 sm:px-4 py-3.5 text-sm whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-2 ${
                      selected ? 'text-[#F5E642] font-semibold' : 'text-[#A5A59D] hover:text-[#F7F7F2]'
                    }`}
                  >
                    <span>{dom.name}</span>
                    {dom.count !== undefined && (
                      <span className="font-mono text-[11px] tabular-nums opacity-75">{dom.count}</span>
                    )}
                    {selected && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : 'explore-wing-underline'}
                        transition={MOTION_TOKENS.indicatorSpring}
                        className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F5E642]"
                      />
                    )}
                  </button>
                );
              }
            )}
          </div>

          <div className="py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label="Filter by acknowledgement status" className="inline-flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'All concepts', count: facets?.totalPublished },
                    { id: 'unacknowledged', label: 'Not learned yet', count: facets?.byStatus.unacknowledged },
                    { id: 'learned', label: 'Learned', count: facets?.byStatus.learned },
                    { id: 'already_known', label: 'Already knew', count: facets?.byStatus.alreadyKnown },
                  ] as const
                ).map((st) => {
                  const active = statusFilter === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      data-testid={`explore-filter-status-${st.id}`}
                      aria-pressed={active}
                      onClick={() => updateQuery({ status: st.id, page: 1 })}
                      className={`px-3 py-1.5 text-xs border transition-colors min-h-[36px] inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#F5E642] text-[#101010] border-[#F5E642] font-semibold'
                          : 'text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#F7F7F2] hover:text-[#F7F7F2]'
                      }`}
                    >
                      <span>{st.label}</span>
                      {st.count !== undefined && (
                        <span className="font-mono text-[10px] opacity-75 tabular-nums">{st.count}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <select
                aria-label="Filter by difficulty"
                data-testid="explore-filter-difficulty"
                value={difficultyFilter}
                onChange={(e) => updateQuery({ difficulty: e.target.value as 'all' | Difficulty, page: 1 })}
                className="px-3 py-1.5 text-xs bg-[var(--bg-canvas)] text-[var(--ink-primary)] border border-[var(--border-subtle)] min-h-[36px]"
              >
                <option value="all">All difficulty levels</option>
                <option value="foundational">Foundational {facets ? `(${facets.byDifficulty.foundational})` : ''}</option>
                <option value="intermediate">Intermediate {facets ? `(${facets.byDifficulty.intermediate})` : ''}</option>
                <option value="advanced">Advanced {facets ? `(${facets.byDifficulty.advanced})` : ''}</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5">
              <span
                data-testid="explore-result-count"
                aria-live="polite"
                className="font-mono text-xs text-[var(--text-secondary)] tabular-nums"
              >
                {refreshing
                  ? 'Rehanging the wall…'
                  : data
                    ? `${data.items.length} of ${data.pagination.totalFiltered} on view`
                    : 'Loading…'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#F5E642] hover:text-[#F5E642] min-h-[36px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
              <select
                aria-label="Sort exhibition"
                value={sort}
                onChange={(e) => updateQuery({ sort: e.target.value as ExploreSort, page: 1 })}
                className="px-3 py-1.5 text-xs bg-[var(--bg-canvas)] text-[var(--ink-primary)] border border-[var(--border-subtle)] min-h-[36px]"
              >
                <option value="featured">Curator’s hang</option>
                <option value="importance">Most foundational first</option>
                <option value="alphabetical">A–Z</option>
              </select>
              <div role="group" aria-label="Exhibition layout view" className="inline-flex border border-[var(--border-subtle)]">
                <button
                  type="button"
                  aria-label="Exhibition gallery view"
                  aria-pressed={viewMode === 'exhibition'}
                  onClick={() => updateQuery({ view: 'exhibition', page: 1 })}
                  className={`p-2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center transition-colors ${
                    viewMode === 'exhibition' ? 'bg-[#F7F7F2] text-[#101010]' : 'text-[var(--text-secondary)] hover:text-[#F7F7F2]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Compact index view"
                  aria-pressed={viewMode === 'index'}
                  onClick={() => updateQuery({ view: 'index', page: 1 })}
                  className={`p-2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center transition-colors ${
                    viewMode === 'index' ? 'bg-[#F7F7F2] text-[#101010]' : 'text-[var(--text-secondary)] hover:text-[#F7F7F2]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={resultsRef}
        tabIndex={-1}
        data-testid="explore-results"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10 lg:scroll-mt-32 focus:outline-none focus-visible:shadow-none"
      >
        {!activeDomainInfo && <h2 className="sr-only">Results</h2>}
        {activeDomainInfo && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-6 border-b border-[var(--border-subtle)]">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F7F7F2]">
                {activeDomainInfo.name}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl">{activeDomainInfo.description}</p>
            </div>
            <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              {activeDomainInfo.count} specimens in this wing
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="p-4 border border-[#F5E642] text-[#F7F7F2] flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F5E642]" />
              <span>{error}</span>
            </span>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="px-3 py-1.5 bg-[#F5E642] text-[#101010] font-semibold min-h-[36px]"
            >
              Retry
            </button>
          </div>
        )}

        {loading && !data ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-14" aria-busy="true" aria-label="Hanging the specimens">
            {[7, 5, 4, 4, 4].map((span, idx) => (
              <div key={idx} className={span === 7 ? 'lg:col-span-7 md:col-span-6' : span === 5 ? 'lg:col-span-5 md:col-span-6' : 'lg:col-span-4 md:col-span-6'}>
                <div className="h-[240px] bg-[#1C1C1A] animate-pulse" />
                <div className="mt-4 h-5 w-2/3 bg-[#1C1C1A]" />
              </div>
            ))}
          </div>
        ) : data && data.items.length === 0 ? (
          <div className="py-16 sm:py-24 max-w-2xl space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F7F7F2]">
              {allLearned ? 'You have been through all of these.' : 'Nothing on these walls matches yet.'}
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              {allLearned
                ? 'Every concept here is already in your vocabulary.'
                : urlQuery
                ? `No published concept matched “${urlQuery}” with the filters you chose. Try plainer words—how it looks or what it does—or clear a filter.`
                : 'No concepts match this wing, difficulty and status together.'}
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#F5E642] text-[#101010] min-h-[48px]"
            >
              <RotateCcw className="w-4 h-4" />
              Show every specimen
            </button>
          </div>
        ) : viewMode === 'index' ? (
          <div className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
            {data?.items.map((item, idx) => (
              <Link
                key={item.id}
                to={`/concept/${item.slug}?from=explore`}
                state={{ back: location.pathname + location.search }}
                data-testid={`explore-card-${item.slug}`}
                className="group py-4 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-2 items-center hover:bg-[#1C1C1A] transition-colors md:px-3"
              >
                <div className="md:col-span-4 flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums shrink-0">{plateNumberFor(idx)}</span>
                  <h3 className="font-display text-lg font-bold text-[#F7F7F2] group-hover:underline underline-offset-4 truncate">
                    {item.title}
                  </h3>
                </div>
                <p className="md:col-span-5 text-sm text-[var(--text-secondary)] italic line-clamp-1">“{item.plainIntent}”</p>
                <div className="md:col-span-3 flex items-center md:justify-end gap-3">
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">{item.domain.name}</span>
                  <StatusStamp status={item.userProgressStatus} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          /* The wall: lit plates on ink. Plates that stay glide to their new place as the query changes. */
          <div
            className={`grid grid-cols-1 md:grid-cols-12 gap-x-8 lg:gap-x-12 gap-y-14 sm:gap-y-20 items-start transition-opacity duration-200 ${
              refreshing ? 'opacity-60' : 'opacity-100'
            }`}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {data?.items.map((item, idx) => {
                const { spanClass, featured } = getExhibitionSpan(idx, data.items.length);
                return (
                  <motion.div
                    key={item.id}
                    layout={reducedMotion ? false : 'position'}
                    initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={{ ...MOTION_TOKENS.followSpring, opacity: { duration: 0.24 } }}
                    className={spanClass}
                  >
                    <Link
                      to={`/concept/${item.slug}?from=explore`}
                      state={{ back: location.pathname + location.search }}
                      data-testid={`explore-card-${item.slug}`}
                      className="group block focus-visible:outline-offset-8"
                    >
                      {/* The plate: a paper mat, the specimen in its true colours */}
                      <div
                        data-theme="light"
                        className="relative bg-[#F7F7F2] text-[#101010] p-2 sm:p-2.5 overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1.5 shadow-[0_28px_50px_-30px_rgba(0,0,0,0.9)]"
                      >
                        {/* The print develops on its mat the first time the plate scrolls into view */}
                        <motion.div
                          initial={reducedMotion ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
                          whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.95, ease: MOTION_EASE.editorial }}
                          className="relative overflow-hidden border border-[#C8C8C0]"
                        >
                          <motion.div
                            initial={reducedMotion ? false : { scale: 1.12 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 1.3, ease: MOTION_EASE.editorial }}
                          >
                            {hasLesson(item.slug) ? (
                              <LessonPlate slug={item.slug} className={featured ? 'h-[260px] sm:h-[296px]' : 'h-[196px] sm:h-[212px]'} title={item.title} still={Boolean(reducedMotion)} />
                            ) : (
                              <SpecimenPreviewThumbnail
                                rendererType={item.preview.rendererType}
                                props={item.preview.props}
                                title={item.title}
                                featured={featured}
                              />
                            )}
                          </motion.div>
                          <span className="absolute bottom-0 right-0 px-3 py-2 bg-[#101010] text-[#F7F7F2] text-xs font-semibold inline-flex items-center gap-1.5 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-300">
                            Open the lab
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#F5E642]" />
                          </span>
                        </motion.div>
                      </div>

                      {/* Wall label */}
                      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
                        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] pt-1.5">
                          {plateNumberFor(idx)}
                        </span>
                        <div className="space-y-2 min-w-0">
                          <h3
                            className={`font-display font-bold tracking-[-0.03em] text-[#F7F7F2] decoration-[#F5E642] decoration-2 underline-offset-4 group-hover:underline ${
                              featured ? 'text-2xl sm:text-[1.75rem] leading-tight' : 'text-xl leading-snug'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {item.domain.name} · {item.difficulty} · ~{item.estimatedDuration} min · {item.variationCount}{' '}
                            {item.variationCount === 1 ? 'variation' : 'variations'}
                          </p>
                          <p className="text-sm text-[#E8E8E2] leading-relaxed max-w-[60ch]">{item.shortDescription}</p>
                          <p className="text-sm italic text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
                            “{item.plainIntent}”
                          </p>
                          <div className="pt-1">
                            <StatusStamp status={item.userProgressStatus} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Scalable Pagination Bar */}
        {data && data.pagination.totalPages > 1 && (
          <nav
            aria-label="Explore pagination"
            className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              Page <strong className="text-[var(--ink-primary)]">{data.pagination.page}</strong> of{' '}
              <strong className="text-[var(--ink-primary)]">{data.pagination.totalPages}</strong> ·{' '}
              {data.pagination.totalFiltered} matching concepts
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                aria-label="Previous exhibition page"
                disabled={page <= 1}
                onClick={() => turnTo(Math.max(1, page - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono uppercase bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] disabled:opacity-40 min-h-[38px]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {Array.from({ length: Math.min(data.pagination.totalPages, 7) }, (_, i) => {
                const start = Math.max(
                  1,
                  Math.min(page - 3, data.pagination.totalPages - 6)
                );
                const pageNum = start + i;
                if (pageNum > data.pagination.totalPages) return null;
                const active = pageNum === page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => turnTo(pageNum)}
                    className={`w-9 h-9 font-mono text-xs font-semibold border transition-colors tabular-nums ${
                      active
                        ? 'bg-[#F5E642] text-[#101010] border-[#F5E642]'
                        : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                aria-label="Next exhibition page"
                disabled={page >= data.pagination.totalPages}
                onClick={() => turnTo(page + 1)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono uppercase bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] disabled:opacity-40 min-h-[38px]"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
