import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

const CHAPTERS = [
  { title: 'Dawn at the harbour', text: 'The first boats leave before the light. Nets are checked twice, ropes coiled once.', shape: 'radial-gradient(circle at 30% 70%, #F5E642 0 22%, #333333 23%)', tall: false },
  { title: 'The market wakes', text: 'By seven the stalls are up and the ice is already melting into the cobbles.', shape: 'repeating-linear-gradient(90deg, #333333 0 18px, #101010 18px 36px)', tall: false },
  { title: 'The long climb', text: 'Two hundred steps to the lighthouse, and a bench at every bend for a reason.', shape: 'linear-gradient(#333333 0 40%, #F5E642 40% 44%, #101010 44%)', tall: true },
  { title: 'Noon', text: 'Nobody works at noon. The square fills with the smell of grilled sardines.', shape: 'radial-gradient(circle at 70% 30%, #F5E642 0 16%, #101010 17%)', tall: false },
  { title: 'The boats return', text: 'Lights on the water, one by one, and the whole town walks down to count them.', shape: 'repeating-linear-gradient(0deg, #333333 0 6px, #101010 6px 20px)', tall: false },
];

type When = 'pixel' | 'third' | 'full';
const WHENS: Array<{ id: When; label: string; threshold: number }> = [
  { id: 'pixel', label: 'The first pixel shows', threshold: 0.01 },
  { id: 'third', label: 'A third is in view', threshold: 0.33 },
  { id: 'full', label: 'All of it is in view', threshold: 1 },
];
const WHEN_HINT: Partial<Record<When, string>> = {
  pixel: 'Each picture plays its entrance while it’s still mostly below the edge, so you only catch the end of it.',
  full: 'The tall picture never fits on this screen in full, so it never appears at all.',
};

function Story({ threshold, resetKey, onEnd, named }: { threshold: number; resetKey: number; onEnd?: (count: number) => void; named: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    setSeen(new Set());
    if (rootRef.current) rootRef.current.scrollTop = 0;
  }, [resetKey]);

  // Each picture appears once, when enough of it has scrolled into the box.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting || e.intersectionRatio < threshold * 0.98) return;
          const i = Number((e.target as HTMLElement).dataset.i);
          setSeen((s) => (s.has(i) ? s : new Set(s).add(i)));
        }),
      { root, threshold }
    );
    root.querySelectorAll('[data-i]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [threshold, resetKey]);

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      aria-label="Harbour story"
      onScroll={(e) => {
        const el = e.currentTarget;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) onEnd?.(seen.size);
      }}
      className="relative w-full h-[340px] overflow-y-auto overscroll-contain bg-[#F7F7F2] text-[#101010] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]/60 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
    >
      <div className="px-5 pt-6 pb-10 space-y-8">
        <p className="m-0 font-display text-2xl font-bold leading-tight">A day in Vila Nova</p>
        {CHAPTERS.map((c, i) => (
          <section key={c.title} className="space-y-2">
            <motion.div
              data-i={i}
              aria-hidden="true"
              initial={false}
              animate={seen.has(i) || named ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
              className={`relative w-full ${c.tall ? 'h-[380px]' : 'h-[150px]'}`}
              style={{ background: c.shape }}
            >
              {named && i === 0 && <Tag className="absolute left-2 top-2">Appears at a third in view</Tag>}
            </motion.div>
            <p className="m-0 font-semibold">{c.title}</p>
            <p className="m-0 text-[14px] text-[#333333]">{c.text}</p>
          </section>
        ))}
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em]">The end</p>
      </div>
    </div>
  );
}

/** The story as a spiral-bound guidebook. */
function Guidebook({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full">
      <div aria-hidden="true" className="absolute -top-2.5 inset-x-5 z-10 flex justify-between">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="w-2 h-5 rounded-full bg-[#A5A59D] ring-2 ring-[#101010]" />
        ))}
      </div>
      {children}
    </div>
  );
}

/** The route as the harbour's information board, on two posts. */
function Board({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[380px] mx-auto sm:mx-0">
      <p aria-hidden="true" className="m-0 px-3 py-1.5 bg-[#333333] font-mono text-[10px] uppercase tracking-[0.16em] text-[#E8E8E2]">
        Harbour → Lighthouse · 1.2 km
      </p>
      <div className="border-4 border-t-0 border-[#333333]">{children}</div>
      <div aria-hidden="true" className="flex justify-around">
        <span className="w-3 h-8 bg-[#333333]" />
        <span className="w-3 h-8 bg-[#333333]" />
      </div>
    </div>
  );
}

