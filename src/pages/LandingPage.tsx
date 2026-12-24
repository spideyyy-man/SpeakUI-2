import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { DomainDTO, ExploreResponseDTO } from '@shared/types';
import { apiFetch, guestStore } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSpeakMotionSafe } from '@/lib/motion';
import { SpeakUISymbol, SpeakUIWordmark } from '@/components/brand/SpeakUIMark';
import type { SceneConcept, SceneDomain } from '@/components/landing/LandingScene';
import { KineticText } from '@/components/motion/KineticText';

const LandingScene = lazy(() => import('@/components/landing/LandingScene'));

// The concepts the 3D objects stand for, in the order the camera meets them.
const NAMED_SLUGS = [
  'toggle-checkbox-radio',
  'easing-curves',
  'modal-dialog',
  'layering-elevation-depth',
  'dropdown-menu',
  'css-grid-systems',
  'spring-physics',
  'tabs-segmented-control',
  'opacity-transparency',
  'typography-scale-hierarchy',
  'interactive-button',
];

interface Catalog {
  concepts: Record<string, SceneConcept>;
  domains: Array<SceneDomain & { description: string }>;
  total: number;
  todaySlug: string | null;
  todayDomainSlug: string | null;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

export function LandingPage() {
  const { user, isGuest, accountsAvailable } = useAuth();
  const reducedMotion = useSpeakMotionSafe(user?.preferences.reducedMotion);
  const [webgl] = useState(hasWebGL);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const sections = useRef<Array<HTMLElement | null>>([]);
  const counterRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [saveData] = useState(() => Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData));
  const showScene = webgl && !sceneFailed && !saveData;
  const immersive = showScene && !reducedMotion;

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch<ExploreResponseDTO>('/api/explore?pageSize=60'),
      apiFetch<{ domains: DomainDTO[] }>('/api/domains'),
    ])
      .then(([explore, { domains }]) => {
        if (!alive) return;
        const concepts: Record<string, SceneConcept> = {};
        for (const item of explore.items) concepts[item.slug] = { title: item.title, domainName: item.domain.name };
        const first = explore.items[0];
        setCatalog({
          concepts,
          domains: [...domains]
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((d) => ({ slug: d.slug, name: d.name, count: d.conceptCount ?? 0, description: d.description })),
          total: explore.pagination.totalFiltered,
          todaySlug: first?.slug ?? null,
          todayDomainSlug: first?.domain.slug ?? null,
        });
      })
      // Without the catalogue the scene still plays; it just shows no names or counts.
      .catch((err: unknown) => console.warn('Landing catalogue unavailable', err));
    return () => {
      alive = false;
    };
  }, []);

  const named = NAMED_SLUGS.map((slug) => catalog?.concepts[slug]?.title).filter((t): t is string => Boolean(t));
  const total = catalog?.total; // unknown until the library answers, and then not guessed
  // Read from the browser itself, so someone who has started is recognised before the server answers.
  const [guestWords] = useState(() => guestStore().wordCount());
  const words = user && !isGuest ? 0 : guestWords;
  const begin = words > 0 || (user && !isGuest) ? 'Continue' : 'Start discovering';
  const sectionRef = (i: number) => (el: HTMLElement | null) => void (sections.current[i] = el);
  // In the immersive version each section is a stretch of scroll the scene plays over.
  const tall = (vh: number) => (immersive ? { minHeight: `${vh}vh` } : undefined);
  const pinned = immersive ? 'sticky top-[84px] lg:top-[22vh] mt-[38vh]' : '';

  return (
    <div ref={rootRef} data-theme="light" data-ground="light" className="landing relative bg-[#F7F7F2]">
      {showScene && (
        <div
          aria-hidden="true"
          className={`pointer-events-none z-0 ${immersive ? 'fixed inset-0' : 'absolute inset-x-0 top-0 h-[100svh]'}`}
          style={{ opacity: sceneReady ? 1 : 0, transition: 'opacity 700ms cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          <Suspense fallback={null}>
            <LandingScene
              sections={sections}
              concepts={catalog?.concepts ?? {}}
              domains={catalog?.domains ?? []}
              todaySlug={catalog?.todaySlug ?? null}
              todayDomainSlug={catalog?.todayDomainSlug ?? null}
              animate={immersive}
              namedCounter={counterRef}
              themeTarget={rootRef}
              onReady={() => setSceneReady(true)}
              onFail={() => setSceneFailed(true)}
            />
          </Suspense>
        </div>
      )}

      {/* 1. You see it */}
      <section
        ref={sectionRef(0)}
        className="relative z-10 flex items-start lg:items-center min-h-[calc(100svh-60px)] px-5 sm:px-8 lg:px-14"
      >
        <div className="w-full max-w-[1440px] mx-auto pt-8 sm:pt-14 lg:pt-0 pb-24">
          <div data-stage-clear className="max-w-[40rem]">
            <h1
              style={{ fontSize: 'clamp(2.9rem, 6.4vw, 6rem)' }}
              className="font-display font-bold leading-[0.92] tracking-[-0.04em]"
            >
              <KineticText className="block" text="You see it." delay={0.1} />
              <KineticText className="block" text="Now learn what it’s called." delay={0.35} />
            </h1>
            <p className="mt-6 text-lg sm:text-xl leading-relaxed text-[var(--landing-fg2)] max-w-[34rem]">
              SpeakUI teaches you the names behind interfaces, motion and visual effects, one small discovery a day, so
              you can say exactly what you want to build.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-semibold bg-[#101010] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[#101010] transition-colors min-h-[52px]"
              >
                {begin}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/explore" className="text-base font-semibold underline underline-offset-[6px] decoration-2 hover:decoration-[#F5E642]">
                Walk the exhibition
              </Link>
            </div>
            <p className="mt-3 text-sm text-[var(--landing-fg2)]">
              {words > 0
                ? `You have ${words} ${words === 1 ? 'word' : 'words'} so far, kept in this browser.`
                : 'No account needed to start learning.'}
            </p>
          </div>
          {/* Portrait screens (the scene's narrow layout) put the cue under the copy, above the stage. */}
          {immersive && (
            <p
              data-stage-clear
              className="absolute bottom-6 left-5 sm:left-8 lg:left-14 [@media(max-aspect-ratio:17/20)]:static [@media(max-aspect-ratio:17/20)]:mt-8 flex items-center gap-2 text-sm text-[var(--landing-fg2)]"
            >
              <ArrowDown className="w-4 h-4 motion-safe:animate-[cueDrift_1.8s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
              Scroll, and each part gets its name
            </p>
          )}
        </div>
      </section>

      {/* 2. Now learn what it's called: the camera rides past the parts as they are named */}
      <section ref={sectionRef(1)} aria-labelledby="naming-title" className="relative z-10 px-5 sm:px-8 lg:px-14" style={tall(270)}>
        <div className={immersive ? 'sticky top-[84px] lg:top-[calc(100svh-10.5rem)] max-w-[1440px] mx-auto' : 'max-w-[1440px] mx-auto py-20'}>
          <h2 id="naming-title" className={immersive ? 'sr-only' : 'font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] max-w-[22ch]'}>
            Every interface is built from parts that have names.
          </h2>
          {immersive && (
            <p className="font-display font-bold text-2xl sm:text-3xl lg:text-[2.4rem] lg:leading-none tracking-[-0.04em] tabular-nums">
              <span ref={counterRef}>0 of {NAMED_SLUGS.length} named</span>
            </p>
          )}
          <p className="mt-1.5 text-sm sm:text-base text-[var(--landing-fg2)] max-w-[30rem]">
            Once you know the word, you can ask for the thing, from a designer, a developer or an AI.
          </p>
          {named.length > 0 && (
            <ul className={immersive ? 'sr-only' : 'mt-6 flex flex-wrap gap-2 list-none p-0'}>
              {named.map((title) => (
                <li key={title} className="px-2 py-1 bg-[#F5E642] border border-[#101010] font-display font-semibold text-sm">
                  {title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 3. Four families */}
      <section ref={sectionRef(2)} aria-labelledby="families-title" className="relative z-10 px-5 sm:px-8 lg:px-14" style={tall(150)}>
        <div className={`${pinned} max-w-[1440px] mx-auto ${immersive ? '' : 'py-20 border-t-2 border-[#101010]'}`}>
          <div className="max-w-[26rem] lg:max-w-[29rem]">
            <h2 id="families-title" className="font-display font-bold text-3xl sm:text-[2.6rem] lg:text-[3.1rem] leading-[1.02] tracking-[-0.035em]">
              <KineticText inView text={total ? `${total} words in four families.` : 'Every word in four families.'} />
            </h2>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-[var(--landing-fg2)]">
              Parts you click, motion that responds, effects you see, and the layout that holds it all together.
            </p>
          </div>
          {catalog && catalog.domains.length > 0 && (
            <dl className={immersive ? 'sr-only' : 'mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6'}>
              {catalog.domains.map((d) => (
                <div key={d.slug} className="border-t border-[#101010] pt-3">
                  <dt className="font-display font-semibold text-lg">
                    {d.name} <span className="font-sans font-normal text-sm text-[var(--landing-fg2)] tabular-nums">· {d.count}</span>
                  </dt>
                  <dd className="m-0 mt-1.5 text-sm text-[var(--landing-fg2)] leading-relaxed">{d.description}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* 4. One a day */}
      <section
        ref={sectionRef(3)}
        aria-labelledby="day-title"
        className={`relative z-10 px-5 sm:px-8 lg:px-14 ${immersive ? '' : 'bg-[#F5E642]'}`}
        style={tall(150)}
      >
        <div className={`${pinned} max-w-[1440px] mx-auto ${immersive ? '' : 'py-20'}`}>
          <div className="max-w-[26rem] lg:max-w-[29rem]">
            <h2 id="day-title" className="font-display font-bold text-3xl sm:text-[2.6rem] lg:text-[3.1rem] leading-[1.02] tracking-[-0.035em]">
              <KineticText inView text="One new word a day." />
            </h2>
            <p className="mt-4 text-base sm:text-lg leading-relaxed">
              Each day brings one concept with a live example. Say you learned it, or that you already knew it. Miss a day
              and nothing breaks: there are no streaks.
            </p>
          </div>
          {!immersive && (
            <div role="img" aria-label="A meter of every word with one highlighted" className="mt-10 flex items-end gap-px h-14 max-w-[40rem]">
              {Array.from({ length: total ?? 60 }, (_, i) => (
                <span key={i} className={i === 0 ? 'w-3 shrink-0 h-full bg-[#F7F7F2] border border-[#101010]' : 'flex-1 h-3/5 bg-[#101010]'} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Start speaking */}
      <section
        ref={sectionRef(4)}
        aria-labelledby="finale-title"
        data-ground={immersive ? undefined : 'ink'}
        className={`relative z-10 px-5 sm:px-8 lg:px-14 ${immersive ? '' : 'bg-[#101010]'}`}
        style={tall(135)}
      >
        <div className={`${pinned} ${immersive ? 'max-lg:mt-[62vh]' : ''} max-w-[1440px] mx-auto ${immersive ? '' : 'py-20 flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-12'}`}>
          <div data-stage-clear className="max-w-[30rem] lg:max-w-[34rem]">
            <h2 id="finale-title" className="font-display font-bold text-3xl sm:text-[2.6rem] lg:text-[3.1rem] leading-[1.02] tracking-[-0.035em]">
              <KineticText inView text="You already have ideas. Learn the words to say them." />
            </h2>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-semibold bg-[#F5E642] text-[#101010] hover:bg-[#F7F7F2] border-2 border-[#F5E642] transition-colors min-h-[52px]"
              >
                {begin}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/explore" className="text-base font-semibold underline underline-offset-[6px] decoration-2 hover:decoration-[#F5E642]">
                Walk the exhibition
              </Link>
            </div>
          </div>
          {!immersive && <SpeakUISymbol size={140} />}
        </div>
      </section>

      <footer className="relative z-10 bg-[#101010] text-[#A5A59D] border-t border-[#333333] px-5 sm:px-8 lg:px-14 py-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-sm">
          <div data-theme="dark" className="flex items-center gap-3 text-[#F7F7F2]">
            <SpeakUIWordmark size="sm" />
            <span className="text-[#A5A59D]">Learn to speak the language of UI.</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/explore" className="hover:text-[#F7F7F2]">Explore</Link>
            <Link to="/concept/dropdown-menu" className="hover:text-[#F7F7F2]">Example lab</Link>
            <Link to="/about" className="hover:text-[#F7F7F2]">About and privacy</Link>
            {isGuest && accountsAvailable && <Link to="/login" className="hover:text-[#F7F7F2]">Sign in</Link>}
            {isGuest && accountsAvailable && <Link to="/register" className="hover:text-[#F7F7F2]">Create account</Link>}
          </nav>
        </div>
      </footer>
    </div>
  );
}
