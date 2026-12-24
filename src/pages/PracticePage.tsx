import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { ConceptDetailDTO, ExploreConceptItemDTO } from '@shared/types';
import { apiFetch } from '@/lib/api';
import { fetchCatalogue } from '@/lib/catalogue';
import { makeQuestion, parseLog, pickRound, recordAnswer, type PracticeQuestion } from '@/lib/practice';
import { PRACTICE_KEY, readStored, writeStored } from '@/lib/storage';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import { useAuth } from '@/context/AuthContext';
import { loadLesson } from '@/lessons';
import { SpecimenPlate } from '@/components/learn/LessonPlate';

/** Kept in the round as the answer of someone who would rather be told; no word is called this. */
const DONT_KNOW = '';
const primaryBtn =
  'inline-flex items-center justify-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-base font-semibold transition-colors hover:bg-[#F5E642] hover:text-[#101010]';

type Line = PracticeQuestion & { item: ExploreConceptItemDTO };

/** The round in progress or just read, so opening a lesson from it and coming back does not lose it. */
let kept: { userId: string | undefined; lines: Line[]; at: number; answers: string[] } | null = null;

/** Six lines for this round: every second one asks for a key term instead, if its lesson has been taken. */
async function writeRound(log: ReturnType<typeof parseLog>): Promise<Line[]> {
  const items = await fetchCatalogue();
  const lines = await Promise.all(
    pickRound(items, log, Date.now()).map(async (item, i) => {
      const vocabulary =
        i % 2 === 1 && item.userProgressStatus
          ? await apiFetch<{ concept: ConceptDetailDTO }>(`/api/concepts/${item.slug}`).then(
              (res) => res.concept.vocabulary,
              () => [] // it can still be asked for by its description
            )
          : [];
      const question = makeQuestion(item, items, vocabulary) ?? makeQuestion(item, items);
      return question && { ...question, item };
    })
  );
  return lines.filter((line): line is Line => line !== null);
}

/** One line of the script: who speaks in the ink margin, what is said beside it. */
function Cue({ who, children }: { who: string; children: ReactNode }) {
  return (
    <div className="md:grid md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
      <p className="m-0 px-4 sm:px-8 md:px-6 lg:pl-12 md:pt-2">
        <span className="inline-block px-2 md:px-0 bg-[#101010] md:bg-transparent max-md:outline max-md:outline-1 max-md:outline-[var(--border-strong)] text-[#F5E642] font-display text-base md:text-lg font-bold">
          {who}
        </span>
      </p>
      <div className="px-4 sm:px-8 lg:px-12 pt-3 md:pt-0 min-w-0">{children}</div>
    </div>
  );
}