// Two mirror-image halves, so the middle stop sits exactly halfway along the line.
const ROUTE = 'M30 250 C 90 250, 90 150, 150 150 S 210 50, 270 50';
const STOPS = [
  { at: 0, x: 30, y: 250, name: 'Harbour', lx: 18, ly: 280, anchor: 'start' },
  { at: 0.5, x: 150, y: 150, name: 'Market', lx: 168, ly: 168, anchor: 'start' },
  { at: 1, x: 270, y: 50, name: 'Lighthouse', lx: 282, ly: 26, anchor: 'end' },
] as const;

function Route({ onProgress, jump, named }: { onProgress: (p: number) => void; jump: number | null; named: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(named ? 1 : 0);
  useEffect(() => {
    const el = ref.current;
    if (el && jump !== null) el.scrollTop = jump * (el.scrollHeight - el.clientHeight);
  }, [jump]);
  return (
    <div
      ref={ref}
      tabIndex={0}
      aria-label="Route to the lighthouse"
      onScroll={(e) => {
        const el = e.currentTarget;
        const max = el.scrollHeight - el.clientHeight;
        const v = max ? Math.min(1, el.scrollTop / max) : 0;
        setP(v);
        onProgress(v);
      }}
      className="relative w-full h-[320px] overflow-y-auto overscroll-contain bg-[#F7F7F2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]/60 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
    >
      <div className="relative h-[1000px]">
        <div className="sticky top-0 h-[320px] flex items-center justify-center">
          <svg viewBox="0 0 300 300" className="w-[260px] h-[260px]" role="img" aria-label={`Route drawn ${Math.round(p * 100)}% of the way`}>
            <path d={ROUTE} fill="none" stroke="#E8E8E2" strokeWidth="6" strokeLinecap="round" />
            <path d={ROUTE} fill="none" stroke="#101010" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
            {STOPS.map((s) => (
              <g key={s.name}>
                <circle cx={s.x} cy={s.y} r="9" fill={p >= s.at - 0.001 ? '#F5E642' : '#F7F7F2'} stroke="#101010" strokeWidth="3" />
                <text x={s.lx} y={s.ly} textAnchor={s.anchor} className="fill-[#101010] text-[13px] font-semibold">
                  {s.name}
                </text>
              </g>
            ))}
          </svg>
          <span className="absolute right-3 top-3 font-mono text-xs text-[#333333] tabular-nums">{Math.round(p * 100)}%</span>
          {named && <Tag className="absolute left-3 top-3">Drawn by scroll position</Tag>}
        </div>
      </div>
    </div>
  );
}

/** Vila Nova's harbour at dawn: sky, sea, the low sun, and the lighthouse the route climbs to, its beam turning. */
function Harbour({ still, children }: { still: boolean; children: ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[700px] overflow-hidden border-2 border-[#333333] px-4 sm:px-10 pt-12 pb-10"
      style={{ background: 'linear-gradient(180deg, #333333 0%, #1C1C1A 44%, #141413 44%, #141413 100%)' }}
    >
      <div aria-hidden="true">
        <span className="absolute inset-x-0 top-[44%] bottom-0 bg-[repeating-linear-gradient(180deg,transparent_0_14px,rgba(165,165,157,0.14)_14px_16px)]" />
        <span className="absolute left-[12%] top-[44%] w-20 h-10 -translate-y-full rounded-t-full bg-[#F5E642]/80" />
        <div className="hidden sm:block absolute right-[9%] top-[44%] -translate-y-full">
          <span
            className={`absolute left-1/2 top-[10px] w-[640px] h-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_230deg,transparent_0deg,rgba(245,230,66,0.2)_10deg,transparent_22deg)] ${
              still ? '' : 'animate-[spin_10s_linear_infinite]'
            }`}
          />
          <svg viewBox="0 0 40 120" className="relative w-10 h-[120px]">
            <rect x="12" y="4" width="16" height="14" fill="#F5E642" />
            <path d="M8 18 H32 L28 120 H12Z" fill="#E8E8E2" />
            <path d="M10 46 H30 L29.4 60 H10.6Z M11.2 80 H28.8 L28.2 94 H11.8Z" fill="#101010" />
            <path d="M6 4 H34 L20 -6Z" fill="#101010" />
          </svg>
        </div>
      </div>
      <div className="relative flex justify-center sm:justify-start">{children}</div>
    </div>
  );
}

function ScrollStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [when, setWhen] = useState<When>('pixel');
  const [resetKey, setResetKey] = useState(0);
  const [jump, setJump] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const best = useRef(0);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    setResetKey((k) => k + 1);
  }, [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'reveal') done('shown');
    else if (beat === 'scrub') {
      setJump(0.6);
      done('shown');
    } else if (beat === 'when') {
      setWhen('third');
      setResetKey((k) => k + 1);
      done('shown');
    }
  }, [showMe, beat, done]);

  if (beat === 'scrub') {
    return (
      <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
        <Harbour still={reducedMotion}>
          <Board>
            <Route
              jump={jump}
              named={false}
              onProgress={(p) => {
                best.current = Math.max(best.current, p);
                if (best.current >= 0.5 && p <= best.current - 0.1) done('scrubbed');
                else if (best.current >= 0.5) setHint('Now scroll back up a little.');
              }}
            />
          </Board>
        </Harbour>
        <Hint>{hint}</Hint>
      </div>
    );
  }

  const threshold = WHENS.find((w) => w.id === (beat === 'when' ? when : 'third'))!.threshold;
  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Harbour still={reducedMotion}>
        <div className="w-full sm:w-[62%] max-w-[420px] flex flex-col gap-10">
          <Guidebook>
            <Story threshold={threshold} resetKey={resetKey} named={named} onEnd={beat === 'reveal' ? (n) => done('read', n ? `${n} pictures arrived as you reached them.` : undefined) : undefined} />
          </Guidebook>
          {named && (
            <Board>
              <Route jump={null} named onProgress={() => {}} />
            </Board>
          )}
        </div>
      </Harbour>
      {beat === 'when' && (
        <>
          <Toggles
            label="Reveal each picture when"
            options={WHENS}
            value={when}
            onPick={(id) => {
              setWhen(id);
              setResetKey((k) => k + 1);
              if (id === 'third') {
                setHint('');
                done('third');
              } else setHint(WHEN_HINT[id] ?? '');
            }}
          />
          <Hint>{hint}</Hint>
        </>
      )}
    </div>
  );
}

