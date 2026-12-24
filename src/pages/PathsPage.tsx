import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigationType, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCheck, RotateCcw } from 'lucide-react';
import type { ExploreConceptItemDTO, ProgressStatus } from '@shared/types';
import { fetchCatalogue } from '@/lib/catalogue';
import { PATHS, type LearningPath } from '@/lib/paths';
import { useTitle } from '@/lib/useTitle';
import { useSpeakMotionSafe } from '@/lib/motion';
import { useAuth } from '@/context/AuthContext';
import { KineticText } from '@/components/motion/KineticText';
import { SpecimenPlate } from '@/components/learn/LessonPlate';

type Catalogue = Map<string, ExploreConceptItemDTO>;

const fill = (status: ProgressStatus | null | undefined) =>
  status === 'learned' ? 'bg-[#F5E642]' : status === 'already_known' ? 'bg-[var(--ink-primary)]' : 'bg-[var(--bg-canvas)]';

/** The path's stops that are published, with the person's progress, and the first one still ahead. */
function follow(path: LearningPath, catalogue: Catalogue) {
  const stops = path.stops.flatMap((stop) => {
    const concept = catalogue.get(stop.slug);
    return concept ? [{ ...stop, concept }] : [];
  });
  return {
    stops,
    done: stops.filter((s) => s.concept.userProgressStatus).length,
    next: stops.find((s) => !s.concept.userProgressStatus),
  };
}

export function PathsPage() {
  const { id } = useParams<{ id: string }>();
  const { lastProgressTick } = useAuth();
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [failed, setFailed] = useState(false);
  const path = PATHS.find((p) => p.id === id);
  useTitle(id ? (path?.title ?? 'No such path') : 'Paths');

  const load = useCallback(() => {
    setFailed(false);
    fetchCatalogue().then(
      (items) => setCatalogue(new Map(items.map((i) => [i.slug, i]))),
      () => setFailed(true)
    );
  }, []);
  useEffect(load, [load, lastProgressTick]);

  if (id && !path) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-20 space-y-6">
        <h1 className="font-display text-4xl font-bold">No path leads here.</h1>
        <Link to="/paths" className="inline-flex items-center gap-2 min-h-[44px] font-semibold underline underline-offset-4">
          See every path
        </Link>
      </div>
    );
  }

  const trouble = failed && !catalogue && (
    <div role="alert" className="py-8 flex flex-wrap items-center gap-x-6 gap-y-3">
      <p className="m-0 text-lg">Your place on the paths couldn’t be loaded.</p>
      <button
        type="button"
        onClick={load}
        className="inline-flex items-center gap-2 px-5 min-h-[48px] font-semibold bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
      >
        <RotateCcw className="w-4 h-4" />
        Try again
      </button>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-14 pb-20">
      {path ? <OnePath path={path} catalogue={catalogue} trouble={trouble} /> : <AllPaths catalogue={catalogue} trouble={trouble} />}
    </div>
  );
}

interface ViewProps {
  catalogue: Catalogue | null;
  trouble: ReactNode;
}