export function PracticePage() {
  const { user } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);
  const log = useRef(parseLog(readStored(PRACTICE_KEY)));
  const [resumed] = useState(() => (kept && kept.userId === user?.id ? kept : null));
  const [lines, setLines] = useState<Line[] | null>(resumed?.lines ?? null);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(resumed?.at ?? 0);
  const [answers, setAnswers] = useState<string[]>(resumed?.answers ?? []);
  const run = useRef(0);
  const moved = useRef(false);
  const lineRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => {
    const mine = ++run.current;
    setLines(null);
    setFailed(false);
    setAt(0);
    setAnswers([]);
    writeRound(log.current).then(
      (round) => mine === run.current && setLines(round),
      () => mine === run.current && setFailed(true)
    );
  }, []);

  useEffect(() => {
    if (!resumed) start();
    return () => {
      run.current++;
    };
  }, [start, resumed]);
  useEffect(() => {
    kept = lines && lines.length > 0 ? { userId: user?.id, lines, at, answers } : null;
  }, [user?.id, lines, at, answers]);

  const line = lines?.[at];
  const picked = answers[at];
  const finished = Boolean(lines && lines.length > 0 && !line);

  // Keep the keyboard and the screen reader on the thing that just changed.
  useEffect(() => {
    if (!moved.current || !lines) return;
    lineRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [at, lines]);
  useEffect(() => {
    if (picked !== undefined) nextRef.current?.focus();
  }, [picked]);

  // The specimen is fetched while the learner thinks, so the curtain opens on it at once.
  useEffect(() => {
    if (line) loadLesson(line.slug).catch(() => null);
  }, [line]);

  const answer = (choice: string) => {
    if (!line || picked !== undefined) return;
    setAnswers((prev) => [...prev, choice]);
    // Another tab may have practised since this one opened.
    const stored = readStored(PRACTICE_KEY);
    if (stored !== null) log.current = parseLog(stored);
    log.current = recordAnswer(log.current, line.slug, choice === line.answer, Date.now());
    writeStored(PRACTICE_KEY, JSON.stringify(log.current));
  };

  const right = lines?.filter((l, i) => answers[i] === l.answer).length ?? 0;

  return (
    <div className="prompt-book min-h-[calc(100dvh-3.75rem)] flex flex-col gap-8 sm:gap-10 pb-16">
      <header className="px-4 sm:px-8 md:pl-[calc(11rem+2rem)] lg:pl-[calc(14rem+3rem)] lg:pr-12 pt-6 sm:pt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Say it back</h1>
        {lines && line && (
          <div className="flex items-center gap-4">
            <p className="m-0 text-sm tabular-nums">
              Line {at + 1} of {lines.length}
            </p>
            <div aria-hidden="true" className="flex gap-1">
              {lines.map((l, i) => (
                <span
                  key={l.slug}
                  className={`w-5 h-2.5 border border-[var(--border-strong)] ${
                    i === at ? 'bg-[#F5E642]' : i < at ? 'bg-[var(--ink-primary)]' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </header>

      {failed ? (
        <Cue who="Nobody">
          <div role="alert" className="space-y-6 max-w-[46ch]">
            <p className="m-0 font-display text-3xl sm:text-4xl font-bold leading-tight">The script didn’t arrive.</p>
            <p className="m-0 text-lg">Check your connection. What you have practised before is still here.</p>
            <button type="button" onClick={start} className={primaryBtn}>
              <RotateCcw className="w-4 h-4" />
              Try again
            </button>
          </div>
        </Cue>
      ) : !lines ? (
        <div role="status" aria-label="Writing your lines" className="space-y-10">
          <Cue who="They say">
            <div className="h-24 max-w-3xl bg-[var(--bg-surface)] animate-pulse" />
          </Cue>
          <Cue who="You say">
            <div className="h-14 max-w-xl bg-[var(--bg-surface)] animate-pulse" />
            <div className="mt-8 h-32 max-w-3xl bg-[var(--bg-surface)] animate-pulse" />
          </Cue>
        </div>
      ) : lines.length === 0 ? (
        <Cue who="You say">
          <p className="m-0 font-display text-3xl sm:text-4xl font-bold leading-tight max-w-[20ch]">There are no words to say back yet.</p>
          <p className="mt-4 mb-6 text-lg max-w-[46ch]">Open a few lessons first and they will turn up here.</p>
          <Link to="/explore" className={primaryBtn}>
            Walk the exhibition
          </Link>
        </Cue>
      ) : line ? (
        <motion.section
          key={at}
          ref={lineRef}
          tabIndex={-1}
          data-testid="practice-line"
          aria-label={`Line ${at + 1} of ${lines.length}`}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={MOTION_TOKENS.settle}
          className="space-y-8 sm:space-y-10 focus:outline-none"
        >
          <Cue who="They say">
            <p
              id="practice-prompt"
              style={{ fontSize: 'clamp(1.4rem, 2.8vw, 2.5rem)' }}
              className="m-0 font-medium leading-[1.22] tracking-[-0.015em] max-w-[34ch]"
            >
              “{line.prompt}”
            </p>
          </Cue>

          <Cue who="You say">
            <p
              style={{ fontSize: 'clamp(1.7rem, 4vw, 3.6rem)' }}
              className="m-0 min-h-[2.1em] font-display font-bold leading-[1.05] tracking-[-0.035em] break-words"
            >
              “That’s called{' '}
              {picked === undefined ? (
                <span className="inline-block w-[4.5em] max-w-full h-[0.9em] align-baseline border-b-[5px] border-[var(--ink-primary)]">
                  <span className="sr-only">blank</span>
                </span>
              ) : (
                <motion.span
                  className="inline-block px-[0.12em] bg-[#F5E642] text-[#101010]"
                  initial={reducedMotion ? false : { y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={MOTION_TOKENS.drop}
                >
                  {line.answer}
                </motion.span>
              )}
              .”
            </p>

            <div className="mt-6 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] gap-8 items-start">
              <div className="space-y-5">
                <div role="group" aria-labelledby="practice-prompt" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {line.choices.map((choice) => {
                    const isAnswer = picked !== undefined && choice === line.answer;
                    const isMiss = choice === picked && !isAnswer;
                    return (
                      <button
                        key={choice}
                        type="button"
                        data-testid="practice-choice"
                        aria-disabled={picked !== undefined}
                        onClick={() => answer(choice)}
                        className={`flex items-center justify-between gap-3 px-4 py-3 min-h-[56px] text-left text-base font-semibold border-2 transition-colors ${
                          isAnswer
                            ? 'bg-[#F5E642] text-[#101010] border-[var(--border-strong)]'
                            : isMiss
                              ? 'border-dashed border-[var(--border-strong)] line-through'
                              : picked !== undefined
                                ? 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                : 'border-[var(--border-strong)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)]'
                        }`}
                      >
                        {choice}
                        {isAnswer && <Check className="w-5 h-5 shrink-0" aria-label="the right word" />}
                        {isMiss && <X className="w-5 h-5 shrink-0" aria-label="your answer" />}
                      </button>
                    );
                  })}
                </div>
                {picked === undefined && (
                  <button
                    type="button"
                    data-testid="practice-dont-know"
                    onClick={() => answer(DONT_KNOW)}
                    className="inline-flex items-center min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2"
                  >
                    I don’t know yet
                  </button>
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 min-h-[52px]">
                  {picked !== undefined && (
                    <button
                      ref={nextRef}
                      type="button"
                      data-testid="practice-next"
                      onClick={() => {
                        moved.current = true;
                        setAt(at + 1);
                      }}
                      className={primaryBtn}
                    >
                      {at + 1 === lines.length ? 'Read the whole script' : 'Next line'}
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                  <p role="status" className="m-0 text-base max-w-[44ch]">
                    {picked === undefined
                      ? ''
                      : picked === line.answer
                        ? `Yes, that’s ${line.answer}.`
                        : `This one is ${line.answer}. You’ll hear it again soon.`}
                  </p>
                </div>
              </div>

              {/* The curtain: what the words describe, shown with the answer */}
              <figure className="m-0">
                <div className="relative h-[240px] sm:h-[320px] bg-[#101010] text-[#F7F7F2] overflow-hidden border border-[var(--border-strong)]">
                  {picked === undefined ? (
                    <span aria-hidden="true" className="practice-curtain absolute inset-0" />
                  ) : (
                    <motion.div
                      className="h-full"
                      initial={reducedMotion ? false : { clipPath: 'inset(0% 50% 0% 50%)' }}
                      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                      transition={{ duration: 0.8, ease: MOTION_EASE.editorial }}
                    >
                      <SpecimenPlate concept={line.item} className="h-full" still={reducedMotion} />
                    </motion.div>
                  )}
                </div>
                <figcaption className="mt-2 text-sm text-[var(--text-secondary)] min-h-[1.5em]">
                  {picked === undefined
                    ? 'The curtain opens when you answer.'
                    : line.kind === 'definition'
                      ? `A word that comes with ${line.item.title}.`
                      : line.item.shortDescription}
                </figcaption>
              </figure>
            </div>
          </Cue>
        </motion.section>
      ) : null}

      {finished && lines && (
        <section ref={lineRef} tabIndex={-1} data-testid="practice-script" aria-labelledby="script-title" className="space-y-8 focus:outline-none">
          <Cue who="The script">
            <h2
              id="script-title"
              style={{ fontSize: 'clamp(2.2rem, 5.4vw, 4.8rem)' }}
              className="font-display font-bold leading-[0.95] tracking-[-0.04em] max-w-[16ch]"
            >
              {right === lines.length
                ? 'You had a word for all of it.'
                : right === 0
                  ? 'New words, all of them.'
                  : `${right} of ${lines.length} came straight back.`}
            </h2>
            <p className="mt-4 mb-0 text-lg max-w-[52ch] text-[var(--ink-secondary)]">
              {right === lines.length
                ? 'They will wait a while before they turn up again.'
                : 'The ones to look at again will turn up sooner. There is nothing to keep up with.'}
            </p>
          </Cue>
          <ol className="m-0 p-0 list-none space-y-8">
            {lines.map((l, i) => {
              const missed = answers[i] !== l.answer;
              return (
                <li key={l.slug}>
                  <Cue who={missed ? 'Look again' : 'You knew'}>
                    <div className="pb-6 border-b border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-10 gap-y-2">
                      <p className="m-0 text-base leading-relaxed text-[var(--ink-secondary)] max-w-[48ch]">“{l.prompt}”</p>
                      <div>
                        <p className="m-0 font-display text-2xl font-bold leading-tight">
                          <span className={missed ? 'px-1 bg-[#F5E642] text-[#101010]' : ''}>{l.answer}</span>
                        </p>
                        {missed && (
                          <p className="mt-1 mb-0 text-sm text-[var(--text-secondary)]">
                            {answers[i] === DONT_KNOW ? 'You asked to be told.' : `You said ${answers[i]}.`}
                          </p>
                        )}
                        <Link
                          to={`/concept/${l.slug}?from=practice`}
                          className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold underline underline-offset-4 decoration-2"
                        >
                          {missed ? `Open the lesson on ${l.item.title}` : l.item.title}
                        </Link>
                      </div>
                    </div>
                  </Cue>
                </li>
              );
            })}
          </ol>
          <Cue who="Next">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() => {
                  moved.current = true;
                  start();
                }}
                className={primaryBtn}
              >
                Another round
                <ArrowRight className="w-5 h-5" />
              </button>
              <Link to="/discover" className="inline-flex items-center min-h-[52px] text-base font-semibold underline underline-offset-4 decoration-2">
                Learn a new word
              </Link>
            </div>
          </Cue>
        </section>
      )}
    </div>
  );
}