export const scrollRevealLesson: Lesson = {
  slug: 'scroll-triggered-reveal',
  Stage: ScrollStage,
  beats: [
    {
      id: 'reveal',
      step: 'Read',
      kind: 'task',
      say: 'Read this story to the end.',
      detail: 'Scroll inside the story. Watch what the pictures do.',
      replies: {
        read: 'Each picture waited below the fold and arrived as you reached it, once, so the story unfolds at your pace.',
        shown: 'Each picture waits below the fold and arrives once as you reach it, so the story unfolds at your pace.',
      },
    },
    {
      id: 'scrub',
      step: 'Scrub',
      kind: 'task',
      say: 'Walk the route to the market.',
      detail: 'Scroll until the line reaches the Market stop, then scroll back up a little.',
      replies: {
        scrubbed:
          'It drew as you scrolled and undrew when you went back. This one isn’t set off once: it follows the scroll position exactly, like a video you scrub.',
        shown: 'It follows the scroll position exactly, drawing forward and back like a video you scrub, instead of being set off once.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'When should a picture make its entrance?',
      detail: 'Try each moment, scroll through the story again, and keep the one that lets you see the whole entrance.',
      replies: {
        third: 'At about a third in view, the picture is on screen long enough to watch it arrive, and even a tall one gets there.',
        shown: 'About a third in view: on screen long enough to watch it arrive, and even a tall picture gets there.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called scroll-triggered motion.',
    plain:
      'Motion tied to scrolling. A trigger plays an entrance once, when enough of something comes into view. A scrubbed animation follows the scroll position exactly, forward and back.',
    alsoCalled: ['Scroll reveal', 'Reveal on scroll', 'Scroll-driven animation', 'Scrollytelling', 'Scrubbing'],
    seenIn: 'Long-form news stories, Apple product pages, annual reports and reading-progress bars.',
  },
  prompt:
    'Reveal content with an IntersectionObserver (threshold about 0.3, rootMargin "0px 0px -10% 0px") that adds a class once and then unobserves, animating opacity and a 16–28px translate over 400–600ms. For progress lines and diagrams, scrub with scroll position instead: CSS animation-timeline: scroll() / view() where supported, or a scroll listener mapping progress to stroke-dashoffset. Never hide content that is required to understand the page if JavaScript fails, and under prefers-reduced-motion show everything immediately with no transform.',
};
