import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCheck, Copy, History, RotateCcw } from 'lucide-react';
import type { ConceptDetailDTO, ProgressStatus } from '@shared/types';
import { ApiRequestError, apiFetch, getBrowserTimezone } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ConceptRenderer,
  type ConceptRendererLiveState,
} from '@/components/playground/ConceptRenderer';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { composeAiPrompt } from '@/lib/conceptLabIntelligence';
import { CodeSection } from '@/components/learn/CodeSection';
import { LessonReference } from '@/components/learn/LessonReference';
import { LearningJourney } from '@/components/learn/LearningJourney';
import { FocusLab } from '@/components/playground/FocusLab';
import { ReloadNotice } from '@/components/layout/ChunkBoundary';
import { PATHS } from '@/lib/paths';
import { saveLessonStep } from '@/lib/lessonStep';
import { useLesson } from '@/lib/useLesson';
import { useTitle } from '@/lib/useTitle';
import { MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { KineticText } from '@/components/motion/KineticText';

interface InventoryMeta {
  status: ProgressStatus;
  firstAcknowledgedAt: string;
  lastAcknowledgedAt: string;
  acknowledgedContentVersion: number;
  latestContentVersion: number;
  contentUpdatedSinceAck: boolean;
}

export function ConceptLearningPage({ fromInventory = false }: { fromInventory?: boolean }) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isGuest, notifyProgressUpdated } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const origin = searchParams.get('from');
  const fromExplore = origin === 'explore';
  const fromDiscover = origin === 'discover';

  const [concept, setConcept] = useState<ConceptDetailDTO | null>(null);
  const [inventoryMeta, setInventoryMeta] = useState<InventoryMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; missing: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState<ProgressStatus | null>(null);
  const [copiedCue, setCopiedCue] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [named, setNamed] = useState(false);
  // Asked for by address, so the lesson and its text arrive together instead of one after the other.
  const lesson = useLesson(concept && !loading ? concept.slug : slug);
  const [liveLabState, setLiveLabState] = useState<ConceptRendererLiveState>({
    activeVariationTitle: null,
    effectiveProps: {},
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setStatusMessage(null);
    setNamed(false);
    // Moving on to the next lesson leaves the answer to the last one behind.
    let current = true;
    const fail = (err: unknown, otherwise: string) =>
      current &&
      setError({
        message: err instanceof Error ? err.message : otherwise,
        missing: err instanceof ApiRequestError && err.statusCode === 404,
      });
    const settle = () => current && setLoading(false);

    if (fromInventory) {
      void apiFetch<{ concept: ConceptDetailDTO; inventoryMeta: InventoryMeta }>(
        `/api/inventory/${encodeURIComponent(slug)}`
      )
        .then((res) => {
          if (!current) return;
          setConcept(res.concept);
          setInventoryMeta(res.inventoryMeta);
        })
        .catch((err: unknown) => fail(err, 'Unable to load inventory item.'))
        .finally(settle);
    } else {
      void apiFetch<{ concept: ConceptDetailDTO }>(`/api/concepts/${encodeURIComponent(slug)}`)
        .then((res) => {
          if (!current) return;
          setConcept(res.concept);
          if (res.concept.userProgress) {
            setInventoryMeta({
              status: res.concept.userProgress.status,
              firstAcknowledgedAt: res.concept.userProgress.firstAcknowledgedAt,
              lastAcknowledgedAt: res.concept.userProgress.lastAcknowledgedAt,
              acknowledgedContentVersion: res.concept.userProgress.acknowledgedContentVersion,
              latestContentVersion: res.concept.contentVersion,
              contentUpdatedSinceAck:
                res.concept.contentVersion > res.concept.userProgress.acknowledgedContentVersion,
            });
          } else {
            setInventoryMeta(null);
          }
        })
        .catch((err: unknown) => fail(err, 'The lesson could not be loaded.'))
        .finally(settle);
    }
    return () => {
      current = false;
    };
  }, [slug, fromInventory, attempt]);

  const handleLabStateChange = useCallback((state: ConceptRendererLiveState) => {
    setLiveLabState(state);
  }, []);

  const dynamicAiPrompt = useMemo(() => {
    if (!concept) return '';
    return composeAiPrompt({
      concept,
      activeVariationTitle: liveLabState.activeVariationTitle,
      effectiveProps: liveLabState.effectiveProps,
    });
  }, [concept, liveLabState]);

  const handleAcknowledge = async (action: ProgressStatus) => {
    if (!concept) return;
    // A visitor without an account is a guest; nobody at all means the server could not be reached.
    if (!user) {
      setStatusMessage('SpeakUI can’t be reached right now, so nothing was saved. Reload the page and try again.');
      return;
    }
    setSaving(action);
    try {
      await apiFetch('/api/discovery/acknowledge', {
        method: 'POST',
        body: JSON.stringify({
          conceptId: concept.id,
          action,
          timezone: user.preferences.timezone || getBrowserTimezone(),
          idempotencyKey: `page-${concept.id}-${action}-${Date.now()}`,
        }),
      });
      notifyProgressUpdated();
      saveLessonStep(concept.slug, null);

      if (!fromDiscover) {
        // The answer is confirmed here, where it can still be changed; going on is their own choice.
        const nowIso = new Date().toISOString();
        setInventoryMeta({
          status: action,
          firstAcknowledgedAt: nowIso,
          lastAcknowledgedAt: nowIso,
          acknowledgedContentVersion: concept.contentVersion,
          latestContentVersion: concept.contentVersion,
          contentUpdatedSinceAck: false,
        });
        setStatusMessage(
          `Saved “${concept.title}” as ${action === 'learned' ? 'Learned' : 'Already knew'}.`
        );
      } else {
        navigate('/discover');
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to save.');
    } finally {
      setSaving(null);
    }
  };

  const handleStatusCorrection = async (nextStatus: ProgressStatus) => {
    if (!concept || !inventoryMeta || inventoryMeta.status === nextStatus) return;
    setSaving(nextStatus);
    try {
      const res = await apiFetch<{ status: ProgressStatus; lastAcknowledgedAt: string }>(
        `/api/inventory/${encodeURIComponent(concept.slug)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: nextStatus,
            timezone: user?.preferences.timezone || getBrowserTimezone(),
          }),
        }
      );
      setInventoryMeta({
        ...inventoryMeta,
        status: res.status,
        lastAcknowledgedAt: res.lastAcknowledgedAt,
      });
      setStatusMessage(
        `Updated inventory status to ${res.status === 'learned' ? 'Learned' : 'Already knew'}.`
      );
      notifyProgressUpdated();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setSaving(null);
    }
  };

  const copyText = (key: string, text: string) => {
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => {
          setCopiedCue(key);
          window.setTimeout(() => setCopiedCue(null), 1600);
        },
        () => setStatusMessage('Copying was blocked by the browser. Select the text and copy it by hand.')
      );
  };

  // Full screen is part of the address, so a phone's Back button closes it and stays in the lesson.
  const linkState = location.state as { back?: string; playOpened?: boolean } | null;
  const playing = Boolean(concept && searchParams.get('play') === concept.slug);
  const openPlay = () => {
    if (!concept) return;
    const next = new URLSearchParams(searchParams);
    next.set('play', concept.slug);
    setSearchParams(next, { state: { ...linkState, playOpened: true } });
  };
  const closePlay = () => {
    if (linkState?.playOpened) {
      navigate(-1);
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.delete('play');
    setSearchParams(next, { replace: true, state: linkState });
  };

  // The list this lesson was opened from, with its search, filters and page.
  const list = fromInventory ? '/inventory' : fromExplore ? '/explore' : null;
  const cameFrom = list && linkState?.back && linkState.back.split('?')[0] === list ? linkState.back : null;

  const backHref = cameFrom
    ? cameFrom
    : fromInventory
    ? '/inventory'
    : origin === 'practice'
      ? '/practice'
    : origin === 'path'
      ? `/paths/${encodeURIComponent(searchParams.get('path') ?? '')}`
    : fromExplore
      ? '/explore'
      : fromDiscover
        ? '/discover'
        : user
          ? '/discover'
          : '/';

  const backLabel = fromInventory
    ? 'Back to Inventory'
    : origin === 'practice'
      ? 'Back to practice'
    : origin === 'path'
      ? 'Back to the path'
    : fromExplore
      ? 'Back to Explore'
      : fromDiscover
        ? 'Back to Discovery'
        : user
          ? 'Back to Discovery'
          : 'Back to SpeakUI';

  // The tab says no more than the page does: a lesson keeps its name back until the learner has earned it.
  // Someone who opened the address itself, or a search engine, has the name already.
  const openedDirectly = location.key === 'default';
  useTitle(loading ? undefined : error || !concept ? (error?.missing ? 'Not found' : 'Not loaded') : lesson && !named && !inventoryMeta && !openedDirectly ? 'A lesson' : concept.title);

  if (loading || (!error && lesson === undefined)) {
    return <SpeakUILoader label="Initializing design laboratory…" />;
  }

  if (error || !concept) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold uppercase">
          {error?.missing ? 'Concept unavailable' : 'This lesson didn’t arrive'}
        </h1>
        <p role="alert" className="text-base text-[var(--text-secondary)]">
          {error?.message ?? 'The lesson could not be loaded.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {!error?.missing && (
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="inline-flex items-center gap-2 px-5 min-h-[44px] text-sm font-semibold bg-[#F5E642] text-[#101010] border-2 border-[#101010]"
            >
              <RotateCcw className="w-4 h-4" />
              Try again
            </button>
          )}
          <Link
            to={backHref}
            className="inline-flex items-center gap-2 px-5 min-h-[44px] text-sm font-semibold bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-2 border-[var(--ink-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
          {error?.missing && !fromExplore && (
            <Link to="/explore" className="inline-flex items-center px-3 min-h-[44px] text-sm font-semibold underline underline-offset-4">
              Browse every lesson
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (lesson === 'failed') return <ReloadNotice what="This lesson" />;

  const fmtFiled = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const titleBlock: Array<[string, string]> = [
    ['Field', concept.domain.name],
    ['Level', concept.difficulty.charAt(0).toUpperCase() + concept.difficulty.slice(1)],
    ['Time', `about ${concept.estimatedDuration} min`],
    ['Revision', `v${concept.contentVersion}`],
  ];

  // Going back in history also returns to the place in the list; a new tab gets the address.
  const goBack = (e: MouseEvent) => {
    if (!cameFrom || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(-1);
  };
  const backState = origin === 'path' ? { fromLesson: concept.slug } : undefined;

  const backLink = (
    <Link
      to={backHref}
      state={backState}
      onClick={goBack}
      className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--ink-primary)] min-h-[44px]"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{backLabel}</span>
    </Link>
  );

  // The next stop is not named: its lesson tells the name when the learner has seen the idea.
  const path = origin === 'path' ? PATHS.find((p) => p.id === searchParams.get('path')) : undefined;
  const stop = path ? path.stops.findIndex((s) => s.slug === concept.slug) : -1;
  const nextStop = stop >= 0 ? path?.stops[stop + 1] : undefined;
  const onward = (
    <div data-testid="lesson-onward" className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {path && nextStop && (
        <Link
          to={`/concept/${nextStop.slug}?from=path&path=${encodeURIComponent(path.id)}`}
          data-testid="lesson-next-stop"
          className="group inline-flex items-center justify-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-2 border-[var(--ink-primary)] text-base font-semibold transition-colors hover:bg-[#F5E642] hover:text-[#101010]"
        >
          Next stop on this path, {stop + 2} of {path.stops.length}
          <ArrowRight className="w-5 h-5 text-[#F5E642] group-hover:text-[#101010]" />
        </Link>
      )}
      {path && stop >= 0 && !nextStop && <p className="m-0 text-base font-semibold">That was the last stop on this path.</p>}
      <Link
        to={backHref}
        state={backState}
        onClick={goBack}
        className="inline-flex items-center gap-2 min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2"
      >
        {backLabel.replace('Back', 'Return')}
      </Link>
    </div>
  );

  const provenanceBanner = inventoryMeta && (
    <div
      data-testid="inventory-provenance-banner"
      className="py-4 border-y-2 border-[var(--border-strong)] flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="space-y-1 text-sm">
        <p className="m-0 flex flex-wrap items-center gap-2">
          <History className="w-4 h-4" />
          <span>
            Filed in your lexicon as{' '}
            <strong className={inventoryMeta.status === 'learned' ? 'px-1 bg-[#F5E642] text-[#101010]' : 'px-1 bg-[var(--ink-primary)] text-[var(--bg-canvas)]'}>
              {inventoryMeta.status === 'learned' ? 'Learned' : 'Already knew'}
            </strong>{' '}
            on <span className="tabular-nums">{fmtFiled.format(new Date(inventoryMeta.firstAcknowledgedAt))}</span>, at revision v
            {inventoryMeta.acknowledgedContentVersion}.
          </span>
        </p>
        {inventoryMeta.contentUpdatedSinceAck && (
          <p className="m-0 text-[var(--ink-primary)]">Revised to v{inventoryMeta.latestContentVersion} since you filed it.</p>
        )}
      </div>
      <div role="group" aria-label="Correct the recorded status" className="inline-flex border border-[var(--border-strong)] shrink-0 self-start md:self-auto">
        <button
          type="button"
          disabled={saving !== null}
          aria-pressed={inventoryMeta.status === 'learned'}
          onClick={() => void handleStatusCorrection('learned')}
          className={`px-3.5 py-1.5 text-sm font-semibold min-h-[38px] ${
            inventoryMeta.status === 'learned' ? 'bg-[#F5E642] text-[#101010]' : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          Learned
        </button>
        <button
          type="button"
          disabled={saving !== null}
          aria-pressed={inventoryMeta.status === 'already_known'}
          onClick={() => void handleStatusCorrection('already_known')}
          className={`px-3.5 py-1.5 text-sm font-semibold min-h-[38px] ${
            inventoryMeta.status === 'already_known'
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          Already knew
        </button>
      </div>
    </div>
  );

  // Always in the page, so a screen reader hears the message when it is filled in.
  const savedNote = (
    <div role="status" className="!mt-0 text-sm font-semibold">
      {inventoryMeta && statusMessage && <p className="m-0 pt-3">{statusMessage}</p>}
    </div>
  );

  // Concepts with a hand-built lesson are taught by it; the rest keep the bench below.
  if (lesson) {
    return (
      <div className="min-h-screen text-[var(--ink-primary)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-5 pb-4 space-y-4">
          {backLink}
          {provenanceBanner}
          {inventoryMeta && (
            <a href="#look-it-up" className="inline-flex items-center min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]">
              Look it up
            </a>
          )}
          {savedNote}
          {/* Answered before the end: the way on must not wait on a step they may never open. */}
          {inventoryMeta && statusMessage && !named && onward}
        </div>
        <LearningJourney
          key={concept.slug}
          concept={concept}
          lesson={lesson}
          reducedMotion={reducedMotion}
          onAnswer={!fromInventory && !inventoryMeta ? (action) => void handleAcknowledge(action) : undefined}
          submitting={saving}
          error={inventoryMeta ? null : statusMessage}
          onFreePlay={openPlay}
          onNamed={() => setNamed(true)}
          onward={onward}
        />
        <LessonReference key={`about-${concept.slug}`} concept={concept} lesson={lesson} named={named || Boolean(inventoryMeta)} />
        <CodeSection key={concept.slug} slug={concept.slug} title={concept.title} named={named || Boolean(inventoryMeta)} />
        <AnimatePresence>
          {playing && <FocusLab concept={concept} reducedMotion={reducedMotion} onClose={closePlay} />}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[var(--ink-primary)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-14 sm:pb-20 space-y-10">
        {backLink}

        {/* The drawing's heading: the name on the left, the title block in the corner */}
        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={MOTION_TOKENS.reveal}
          className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-end"
        >
          <div className="lg:col-span-7 space-y-4">
            <h1
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)' }}
              className="font-display font-bold leading-[0.95] tracking-[-0.04em]"
            >
              <KineticText text={concept.title} delay={0.1} />
            </h1>
            <p className="text-lg text-[var(--ink-secondary)] max-w-[52ch] leading-relaxed">{concept.shortDescription}</p>
            <p className="text-sm text-[var(--text-secondary)]">
              New to it? Start the guided walkthrough on the bench below—each step changes one thing and says why.
            </p>
          </div>

          <dl className="lg:col-span-5 m-0 border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] grid grid-cols-2 text-sm">
            {titleBlock.map(([label, value], idx) => (
              <div
                key={label}
                className={`px-3 py-2 border-[var(--border-strong)] ${idx % 2 === 0 ? 'border-r' : ''} border-b`}
              >
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">{label}</dt>
                <dd className="m-0 mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
            <div className="col-span-2 px-3 py-2.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">Usually asked for as</dt>
              <dd className="m-0 mt-0.5 italic leading-snug">“{concept.plainIntent}”</dd>
            </div>
          </dl>
        </motion.header>

        {provenanceBanner}
        {savedNote}

        {concept.relatedAcknowledged && (
          <p className="m-0 text-sm">
            Builds on{' '}
            <Link to={`/inventory/${concept.relatedAcknowledged.slug}`} className="font-semibold underline underline-offset-4">
              {concept.relatedAcknowledged.title}
            </Link>
            , which is already in your lexicon—notice what this one adds.
          </p>
        )}

        {/* The bench */}
        <section aria-label="Interactive design laboratory">
          <ConceptRenderer
            concept={concept}
            mode="laboratory"
            reducedMotion={reducedMotion}
            onStateChange={handleLabStateChange}
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
          {/* Drawing notes */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold pb-3 border-b-2 border-[var(--border-strong)]">Notes</h2>
            <ol className="list-none m-0 p-0">
              {[
                ['How it works', concept.fullExplanation],
                ['When to use it', concept.usageContext],
              ].map(([heading, body], idx) => (
                <li key={heading} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-5 border-b border-[var(--border-subtle)]">
                  <span className="font-mono text-sm font-semibold tabular-nums pt-0.5">{idx + 1}.</span>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-bold leading-tight">{heading}</h3>
                    <p className="m-0 text-[15px] text-[var(--ink-secondary)] leading-relaxed max-w-[62ch]">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7 space-y-10">
            {/* The words to hand to an AI, kept in step with the bench */}
            <div data-testid="lab-ai-prompt-studio" className="bg-[#101010] text-[#F7F7F2]">
              <div className="px-5 sm:px-6 pt-5 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold">Say it to your AI</h2>
                <span className="text-xs text-[#A5A59D]">
                  Follows the bench ·{' '}
                  {liveLabState.activeVariationTitle ? liveLabState.activeVariationTitle : concept.title}
                </span>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <code className="block text-sm text-[#F7F7F2] leading-relaxed bg-[#1C1C1A] p-4 border border-[#383834]">
                  “{dynamicAiPrompt}”
                </code>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#A5A59D]">Paste it into any coding assistant to rebuild what you configured.</span>
                  <button
                    type="button"
                    data-testid="copy-live-ai-prompt"
                    onClick={() => copyText('__live_ai_prompt__', dynamicAiPrompt)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#F5E642] text-[#101010] hover:bg-[#F7F7F2] transition-colors min-h-[40px]"
                  >
                    {copiedCue === '__live_ai_prompt__' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCue === '__live_ai_prompt__' ? 'Copied' : 'Copy the prompt'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Key: the terms on this drawing */}
            <div>
              <div className="flex items-baseline justify-between pb-3 border-b-2 border-[var(--border-strong)]">
                <h2 className="font-display text-2xl font-bold">Key terms</h2>
                <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">{concept.vocabulary.length}</span>
              </div>
              <dl className="m-0">
                {concept.vocabulary.map((item) => (
                  <div key={item.term} className="py-5 border-b border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-[minmax(0,13rem)_1fr] gap-x-6 gap-y-2">
                    <dt className="font-display font-bold text-lg leading-tight">{item.term}</dt>
                    <dd className="m-0 space-y-2.5">
                      <p className="m-0 text-[15px] text-[var(--ink-secondary)] leading-relaxed">{item.definition}</p>
                      <div className="flex items-start gap-3">
                        <code className="flex-1 min-w-0 text-xs text-[var(--text-secondary)] leading-relaxed">“{item.aiPromptCue}”</code>
                        <button
                          type="button"
                          onClick={() => copyText(item.term, item.aiPromptCue)}
                          aria-label={`Copy the prompt for ${item.term}`}
                          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] transition-colors min-h-[32px]"
                        >
                          {copiedCue === item.term ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedCue === item.term ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Explicit acknowledgement; never shown once the concept is already filed (Audit A.8) */}
        {!fromInventory && !inventoryMeta && (
          <div className="pt-8 border-t-2 border-[var(--border-strong)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold">
                Add this concept to your design memory
              </h2>
              <p className="m-0 text-sm text-[var(--text-secondary)] max-w-[60ch]">
                Exploring never changes your history on its own. Record it only when you choose to.
                {isGuest && ' It is kept in this browser.'}
              </p>
              {statusMessage && (
                <p role="alert" className="m-0 text-sm font-semibold">
                  {statusMessage}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                disabled={saving !== null}
                onClick={() => void handleAcknowledge('already_known')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] hover:bg-[var(--bg-surface)] min-h-[48px]"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Already knew it</span>
              </button>
              <button
                type="button"
                disabled={saving !== null}
                onClick={() => void handleAcknowledge('learned')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[var(--ink-primary)] transition-colors min-h-[48px]"
              >
                <Check className="w-4 h-4" />
                <span>Learned it</span>
              </button>
            </div>
          </div>
        )}
      </div>
      <CodeSection key={concept.slug} slug={concept.slug} title={concept.title} named />
    </div>
  );
}
