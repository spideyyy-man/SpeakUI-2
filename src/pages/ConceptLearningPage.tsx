import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, CheckCheck, Copy, History } from 'lucide-react';
import type { ConceptDetailDTO, ProgressStatus } from '@shared/types';
import { apiFetch, getBrowserTimezone } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ConceptRenderer,
  type ConceptRendererLiveState,
} from '@/components/playground/ConceptRenderer';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';
import { composeAiPrompt } from '@/lib/conceptLabIntelligence';
import { CodeSection } from '@/components/learn/CodeSection';
import { LearningJourney } from '@/components/learn/LearningJourney';
import { FocusLab } from '@/components/playground/FocusLab';
import { ReloadNotice } from '@/components/layout/ChunkBoundary';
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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isGuest, notifyProgressUpdated } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);

  const origin = searchParams.get('from');
  const fromExplore = origin === 'explore';
  const fromDiscover = origin === 'discover';

  const [concept, setConcept] = useState<ConceptDetailDTO | null>(null);
  const [inventoryMeta, setInventoryMeta] = useState<InventoryMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<ProgressStatus | null>(null);
  const [copiedCue, setCopiedCue] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [freePlay, setFreePlay] = useState(false);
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

    if (fromInventory) {
      void apiFetch<{ concept: ConceptDetailDTO; inventoryMeta: InventoryMeta }>(
        `/api/inventory/${encodeURIComponent(slug)}`
      )
        .then((res) => {
          setConcept(res.concept);
          setInventoryMeta(res.inventoryMeta);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Unable to load inventory item.');
        })
        .finally(() => setLoading(false));
    } else {
      void apiFetch<{ concept: ConceptDetailDTO }>(`/api/concepts/${encodeURIComponent(slug)}`)
        .then((res) => {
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
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Concept not found.');
        })
        .finally(() => setLoading(false));
    }
  }, [slug, fromInventory]);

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

      if (fromExplore || origin === 'path' || origin === 'practice') {
        // Someone who came from a list goes back to it when they like: show confirmed provenance in place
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
    void navigator.clipboard?.writeText(text);
    setCopiedCue(key);
    window.setTimeout(() => setCopiedCue(null), 1600);
  };

  const backHref = fromInventory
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
    ? 'Back to Design Memory'
    : origin === 'practice'
      ? 'Back to practice'
    : origin === 'path'
      ? 'Back to the path'
    : fromExplore
      ? 'Back to Exhibition'
      : fromDiscover
        ? 'Back to Discovery'
        : user
          ? 'Back to Discovery'
          : 'Back to SpeakUI';

  // The tab says no more than the page does: a lesson keeps its name back until the learner has earned it.
  useTitle(loading ? undefined : !concept ? 'Not found' : lesson && !named && !inventoryMeta ? 'A lesson' : concept.title);

  if (loading || (!error && lesson === undefined)) {
    return <SpeakUILoader label="Initializing design laboratory…" />;
  }

  if (error || !concept) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold uppercase">Concept unavailable</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {error ?? 'Concept could not be loaded.'}
        </p>
        <Link
          to={backHref}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#101010] text-[#F7F7F2]"
        >
          <ArrowLeft className="w-4 h-4" />
          Go back
        </Link>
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

  const backLink = (
    <Link
      to={backHref}
      className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--ink-primary)] min-h-[36px]"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{backLabel}</span>
    </Link>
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
        {statusMessage && <p className="m-0 font-semibold">{statusMessage}</p>}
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

  // Concepts with a hand-built lesson are taught by it; the rest keep the bench below.
  if (lesson) {
    return (
      <div className="min-h-screen text-[var(--ink-primary)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-5 pb-4 space-y-4">
          {backLink}
          {provenanceBanner}
        </div>
        <LearningJourney
          concept={concept}
          lesson={lesson}
          reducedMotion={reducedMotion}
          onAnswer={!fromInventory && !inventoryMeta ? (action) => void handleAcknowledge(action) : undefined}
          submitting={saving}
          error={inventoryMeta ? null : statusMessage}
          onFreePlay={() => setFreePlay(true)}
          onNamed={() => setNamed(true)}
        />
        <CodeSection key={concept.slug} slug={concept.slug} title={concept.title} named={named || Boolean(inventoryMeta)} />
        <AnimatePresence>
          {freePlay && <FocusLab concept={concept} reducedMotion={reducedMotion} onClose={() => setFreePlay(false)} />}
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
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#101010] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[#101010] transition-colors min-h-[48px]"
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
