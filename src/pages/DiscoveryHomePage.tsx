import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCheck,
  Copy,
  Maximize2,
  RotateCcw,
  X,
} from 'lucide-react';
import type { DiscoveryPayloadDTO, ProgressStatus } from '@shared/types';
import { apiFetch, getBrowserTimezone } from '@/lib/api';
import { fetchCatalogue } from '@/lib/catalogue';
import { dueCount, parseLog } from '@/lib/practice';
import { PRACTICE_KEY, readStored } from '@/lib/storage';
import { useAuth } from '@/context/AuthContext';
import { ConceptRenderer } from '@/components/playground/ConceptRenderer';
import { FocusLab } from '@/components/playground/FocusLab';
import { CodeSection } from '@/components/learn/CodeSection';
import { LearningJourney } from '@/components/learn/LearningJourney';
import { StageFrame } from '@/components/learn/StageFrame';
import { loadLesson } from '@/lessons';
import { ReloadNotice } from '@/components/layout/ChunkBoundary';
import { saveLessonStep } from '@/lib/lessonStep';
import { useLesson } from '@/lib/useLesson';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';

function makeIdempotencyKey(conceptId: string): string {
  return `disc-${conceptId}-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;
}

/** Brings the lesson before the page changes, so it never shows an empty stage. A failure is reported by useLesson. */
async function withLesson(data: DiscoveryPayloadDTO): Promise<DiscoveryPayloadDTO> {
  if (data.concept) await loadLesson(data.concept.slug).catch(() => null);
  return data;
}

type ProgressSummary = DiscoveryPayloadDTO['progressSummary'];

function StageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Finding today's word"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14"
    >
      <div className="lg:col-span-5 space-y-6">
        <div className="h-24 w-full bg-[#101010]/10 animate-pulse" />
        <div className="h-10 w-10 bg-[#101010]/10 animate-pulse" />
        <div className="h-32 w-5/6 bg-[#101010]/15 animate-pulse" />
        <div className="h-5 w-3/4 bg-[#101010]/10 animate-pulse" />
      </div>
      <div className="lg:col-span-7 h-[420px] bg-[#101010]/10 animate-pulse" />
    </div>
  );
}

/** One bar per published concept: the vocabulary you hold, today's word outlined, the rest still ahead. */
function VocabularyMeter({ summary }: { summary: ProgressSummary }) {
  const known = summary.learnedCount + summary.alreadyKnownCount;
  return (
    <div
      role="img"
      aria-label={`${known} of ${summary.totalPublished} concepts in your vocabulary: ${summary.learnedCount} learned here, ${summary.alreadyKnownCount} you already knew.`}
      className="flex items-end gap-[3px] h-10"
    >
      {Array.from({ length: summary.totalPublished }, (_, i) => {
        const tone =
          i < summary.learnedCount
            ? 'h-full bg-[#F5E642]'
            : i < known
              ? 'h-full bg-[#F7F7F2]'
              : i === known
                ? 'h-full border border-[#F5E642]'
                : 'h-1/2 bg-[#333333]';
        return <span key={i} className={`flex-1 min-w-[2px] ${tone}`} />;
      })}
    </div>
  );
}

export function DiscoveryHomePage() {
  const { user, lastProgressTick, notifyProgressUpdated } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const [data, setData] = useState<DiscoveryPayloadDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingAction, setSubmittingAction] = useState<ProgressStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedbackNote, setFeedbackNote] = useState<{ slug: string; text: string } | null>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const [copiedTerm, setCopiedTerm] = useState<string | null>(null);
  const idemKeyRef = useRef<string>('');
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [playVariation, setPlayVariation] = useState('');
  const [due, setDue] = useState(0);
  const [namedSlug, setNamedSlug] = useState<string | null>(null);

  const loadDiscovery = useCallback(async () => {
    setError(null);
    try {
      const tz = encodeURIComponent(user?.preferences.timezone || getBrowserTimezone());
      const res = await withLesson(await apiFetch<DiscoveryPayloadDTO>(`/api/discovery/current?timezone=${tz}`));
      setData(res);
      if (res.concept) {
        idemKeyRef.current = makeIdempotencyKey(res.concept.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load current discovery.');
    } finally {
      setLoading(false);
    }
  }, [user?.preferences.timezone]);

  useEffect(() => {
    void loadDiscovery();
  }, [loadDiscovery, lastProgressTick]);

  // How many words are ready to say back. It is a small extra, so it waits for the page and stays away if it fails.
  const known = data?.progressSummary.totalAcknowledged ?? 0;
  useEffect(() => {
    if (known === 0) return;
    let alive = true;
    fetchCatalogue().then(
      (items) => alive && setDue(dueCount(items, parseLog(readStored(PRACTICE_KEY)), Date.now())),
      () => undefined
    );
    return () => {
      alive = false;
    };
  }, [known]);

  /** Resolves true only once the server has saved the answer. */
  const handleAcknowledge = async (action: ProgressStatus): Promise<boolean> => {
    const activeConcept = data?.concept;
    if (!activeConcept || submittingAction) return false;

    setSubmittingAction(action);
    setError(null);
    try {
      const res = await apiFetch<{
        acknowledgedConceptId: string;
        status: ProgressStatus;
        nextDiscovery: DiscoveryPayloadDTO;
      }>('/api/discovery/acknowledge', {
        method: 'POST',
        body: JSON.stringify({
          conceptId: activeConcept.id,
          action,
          timezone: user?.preferences.timezone || getBrowserTimezone(),
          idempotencyKey: idemKeyRef.current || makeIdempotencyKey(activeConcept.id),
        }),
      });

      await withLesson(res.nextDiscovery);

      // Only confirm and move on AFTER the server has persisted the acknowledgement
      saveLessonStep(activeConcept.slug, null);
      setFeedbackNote({
        slug: activeConcept.slug,
        text:
          action === 'learned'
            ? `“${activeConcept.title}” is now in your vocabulary, learned here.`
            : `“${activeConcept.title}” is now in your vocabulary, as a word you already knew.`,
      });
      setData(res.nextDiscovery);
      if (res.nextDiscovery.concept) {
        idemKeyRef.current = makeIdempotencyKey(res.nextDiscovery.concept.id);
      }
      notifyProgressUpdated();
      return true;
    } catch (err) {
      // Keep the current concept on screen if persistence fails
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your answer. Today’s word is still here—please try again.'
      );
      return false;
    } finally {
      setSubmittingAction(null);
    }
  };

  // The answer is given at the end of a long page: go up to the confirmation and the next word's beginning.
  useEffect(() => {
    if (!feedbackNote) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    noteRef.current?.focus({ preventScroll: true });
  }, [feedbackNote]);

  // Full screen lives in the URL (?play=<slug>) so a phone's Back button closes it and a refresh keeps it.
  const openPlay = (variationSlug: string) => {
    if (!data?.concept) return;
    setPlayVariation(variationSlug);
    setError(null);
    setSearchParams({ play: data.concept.slug }, { state: { playOpened: true }, preventScrollReset: true });
  };

  const closePlay = () => {
    if ((location.state as { playOpened?: boolean } | null)?.playOpened) {
      navigate(-1);
    } else {
      setSearchParams({}, { replace: true, preventScrollReset: true });
    }
  };

  const answerFromPlay = async (action: ProgressStatus) => {
    if (await handleAcknowledge(action)) closePlay();
  };

  const copyCue = async (term: string, cue: string) => {
    try {
      await navigator.clipboard.writeText(cue);
      setCopiedTerm(term);
      window.setTimeout(() => setCopiedTerm(null), 1600);
    } catch {
      setError('Copying was blocked by the browser. Select the prompt text and copy it by hand.');
    }
  };

  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const summary = data?.progressSummary;
  const concept = data?.concept ?? null;
  const discoveryNumber = (summary?.totalAcknowledged ?? 0) + 1;
  const playing = Boolean(concept && searchParams.get('play') === concept.slug);
  const lesson = useLesson(concept?.slug);

  // Motion: the user's words arrive first, the arrow draws, then the term drops in.
  const enter = (delay: number, from: Record<string, number | string>) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, ...from },
          animate: { opacity: 1, y: 0, x: 0, scaleY: 1 },
          transition: { duration: 0.42, delay, ease: MOTION_EASE.editorial },
        };

  return (
    <div className="min-h-[calc(100vh-3.75rem)] flex flex-col text-[#101010]">
      {/* Folio line: where today's word sits in the whole language */}
      <div className="border-b border-[#101010]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-4 font-mono text-[11px] sm:text-xs tabular-nums">
          <span>
            {summary && concept ? (
              <>
                Discovery <strong>{String(discoveryNumber).padStart(2, '0')}</strong> of{' '}
                {summary.totalPublished}
              </>
            ) : (
              'Discover'
            )}
          </span>
          {due > 0 && (
            <Link
              to="/practice"
              data-testid="practice-due"
              className="-my-3 py-3 text-right font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
            >
              {due === 1 ? '1 word is' : `${due} words are`} ready to say back
            </Link>
          )}
          <span className={`truncate ${due > 0 ? 'hidden sm:inline' : ''}`}>{today}</span>
        </div>
      </div>

      {/* Confirmation after the server saved the answer */}
      <AnimatePresence>
        {feedbackNote && (
          <motion.div
            key={feedbackNote.slug}
            ref={noteRef}
            tabIndex={-1}
            data-testid="discovery-saved"
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={MOTION_TOKENS.settle}
            className="bg-[#101010] text-[#F7F7F2] overflow-hidden focus:outline-none"
          >
            <div className="max-w-[1440px] mx-auto pl-4 sm:pl-8 lg:pl-12 pr-2 sm:pr-6 lg:pr-10 py-1 flex items-center gap-x-2 sm:gap-x-4 text-sm">
              <div className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-6">
              <span className="flex items-start gap-2.5 min-w-0 pt-2 sm:pb-2">
                <Check className="w-4 h-4 mt-0.5 text-[#F5E642] shrink-0" />
                <span className="min-w-0 break-words">{feedbackNote.text}</span>
              </span>
              <span className="flex flex-wrap items-center gap-x-5">
                <Link
                  to={`/inventory/${feedbackNote.slug}`}
                  className="inline-flex items-center min-h-[44px] font-semibold underline underline-offset-4 decoration-[#F5E642]"
                >
                  Change this answer
                </Link>
                <Link
                  to="/inventory"
                  className="inline-flex items-center min-h-[44px] font-semibold underline underline-offset-4 decoration-[#F5E642]"
                >
                  Open your lexicon
                </Link>
              </span>
              </div>
              <button
                type="button"
                aria-label="Close this message"
                onClick={() => {
                  setFeedbackNote(null);
                  document.getElementById('main-content')?.focus({ preventScroll: true });
                }}
                className="shrink-0 inline-flex items-center justify-center w-11 h-11 hover:text-[#F5E642]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* A lesson shows its own error next to its answer buttons */}
      {error && data && !lesson && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-5">
          <div role="alert" className="p-4 bg-[#101010] text-[#F7F7F2] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#F5E642]" />
              <span>{error}</span>
            </span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="px-3 py-1.5 bg-[#F5E642] text-[#101010] font-semibold min-h-[36px]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {loading || (concept && lesson === undefined) ? (
        <StageSkeleton />
      ) : !data ? (
        /* The discovery could not be loaded: say so, never pretend the archive is finished */
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-20 flex-1 space-y-6" role="alert">
          <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[0.95]">
            Today’s word didn’t arrive.
          </h1>
          <p className="text-lg max-w-[52ch]">
            {error ?? 'The discovery service did not answer.'} Nothing was recorded—your progress is safe.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDiscovery();
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold min-h-[52px]"
          >
            <RotateCcw className="w-4 h-4" />
            Try again
          </button>
        </div>
      ) : lesson === 'failed' ? (
        <ReloadNotice what="Today’s word" />
      ) : data.completedAll || !concept ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-28 flex-1 space-y-8">
          <h1
            style={{ fontSize: 'clamp(2.8rem, 7vw, 6rem)' }}
            className="font-display font-bold leading-[0.92] tracking-[-0.04em] max-w-[14ch]"
          >
            You speak all {summary?.totalPublished ?? ''} words.
          </h1>
          <p className="text-lg sm:text-xl max-w-[48ch] leading-relaxed">
            Every published concept is in your vocabulary. Revisit any of them in your lexicon, or wander the
            exhibition to see them side by side.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold min-h-[52px]"
            >
              Open your lexicon
            </Link>
            <Link
              to="/practice"
              className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[#101010] font-semibold min-h-[52px] hover:bg-[#101010] hover:text-[#F5E642] transition-colors"
            >
              Say them back
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[#101010] font-semibold min-h-[52px] hover:bg-[#101010] hover:text-[#F5E642] transition-colors"
            >
              Walk the exhibition
            </Link>
          </div>
        </div>
      ) : (
        <>
          {submittingAction && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4"
            >
              <div className="px-4 py-2 bg-[#101010] text-[#F7F7F2] flex items-center gap-3 font-mono text-xs">
                <span className="w-2 h-2 bg-[#F5E642] animate-pulse" />
                {submittingAction === 'learned' ? 'Adding to your vocabulary…' : 'Noting that you knew it…'}
              </div>
            </div>
          )}

          <AnimatePresence>
            {playing && (
              <FocusLab
                key={concept.id}
                concept={concept}
                reducedMotion={reducedMotion}
                heading="Today’s word · free play"
                initialVariationSlug={playVariation}
                onClose={closePlay}
                onAnswer={(action) => void answerFromPlay(action)}
                submitting={submittingAction}
                error={error}
              />
            )}
          </AnimatePresence>

          {lesson ? (
            <>
            <LearningJourney
              key={concept.id}
              concept={concept}
              lesson={lesson}
              reducedMotion={reducedMotion}
              onAnswer={(action) => void handleAcknowledge(action)}
              submitting={submittingAction}
              error={error}
              onFreePlay={() => openPlay('')}
              onNamed={() => setNamedSlug(concept.slug)}
            />
            <CodeSection key={concept.slug} slug={concept.slug} title={concept.title} named={namedSlug === concept.slug} />
            </>
          ) : (
          <>
          <AnimatePresence mode="wait">
            <motion.article
              key={concept.id}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 36 }}
              transition={{ duration: 0.26, ease: MOTION_EASE.settle }}
              className="w-full grid grid-cols-1 xl:grid-cols-[minmax(26rem,36rem)_minmax(0,1fr)] xl:grid-rows-[auto_1fr] xl:min-h-[calc(100dvh-6.5rem)]"
            >
              {/* The translation: their words → the design term. Same paper-and-stage composition as a lesson. */}
              <div className="px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-8 xl:col-start-1 xl:row-start-1 flex flex-col min-w-0">
                <motion.figure {...enter(0, { y: 14 })} className="m-0">
                  <blockquote
                    style={{ fontSize: 'clamp(1.35rem, 2.1vw, 1.85rem)' }}
                    className="m-0 font-medium leading-[1.25] tracking-[-0.01em] max-w-[30ch]"
                  >
                    “{concept.plainIntent}”
                  </blockquote>
                  <figcaption className="mt-3 text-sm">— how you might describe it</figcaption>
                </motion.figure>

                <div className="flex items-center gap-3 my-6 sm:my-7" aria-hidden="true">
                  <motion.span
                    {...enter(0.22, { scaleY: 0 })}
                    style={{ transformOrigin: 'top' }}
                    className="inline-flex flex-col items-center"
                  >
                    <span className="w-[3px] h-8 bg-[#101010]" />
                    <ArrowDown className="w-6 h-6 -mt-2.5" strokeWidth={3} />
                  </motion.span>
                  <motion.span {...enter(0.3, { x: -8 })} className="text-sm font-medium">
                    in interface language, that’s
                  </motion.span>
                </div>

                <h1
                  data-testid="discovery-concept-title"
                  style={{ fontSize: 'clamp(2.75rem, 5.4vw, 5.6rem)' }}
                  className="font-display font-bold leading-[0.92] tracking-[-0.04em]"
                >
                  <motion.span
                    className="block"
                    initial={reducedMotion ? false : { y: -56, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={reducedMotion ? undefined : { ...MOTION_TOKENS.drop, delay: 0.42 }}
                  >
                    {concept.title}
                  </motion.span>
                </h1>

                <motion.p
                  {...enter(0.62, { y: 10 })}
                  className="mt-6 text-lg leading-relaxed max-w-[46ch]"
                >
                  {concept.shortDescription}
                </motion.p>

                <motion.p {...enter(0.7, { y: 6 })} className="mt-4 font-mono text-xs tabular-nums">
                  {concept.domain.name} · {concept.difficulty} · about {concept.estimatedDuration} min
                </motion.p>

                {/* Phones and tablets: the specimen sits below the fold, so the way in is up here */}
                <motion.div {...enter(0.74, { y: 6 })} className="xl:hidden mt-6">
                  <button
                    type="button"
                    data-testid="btn-play-full-screen"
                    onClick={() => openPlay('')}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-2 border-[var(--ink-primary)] text-base font-semibold min-h-[52px]"
                  >
                    <Maximize2 className="w-5 h-5 text-[#F5E642]" />
                    Play with it full screen
                  </button>
                </motion.div>

                {concept.relatedAcknowledged && (
                  <p className="mt-3 text-sm">
                    Builds on{' '}
                    <Link
                      to={`/inventory/${concept.relatedAcknowledged.slug}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      {concept.relatedAcknowledged.title}
                    </Link>
                    , already in your vocabulary.
                  </p>
                )}

              </div>

              {/* The specimen, mounted on the ink stage; it renders in its true colours */}
              <section
                aria-label="Live specimen"
                className="relative flex min-w-0 bg-[#101010] px-4 sm:px-10 py-10 sm:py-16 xl:col-start-2 xl:row-start-1 xl:row-span-2"
              >
                <StageFrame caption="Today’s word" label={concept.domain.name} />
                <motion.div
                  data-theme="light"
                  initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5, ease: MOTION_EASE.editorial }}
                  className="relative m-auto w-full max-w-[880px] min-w-0 text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
                >
                  <ConceptRenderer
                    concept={concept}
                    mode="editorial"
                    reducedMotion={reducedMotion}
                    onExpand={openPlay}
                  />
                </motion.div>
              </section>

                {/* The answer: explicit, two equal-weight choices */}
              <motion.div {...enter(0.78, { y: 10 })} className="px-4 sm:px-8 lg:px-12 pt-8 xl:pt-0 pb-12 xl:col-start-1 xl:row-start-2 space-y-3 min-w-0">
                <p className="font-display text-xl font-bold leading-tight">Was this word new to you?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    data-testid="btn-learned-it"
                    disabled={submittingAction !== null}
                    onClick={() => void handleAcknowledge('learned')}
                    className="group inline-flex items-center justify-between gap-3 px-5 py-4 bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-2 border-[var(--ink-primary)] text-base font-semibold transition-colors hover:bg-[#F7F7F2] hover:text-[#101010] disabled:opacity-60 min-h-[56px]"
                  >
                    <span>{submittingAction === 'learned' ? 'Saving…' : 'Learned it'}</span>
                    <Check className="w-5 h-5 text-[#F5E642] group-hover:text-[#101010]" />
                  </button>
                  <button
                    type="button"
                    data-testid="btn-already-knew"
                    disabled={submittingAction !== null}
                    onClick={() => void handleAcknowledge('already_known')}
                    className="inline-flex items-center justify-between gap-3 px-5 py-4 border-2 border-[#101010] text-base font-semibold transition-colors hover:bg-[#F7F7F2] disabled:opacity-60 min-h-[56px]"
                  >
                    <span>{submittingAction === 'already_known' ? 'Saving…' : 'Already knew it'}</span>
                    <CheckCheck className="w-5 h-5" />
                  </button>
                </div>
                <Link
                  to={`/concept/${concept.slug}?from=discover`}
                  className="group inline-flex items-center gap-1.5 pt-1 text-sm font-semibold underline underline-offset-4"
                >
                  Open the full lab
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
                <p className="m-0 text-sm text-[#333333]">A guided walkthrough, every control, and a prompt for your AI.</p>
              </motion.div>
            </motion.article>
          </AnimatePresence>

          {/* Ink band: the words that come with this one, and the whole language so far */}
          <section aria-label="Your vocabulary" className="mt-auto bg-[#101010] text-[#F7F7F2]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              <div className="lg:col-span-5 space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  {summary ? (
                    <>
                      <span className="tabular-nums text-[#F5E642]">
                        {summary.learnedCount + summary.alreadyKnownCount}
                      </span>{' '}
                      of {summary.totalPublished} words in your vocabulary
                    </>
                  ) : (
                    'Your vocabulary'
                  )}
                </h2>
                {summary && <VocabularyMeter summary={summary} />}
                <p className="text-sm text-[#A5A59D] flex flex-wrap gap-x-5 gap-y-1">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-[#F5E642]" /> learned here
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-[#F7F7F2]" /> already knew
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 border border-[#F5E642]" /> today
                  </span>
                </p>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 decoration-[#F5E642]"
                >
                  See all {summary?.totalPublished ?? ''} in the exhibition
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <p className="m-0 text-sm">
                  Rather follow a line?{' '}
                  <Link to="/paths" className="font-semibold underline underline-offset-4 decoration-[#F5E642]">
                    Choose a path
                  </Link>
                </p>
              </div>

              {concept.vocabulary.length > 0 && (
                <div className="lg:col-span-7">
                  <h2 className="font-display text-lg font-bold mb-4">Words that come with it</h2>
                  <dl className="divide-y divide-[#333333] border-y border-[#333333]">
                    {concept.vocabulary.map((item) => (
                      <div key={item.term} className="py-4 grid grid-cols-1 sm:grid-cols-[minmax(0,12rem)_1fr] gap-x-6 gap-y-1.5">
                        <dt className="font-display font-bold text-[#F5E642]">{item.term}</dt>
                        <dd className="m-0 space-y-2">
                          <p className="text-sm text-[#E8E8E2] leading-relaxed">{item.definition}</p>
                          <div className="flex items-start gap-2">
                            <code className="flex-1 min-w-0 text-xs text-[#A5A59D] leading-relaxed">
                              Ask your AI: “{item.aiPromptCue}”
                            </code>
                            <button
                              type="button"
                              onClick={() => void copyCue(item.term, item.aiPromptCue)}
                              aria-label={`Copy the AI prompt for ${item.term}`}
                              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs border border-[#333333] hover:border-[#F5E642] min-h-[32px]"
                            >
                              {copiedTerm === item.term ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedTerm === item.term ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </section>
          </>
          )}
        </>
      )}
    </div>
  );
}
