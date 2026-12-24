import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCheck, Copy, Eye, Maximize2, RotateCcw } from 'lucide-react';
import type { ConceptDetailDTO, ProgressStatus } from '@shared/types';
import type { Beat, Lesson } from '@/lessons/types';
import { readLessonStep, saveLessonStep } from '@/lib/lessonStep';
import { MOTION_TOKENS } from '@/lib/motion';
import { KineticText } from '@/components/motion/KineticText';
import { StageFrame } from '@/components/learn/StageFrame';

interface LearningJourneyProps {
  concept: ConceptDetailDTO;
  lesson: Lesson;
  reducedMotion: boolean;
  /** Omit when the concept is already filed: the last step then offers free play only. */
  onAnswer?: (action: ProgressStatus) => void;
  submitting?: ProgressStatus | null;
  error?: string | null;
  onFreePlay?: () => void;
  /** The learner has reached the step that names the idea, so its name and code may be shown. */
  onNamed?: () => void;
  /** Where to go once the concept is filed, shown on the last step. */
  onward?: ReactNode;
}

const nextBtn =
  'group inline-flex items-center justify-center gap-2 px-6 min-h-[52px] bg-[#101010] text-[#F7F7F2] border-2 border-[#101010] text-base font-semibold transition-colors hover:bg-[#F5E642] hover:text-[#101010]';
const quietBtn =
  'inline-flex items-center justify-center gap-2 px-5 min-h-[52px] border-2 border-[#101010] text-base font-semibold transition-colors hover:bg-[#E8E8E2] disabled:opacity-60';

/**
 * Plays one lesson: a step rail, one caption at a time, the learner's next action, and the lesson's live stage.
 * The stage stays mounted across beats so the demo evolves instead of being replaced.
 */