/** Every path as a line leaving one shared trunk, with a square for each stop. */
function AllPaths({ catalogue, trouble }: ViewProps) {
  return (
    <>
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 items-end pb-10 sm:pb-14">
        <h1
          style={{ fontSize: 'clamp(2.6rem, 6.4vw, 6rem)' }}
          className="lg:col-span-8 font-display font-bold leading-[0.92] tracking-[-0.04em]"
        >
          <KineticText text="Where would you like to end up?" delay={0.1} />
        </h1>
        <div className="lg:col-span-4 flex flex-col gap-4">
          <p className="m-0 text-base sm:text-lg leading-relaxed max-w-[44ch]">
            Each line is a few lessons in an order that makes sense. Get on anywhere, and leave when you like.
          </p>
          <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-2">
              <span className={`w-3 h-3 border-2 border-[var(--border-strong)] ${fill('learned')}`} /> learned here
            </span>
            <span className="inline-flex items-center gap-2">
              <span className={`w-3 h-3 border-2 border-[var(--border-strong)] ${fill('already_known')}`} /> already knew
            </span>
            <span className="inline-flex items-center gap-2">
              <span className={`w-3 h-3 border-2 border-[var(--border-strong)] ${fill(null)}`} /> ahead
            </span>
          </p>
        </div>
      </header>
      {trouble}
      <ul data-testid="path-list" className="m-0 p-0 list-none border-l-[6px] border-[var(--border-strong)]">
        {PATHS.map((path) => {
          const progress = catalogue && follow(path, catalogue);
          const stops = progress?.stops ?? path.stops.map((s) => ({ ...s, concept: null }));
          return (
            <li key={path.id}>
              <Link
                to={`/paths/${path.id}`}
                data-testid={`path-${path.id}`}
                className="group block pt-7 pb-9 transition-colors hover:bg-[var(--bg-surface)]"
              >
                <div className="pl-4 sm:pl-8 pr-2 sm:pr-6 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-2 items-baseline">
                  <h2 className="lg:col-span-5 font-display text-2xl sm:text-3xl font-bold leading-tight group-hover:underline underline-offset-4 decoration-[3px]">
                    {path.title}
                  </h2>
                  <p className="lg:col-span-4 m-0 text-[15px] leading-relaxed text-[var(--ink-secondary)]">{path.promise}</p>
                  <p className="lg:col-span-3 m-0 text-sm lg:text-right min-h-[1.5em]">
                    {progress &&
                      (progress.next ? (
                        <>
                          <span className="tabular-nums">
                            {progress.done} of {stops.length}
                          </span>
                          <span className="text-[var(--text-secondary)]"> · next, </span>
                          <strong className="font-semibold">{progress.next.concept.title}</strong>
                        </>
                      ) : (
                        <strong className="px-1 bg-[#F5E642] text-[#101010]">All {stops.length} in your vocabulary</strong>
                      ))}
                  </p>
                </div>
                <div aria-hidden="true" className="relative mt-5 pl-4 sm:pl-8 pr-2 sm:pr-6 h-6 flex items-center justify-between">
                  <span className="absolute left-0 right-2 sm:right-6 h-[6px] bg-[var(--ink-primary)]" />
                  {stops.map((s) => (
                    <span
                      key={s.slug}
                      className={`relative border-[3px] border-[var(--border-strong)] ${
                        s.slug === progress?.next?.slug ? 'w-6 h-6' : 'w-4 h-4'
                      } ${fill(s.concept?.userProgressStatus)}`}
                    />
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** One path, walked top to bottom: why each stop comes next, with the next one open. */
function OnePath({ path, catalogue, trouble }: ViewProps & { path: LearningPath }) {
  const { user } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);
  const progress = catalogue && follow(path, catalogue);
  const { state } = useLocation();
  const arrival = useNavigationType();
  const nextRef = useRef<HTMLLIElement>(null);
  const ready = Boolean(progress);

  // Coming back from a lesson, the reader finds the next stop in view instead of the top of the path.
  useEffect(() => {
    if (!ready || arrival === 'POP' || !(state as { fromLesson?: string } | null)?.fromLesson) return;
    // After the shell has taken the new page to its top.
    const timer = window.setTimeout(() => nextRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }), 0);
    return () => window.clearTimeout(timer);
  }, [ready, arrival, state]);

  const lessonHref = (slug: string) => `/concept/${slug}?from=path&path=${path.id}`;
  return (
    <>
      <Link to="/paths" className="inline-flex items-center gap-2 min-h-[44px] text-sm text-[var(--text-secondary)] hover:text-[var(--ink-primary)]">
        <ArrowLeft className="w-4 h-4" />
        Every path
      </Link>
      <header className="pt-4 pb-10 sm:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 items-end">
        <h1
          style={{ fontSize: 'clamp(2.6rem, 6.4vw, 6rem)' }}
          className="lg:col-span-8 font-display font-bold leading-[0.92] tracking-[-0.04em]"
        >
          <KineticText text={path.title} delay={0.05} />
        </h1>
        <div className="lg:col-span-4 flex flex-col gap-3">
          <p className="m-0 text-base sm:text-lg leading-relaxed max-w-[44ch]">{path.promise}</p>
          <p data-testid="path-progress" className="m-0 text-sm font-semibold min-h-[1.5em]">
            {progress && `${progress.done} of ${progress.stops.length} in your vocabulary`}
          </p>
        </div>
      </header>
      {trouble}
      {progress && !progress.next && (
        <div data-testid="path-finished" className="mb-12 py-8 border-y-[6px] border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">You have walked all of it.</h2>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link to="/practice" className="inline-flex items-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold">
              Say it back
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/paths" className="inline-flex items-center min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2">
              Choose another path
            </Link>
          </div>
        </div>
      )}
      {!progress ? (
        !trouble && (
          <div role="status" aria-label="Laying the path" className="space-y-6">
            {path.stops.map((s) => (
              <div key={s.slug} className="h-16 max-w-3xl bg-[var(--bg-surface)] animate-pulse" />
            ))}
          </div>
        )
      ) : (
        <>
          <ol data-testid="path-stops" className="m-0 p-0 list-none">
            {progress.stops.map(({ slug, why, concept }, i) => {
              const status = concept.userProgressStatus;
              const isNext = slug === progress.next?.slug;
              const last = i === progress.stops.length - 1;
              return (
                <li key={slug} ref={isNext ? nextRef : undefined} aria-current={isNext ? 'step' : undefined} className="scroll-mt-8 grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 sm:gap-x-8">
                  <div aria-hidden="true" className="relative">
                    {!last && <span className="absolute left-[13px] top-3 -bottom-3 w-[6px] bg-[var(--ink-primary)]" />}
                    <span
                      className={`relative flex items-center justify-center w-8 h-8 border-[3px] border-[var(--border-strong)] ${fill(status)} ${
                        status === 'learned' ? 'text-[#101010]' : 'text-[var(--bg-canvas)]'
                      }`}
                    >
                      {status === 'learned' && <Check className="w-4 h-4" strokeWidth={3} />}
                      {status === 'already_known' && <CheckCheck className="w-4 h-4" strokeWidth={3} />}
                    </span>
                  </div>
                  <div className={`min-w-0 pb-10 ${isNext ? 'lg:grid lg:grid-cols-2 lg:gap-x-12 lg:items-start pb-14' : ''}`}>
                    <div>
                      <h2 className={`font-display font-bold leading-tight ${isNext ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                        {isNext ? (
                          concept.title
                        ) : (
                          <Link to={lessonHref(slug)} className="inline-block py-0.5 hover:underline underline-offset-4 decoration-[3px]">
                            {concept.title}
                          </Link>
                        )}
                      </h2>
                      <p className="mt-2 mb-0 text-base leading-relaxed text-[var(--ink-secondary)] max-w-[54ch]">{why}</p>
                      {status && (
                        <p className="mt-1 mb-0 text-sm text-[var(--text-secondary)]">{status === 'learned' ? 'Learned here' : 'You already knew it'}</p>
                      )}
                      {isNext && (
                        <Link
                          to={lessonHref(slug)}
                          data-testid="path-next"
                          className="mt-6 inline-flex items-center gap-2 px-6 min-h-[52px] bg-[#F5E642] text-[#101010] border-2 border-[#101010] text-base font-semibold hover:bg-[#101010] hover:text-[#F7F7F2] transition-colors"
                        >
                          {progress.done === 0 ? 'Start here' : 'Go on from here'}
                          <ArrowRight className="w-5 h-5" />
                          <span className="sr-only">: {concept.title}</span>
                        </Link>
                      )}
                    </div>
                    {isNext && (
                      <div className="mt-6 lg:mt-0 border border-[var(--border-strong)]">
                        <SpecimenPlate concept={concept} className="h-[240px] sm:h-[320px]" still={reducedMotion} />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </>
  );
}