export function LearningJourney({
  concept,
  lesson,
  reducedMotion,
  onAnswer,
  submitting = null,
  error = null,
  onFreePlay,
  onNamed,
  onward,
}: LearningJourneyProps) {
  const { beats, Stage } = lesson;
  const [left] = useState(() => readLessonStep(concept.slug, beats));
  const [idx, setIdx] = useState(left?.idx ?? 0);
  const [furthest, setFurthest] = useState(left?.furthest ?? 0);
  const [outcomes, setOutcomes] = useState<Record<string, { key: string; note?: string }>>(left?.outcomes ?? {});
  const [showMe, setShowMe] = useState<Record<string, number>>({});
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const rootRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const beat = beats[idx]!;
  const outcome = outcomes[beat.id];

  // A task keeps its first outcome so the reply never flickers; a choice can be changed.
  const done = useCallback(
    (key: string, note?: string) =>
      setOutcomes((prev) => (prev[beat.id] ? prev : { ...prev, [beat.id]: { key, note } })),
    [beat.id]
  );

  const goTo = (i: number) => {
    if (i < 0 || i >= beats.length) return;
    moved.current = true;
    setIdx(i);
    setFurthest((f) => Math.max(f, i));
    setCopyState('idle');
    if (beats.slice(0, i + 1).some((b) => b.kind === 'name')) onNamed?.();
  };

  // A lesson picked up past its Name step has already told its name.
  useEffect(() => {
    if (left && beats.slice(0, left.idx + 1).some((b) => b.kind === 'name')) onNamed?.();
    // Only the place it was opened at counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filed = !onAnswer;
  useEffect(() => {
    const over = filed && beats[idx]!.kind === 'save';
    const started = furthest > 0 || Object.keys(outcomes).length > 0;
    saveLessonStep(concept.slug, started && !over ? { idx, furthest, outcomes } : null);
  }, [concept.slug, beats, idx, furthest, outcomes, filed]);

  // The answer buttons leave once the answer is saved, so the focus goes to what replaced them.
  const wasFiled = useRef(filed);
  useEffect(() => {
    if (filed && !wasFiled.current) headingRef.current?.focus({ preventScroll: true });
    wasFiled.current = filed;
  }, [filed]);

  // On a phone the reply comes after the stage, below the fold: bring it up once the finger has let go.
  const footRef = useRef<HTMLDivElement>(null);
  const replyRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const pressed = useRef(false);
  const answered = useRef({ beat: beat.id, key: outcome?.key });
  useEffect(() => {
    const before = answered.current;
    answered.current = { beat: beat.id, key: outcome?.key };
    if (!outcome || before.beat !== beat.id || before.key === outcome.key) return;
    // “Show me” leaves once it is answered, and would take the focus with it.
    if (asked.current && document.activeElement === document.body) replyRef.current?.focus({ preventScroll: true });
    asked.current = false;
    // Not from under someone who is typing.
    if (document.activeElement?.matches('input:not([type="range"], [type="checkbox"], [type="radio"]), textarea')) return;
    const show = () => {
      footRef.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    };
    // Newer browsers return a promise from scrollIntoView, which React would take for this effect's cleanup.
    if (!pressed.current) {
      show();
      return;
    }
    window.addEventListener('pointerup', show, { once: true });
    return () => window.removeEventListener('pointerup', show);
  }, [beat.id, outcome, reducedMotion]);
  useEffect(() => {
    const down = () => void (pressed.current = true);
    const up = () => void (pressed.current = false);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
    };
  }, []);

  // After moving, put focus on the new question so keyboard and screen-reader users start there.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [idx, reducedMotion]);

  const isDone = (b: Beat, i: number) =>
    b.kind === 'task' || b.kind === 'choice' ? Boolean(outcomes[b.id]) : i < furthest;

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(lesson.prompt);
      setCopyState('copied');
    } catch {
      setCopyState('blocked');
    }
  };

  const next = (label = 'Next') => (
    <button type="button" data-testid="lesson-next" onClick={() => goTo(idx + 1)} className={nextBtn}>
      {label}
      <ArrowRight className="w-5 h-5 text-[#F5E642] group-hover:text-[#101010] transition-colors" />
    </button>
  );

  /** Screen readers only announce text that arrives in a region already on the page, so it is there before its reply. */
  const live = (reply: ReactNode) => (
    <div ref={replyRef} role="status" tabIndex={-1} className="empty:absolute focus:outline-none focus-visible:shadow-none">
      {reply}
    </div>
  );

  // `help` sits under the question; `foot` (the answer and what to do next) comes after the stage on phones.
  let help: ReactNode = null;
  let foot: ReactNode;

  switch (beat.kind) {
    case 'next':
      help = <Detail text={beat.detail} />;
      foot = next();
      break;
    case 'choice': {
      const picked = outcome ? Number(outcome.key) : -1;
      help = <Detail text={beat.detail} />;
      foot = (
        <>
          <div role="group" aria-label={beat.say} className="self-stretch xl:self-start flex flex-col sm:flex-row xl:flex-col gap-2">
            {beat.options.map((opt, i) => (
              <button
                key={opt.label}
                type="button"
                aria-pressed={picked === i}
                onClick={() => setOutcomes((prev) => ({ ...prev, [beat.id]: { key: String(i) } }))}
                className={`inline-flex items-center justify-between gap-3 px-4 min-h-[48px] border-2 border-[#101010] text-left text-base font-medium transition-colors ${
                  picked === i ? 'bg-[#101010] text-[#F7F7F2]' : 'hover:bg-[#E8E8E2]'
                }`}
              >
                {opt.label}
                {picked === i && <Check className="w-4 h-4 text-[#F5E642] shrink-0" />}
              </button>
            ))}
          </div>
          {live(picked >= 0 && <Reply key={picked} text={beat.options[picked]!.reply} />)}
          {picked >= 0 && <div>{next()}</div>}
        </>
      );
      break;
    }
    case 'task':
      help = <Detail text={beat.detail} task />;
      foot = (
        <>
          {live(outcome && <Reply text={[beat.replies[outcome.key] ?? beat.replies.shown, outcome.note].filter(Boolean).join(' ')} />)}
          <div>
            {outcome ? (
              next()
            ) : (
              <button
                key="show-me"
                type="button"
                onClick={() => {
                  asked.current = true;
                  setShowMe((prev) => ({ ...prev, [beat.id]: (prev[beat.id] ?? 0) + 1 }));
                }}
                className="inline-flex items-center gap-2 px-1 min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
              >
                <Eye className="w-4 h-4" />
                Show me
              </button>
            )}
          </div>
        </>
      );
      break;
    case 'name':
      foot = (
        <>
          <p className="m-0 text-base sm:text-lg leading-relaxed max-w-[60ch]">{lesson.name.plain}</p>
          <dl className="m-0 grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm sm:text-base max-w-[60ch]">
            <dt className="font-semibold">Also called</dt>
            <dd className="m-0">{lesson.name.alsoCalled.join(' · ')}</dd>
            <dt className="font-semibold">You’ve seen it in</dt>
            <dd className="m-0">{lesson.name.seenIn}</dd>
            <dt className="font-semibold">Filed in SpeakUI as</dt>
            <dd className="m-0">{concept.title}</dd>
          </dl>
          <div>{next()}</div>
        </>
      );
      break;
    case 'use':
      help = <p className="m-0 text-base sm:text-lg text-[#333333]">Paste this into any AI coding assistant.</p>;
      foot = (
        <>
          <blockquote className="m-0 p-4 bg-[#E8E8E2] font-mono text-sm leading-relaxed max-w-[64ch]">{lesson.prompt}</blockquote>
          <span role="status" className="sr-only">{copyState === 'copied' ? 'Copied' : ''}</span>
          {copyState === 'blocked' && (
            <p role="alert" className="m-0 text-sm font-semibold">
              Copying was blocked by the browser. Select the text and copy it by hand.
            </p>
          )}
          {concept.vocabulary.length > 0 && (
            <details className="text-sm max-w-[64ch]">
              <summary className="cursor-pointer font-semibold min-h-[36px] inline-flex items-center">
                Words that come with it ({concept.vocabulary.length})
              </summary>
              <dl className="m-0 mt-2 space-y-2">
                {concept.vocabulary.map((v) => (
                  <div key={v.term}>
                    <dt className="font-semibold">{v.term}</dt>
                    <dd className="m-0 text-[#333333]">{v.definition}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button type="button" data-testid="lesson-copy-prompt" onClick={() => void copyPrompt()} className={quietBtn}>
              {copyState === 'copied' ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              {copyState === 'copied' ? 'Copied' : 'Copy the prompt'}
            </button>
            {next()}
          </div>
          {onNamed && (
            <button
              type="button"
              onClick={() => {
                const code = document.getElementById('take-the-code');
                code?.focus({ preventScroll: true });
                code?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
              }}
              className="inline-flex items-center min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
            >
              Or take the code itself
            </button>
          )}
        </>
      );
      break;
    case 'save':
      help = (
        <p className="m-0 text-base sm:text-lg leading-relaxed max-w-[52ch] text-[#333333]">
          {onAnswer
            ? 'Either answer files it in your vocabulary. Nothing changes until you choose.'
            : 'You can play with every setting of it, or run the lesson again.'}
        </p>
      );
      foot = (
        <>
          {error && (
            <p role="alert" className="m-0 px-3 py-2 bg-[#101010] text-[#F5E642] text-base font-semibold max-w-[34rem]">
              {error}
            </p>
          )}
          {filed && onward}
          {onAnswer && (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-[34rem]">
              <button
                type="button"
                data-testid="btn-already-knew"
                disabled={submitting !== null}
                onClick={() => onAnswer('already_known')}
                className={quietBtn}
              >
                <CheckCheck className="w-5 h-5" />
                {submitting === 'already_known' ? 'Saving…' : 'Already knew it'}
              </button>
              <button
                type="button"
                data-testid="btn-learned-it"
                disabled={submitting !== null}
                onClick={() => onAnswer('learned')}
                className={`${nextBtn} disabled:opacity-60`}
              >
                <Check className="w-5 h-5 text-[#F5E642] group-hover:text-[#101010] transition-colors" />
                {submitting === 'learned' ? 'Saving…' : 'Learned it'}
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {onFreePlay && concept.playground.configuration.specimen !== 'lesson' && (
              <button
                type="button"
                data-testid="lesson-free-play"
                onClick={onFreePlay}
                className="inline-flex items-center gap-2 min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
              >
                <Maximize2 className="w-4 h-4" />
                Play with every setting
              </button>
            )}
            <button
              type="button"
              onClick={() => goTo(0)}
              className="inline-flex items-center gap-2 min-h-[44px] text-base font-semibold underline underline-offset-4"
            >
              <RotateCcw className="w-4 h-4" />
              Start over
            </button>
          </div>
        </>
      );
      break;
  }

  const say =
    beat.kind === 'name'
      ? lesson.name.say
      : beat.kind === 'use'
        ? 'Now say it to your AI.'
        : beat.kind === 'save'
          ? onAnswer
            ? 'Was this new to you?'
            : 'That’s the whole idea.'
          : beat.say;

  const pad = 'px-4 sm:px-8 lg:px-12';

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <section
        ref={rootRef}
        data-testid="learning-journey"
        data-concept-slug={concept.slug}
        data-theme="light"
        aria-label={`Lesson, step ${idx + 1} of ${beats.length}`}
        className="flex flex-col min-h-[calc(100dvh-11rem)] lg:min-h-[calc(100dvh-6.5rem)] bg-[#F7F7F2] text-[#101010]"
      >
        {/* Step rail: where you are, and a way back to any step */}
        <nav aria-label="Lesson steps" className={`w-full ${pad} pt-4 sm:pt-5 flex items-center justify-between gap-4`}>
          <ol className="hidden lg:flex flex-wrap items-center gap-1 m-0 p-0 list-none">
            {beats.map((b, i) => {
              const current = i === idx;
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={current ? 'step' : undefined}
                    className={`relative inline-flex items-center gap-1.5 px-3 min-h-[40px] text-sm transition-colors ${
                      current ? 'font-semibold' : 'text-[#333333] hover:text-[#101010]'
                    }`}
                  >
                    {current && (
                      <motion.span
                        layoutId={`lesson-step-${lesson.slug}`}
                        transition={MOTION_TOKENS.indicatorSpring}
                        className="absolute inset-0 bg-[#F5E642] border-2 border-[#101010]"
                      />
                    )}
                    <span className="relative inline-flex items-center gap-1.5">
                      {isDone(b, i) && !current ? (
                        <Check className="w-3.5 h-3.5" aria-label="done" />
                      ) : (
                        <span className="font-mono text-xs tabular-nums">{i + 1}</span>
                      )}
                      {b.step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {idx > 0 && (
            <button
              type="button"
              data-testid="lesson-back"
              aria-label="Go back one step"
              onClick={() => goTo(idx - 1)}
              className="lg:hidden shrink-0 inline-flex items-center justify-center w-11 h-11 border-2 border-[#101010] hover:bg-[#E8E8E2]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="lg:hidden flex-1 min-w-0">
            <p className="m-0 text-sm">
              <span className="font-semibold">{beat.step}</span>
              <span className="tabular-nums">
                {' '}
                · {idx + 1} of {beats.length}
              </span>
            </p>
            <div aria-hidden="true" className="mt-1.5 flex gap-1">
              {beats.map((b, i) => (
                <span
                  key={b.id}
                  className={`h-1.5 flex-1 ${
                    i === idx ? 'bg-[#F5E642] outline outline-1 outline-[#101010]' : i < furthest || isDone(b, i) ? 'bg-[#101010]' : 'bg-[#E8E8E2]'
                  }`}
                />
              ))}
            </div>
          </div>

          {onAnswer && beat.kind !== 'save' && (
            <button
              type="button"
              data-testid="btn-already-knew"
              disabled={submitting !== null}
              onClick={() => onAnswer('already_known')}
              className="shrink-0 min-h-[44px] text-sm font-semibold underline underline-offset-4 disabled:opacity-60"
            >
              {submitting === 'already_known' ? 'Saving…' : 'I already know this'}
            </button>
          )}
        </nav>

        {error && beat.kind !== 'save' && (
          <p role="alert" className={`w-full ${pad} pt-3 m-0 text-sm font-semibold`}>
            {error}
          </p>
        )}

        {/* Phones read question → specimen → answer; wide screens put the question beside a full-height specimen. */}
        <div className="flex-1 grid grid-cols-1 grid-rows-[auto_auto_auto] xl:grid-cols-[minmax(26rem,34rem)_minmax(0,1fr)] xl:grid-rows-[auto_minmax(0,1fr)]">
          <div className={`${pad} pt-4 sm:pt-8 xl:pt-10 pb-5 sm:pb-7 xl:pb-2 min-w-0 space-y-5 sm:space-y-6 xl:col-start-1 xl:row-start-1`}>
            <StepNumeral n={idx + 1} total={beats.length} label={beat.step} />
            {beat.kind === 'name' && (
              <p className="text-base sm:text-lg">
                You might have described it as <q className="italic">{concept.plainIntent}</q>
              </p>
            )}
            <h1
              ref={headingRef}
              tabIndex={-1}
              style={{ fontSize: beat.kind === 'name' ? 'clamp(2.1rem, 4.2vw, 3.6rem)' : 'clamp(1.65rem, 2.9vw, 2.6rem)' }}
              className="font-display font-bold leading-[1.04] tracking-[-0.035em] max-w-[24ch] focus:outline-none"
            >
              <KineticText key={beat.id} text={say} delay={0.05} />
            </h1>
            {beat.kind === 'name' && (
              <motion.span
                key={`mark-${beat.id}`}
                aria-hidden="true"
                className="block h-2.5 w-32 bg-[#F5E642] border border-[#101010] origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...MOTION_TOKENS.editorial, delay: 0.5 }}
              />
            )}
            {help}
          </div>

          {/* The stage: the live demo the lesson teaches with. It stays mounted so the demo evolves across steps. */}
          <div data-testid="lesson-stage" className={`${beat.kind === 'save' ? 'max-xl:order-last ' : ''}relative flex min-h-[360px] sm:min-h-[460px] xl:min-h-[560px] bg-[#101010] text-[#F7F7F2] overflow-hidden xl:col-start-2 xl:row-start-1 xl:row-span-2`}>
            <StageFrame label={beat.step} />
            <div className="m-auto w-full max-w-[1100px] px-4 sm:px-10 py-8 sm:py-16 flex justify-center">
              <Stage beat={beat.id} done={done} showMe={showMe[beat.id] ?? 0} reducedMotion={reducedMotion} />
            </div>
          </div>

          <div ref={footRef} className={`${pad} pt-5 pb-8 xl:pb-10 min-w-0 flex flex-col items-start gap-4 xl:col-start-1 xl:row-start-2 xl:self-start`}>
            {foot}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

/** Big step number that rolls over like an odometer; the rail already announces the step, so it is decorative. */
function StepNumeral({ n, total, label }: { n: number; total: number; label: string }) {
  return (
    <div aria-hidden="true" className="hidden md:flex items-end gap-3 select-none">
      <span
        className="relative block overflow-hidden font-display font-bold leading-[0.82] tracking-[-0.05em] tabular-nums py-[0.04em]"
        style={{ fontSize: 'clamp(3.25rem, 5.4vw, 5.25rem)' }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={n}
            className="block"
            initial={{ y: '105%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-105%' }}
            transition={MOTION_TOKENS.shift}
          >
            {String(n).padStart(2, '0')}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="pb-1 font-mono text-xs uppercase tracking-[0.16em] text-[#333333]">
        / {String(total).padStart(2, '0')} — {label}
      </span>
    </div>
  );
}

function Detail({ text, task = false }: { text?: string; task?: boolean }) {
  if (!text) return null;
  return (
    <p className={`m-0 text-base sm:text-lg leading-relaxed max-w-[52ch] ${task ? 'font-medium' : 'text-[#333333]'}`}>
      {task && <strong className="font-bold">Your move: </strong>}
      {text}
    </p>
  );
}

/** The answer to what the learner just did, marked with SpeakUI's yellow discovery square. */
function Reply({ text }: { text: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={MOTION_TOKENS.settle}
      className="m-0 flex gap-3 text-base sm:text-lg leading-relaxed max-w-[56ch]"
    >
      <span aria-hidden="true" className="mt-[0.45em] w-3 h-3 shrink-0 bg-[#F5E642] border border-[#101010]" />
      <span>{text}</span>
    </motion.p>
  );
}
