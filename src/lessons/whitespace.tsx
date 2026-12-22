import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { GripHorizontal } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag } from './kit';

type Part = 'title' | 'details' | 'make' | 'price';
const PARTS: Array<{ id: Part; label: string }> = [
  { id: 'title', label: 'the title' },
  { id: 'details', label: 'the details' },
  { id: 'make', label: 'what you’ll make' },
  { id: 'price', label: 'the price' },
];
/** Space inside a group: lines of one group sit this close. */
const INSIDE = 8;
/** Gap between groups while the boxes are still doing the separating. */
const START_GAP = 12;
const GOOD = { min: 32, max: 72 };
const MAX_GAP = 96;
const STEP = 4;

const clampGap = (g: number) => Math.max(0, Math.min(MAX_GAP, Math.round(g / STEP) * STEP));
const gapHint = (g: number) =>
  g < GOOD.min
    ? 'Still running together.'
    : g > GOOD.max
      ? 'Too far: the groups drift apart and stop feeling like one page.'
      : 'Each group reads as one piece.';

/** The content of each group; the boxes around them are drawn by the page. */
function PartBody({ id }: { id: Part }) {
  const line = { display: 'flex', flexDirection: 'column' as const, gap: INSIDE };
  if (id === 'title')
    return (
      <div style={line}>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Workshop</span>
        <span className="font-display text-2xl font-bold leading-[1.05] tracking-[-0.02em]">Throw your first bowl</span>
      </div>
    );
  if (id === 'details')
    return (
      <div style={line} className="text-[15px] leading-snug">
        <span>Saturday, 10:00 to 13:00</span>
        <span>Studio 4, Canal Street</span>
        <span className="font-semibold">8 places left</span>
      </div>
    );
  if (id === 'make')
    return (
      <div style={line} className="text-[15px] leading-snug">
        <span className="font-semibold">You’ll go home with</span>
        <span>Two bowls, glazed and fired</span>
        <span>A mug, if there’s time</span>
      </div>
    );
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-display text-2xl font-bold">£45</span>
      <span className="inline-flex items-center px-4 min-h-[44px] bg-[#101010] text-[#F7F7F2] text-sm font-semibold">Book a place</span>
    </div>
  );
}

/** A drag handle in the gap between two groups: drag it, or focus it and use the arrow keys. All handles share one gap. */
function GapHandle({ gap, onGap }: { gap: number; onGap: (g: number) => void }) {
  const drag = useRef<{ y: number; gap: number } | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, gap };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) onGap(clampGap(drag.current.gap + (e.clientY - drag.current.y)));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const to =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? gap + STEP
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? gap - STEP
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? MAX_GAP
              : null;
    if (to === null) return;
    e.preventDefault();
    onGap(clampGap(to));
  };
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label="Space between groups"
      aria-valuenow={gap}
      aria-valuemin={0}
      aria-valuemax={MAX_GAP}
      aria-valuetext={`${gap} pixels`}
      tabIndex={0}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={key}
      // On the card's right edge, so it never covers the text it separates
      className="absolute -right-5 sm:-right-6 top-1/2 translate-x-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-7 h-11 bg-[#F5E642] border-2 border-[#101010] cursor-ns-resize touch-none outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]/50"
    >
      <GripHorizontal aria-hidden="true" className="w-4 h-4 text-[#101010] rotate-90" />
    </div>
  );
}

function WhitespaceStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [boxed, setBoxed] = useState<Part[]>(PARTS.map((p) => p.id));
  const [gap, setGap] = useState(START_GAP);
  const [hint, setHint] = useState('');
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const opening = beat === 'notice';
  const gapsOn = beat === 'gaps';

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'boxes') setBoxed([]);
    else if (beat === 'gaps') setGap(40);
    else return;
    done('shown');
  }, [showMe, beat, done]);

  const unbox = (id: Part) => {
    const next = boxed.filter((b) => b !== id);
    setBoxed(next);
    if (next.length === 0) {
      setHint('');
      done('clear');
    } else setHint(`${next.length} outline${next.length === 1 ? '' : 's'} left.`);
  };

  const changeGap = (g: number) => {
    setGap(g);
    setHint(gapHint(g));
    if (g >= GOOD.min && g <= GOOD.max) done('apart', `Inside a group: ${INSIDE} px. Between groups: ${g} px.`);
  };

  // Before the gaps step the page keeps its cramped spacing; afterwards it keeps the learner's (or a good one).
  const shownGap = opening || beat === 'boxes' ? START_GAP : named && (gap < GOOD.min || gap > GOOD.max) ? 40 : gap;
  const ease = reducedMotion ? 'none' : 'border-color 260ms ease-out, padding 260ms ease-out, background-color 260ms ease-out';

  const parts: ReactNode[] = [];
  PARTS.forEach((p, i) => {
    if (i > 0)
      parts.push(
        <div
          key={`gap-${p.id}`}
          // While adjusting, the space itself is tinted so it can be seen as a thing
          className={`relative ${gapsOn ? 'bg-[#F5E642]/35' : ''}`}
          style={{ height: shownGap, transition: reducedMotion || gapsOn ? 'none' : 'height 260ms ease-out' }}
        >
          {gapsOn && <GapHandle gap={gap} onGap={changeGap} />}
          {named && i === 2 && <Tag className="absolute right-0 top-1/2 -translate-y-1/2 font-mono">{shownGap} px</Tag>}
        </div>
      );
    const box = boxed.includes(p.id) && !named && beat !== 'gaps';
    parts.push(
      <div
        key={p.id}
        className="relative"
        style={{
          border: `2px solid ${box ? '#333333' : 'rgba(51,51,51,0)'}`,
          padding: box ? 10 : 0,
          backgroundColor: box ? '#E8E8E2' : 'rgba(232,232,226,0)',
          transition: ease,
        }}
      >
        <PartBody id={p.id} />
        {named && p.id === 'details' && <Tag className="absolute right-0 top-0 font-mono">{INSIDE} px inside</Tag>}
        {beat === 'boxes' && box && (
          <button
            type="button"
            aria-label={`Remove the outline around ${p.label}`}
            onClick={() => unbox(p.id)}
            className="absolute inset-0 w-full h-full cursor-pointer hover:bg-[#F5E642]/25 outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
          />
        )}
      </div>
    );
  });

  // The flyer is pinned on the pottery studio's noticeboard, among the other notices, over a shelf of finished bowls.
  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-4">
      <div
        className="relative w-full px-8 sm:px-20 pt-9 pb-12 sm:pb-14 bg-[#1C1C1A] border-2 border-[#333333] sm:overflow-hidden"
        style={{ backgroundImage: 'radial-gradient(rgba(247,247,242,0.07) 1px, transparent 1.6px)', backgroundSize: '9px 9px' }}
      >
        <div aria-hidden="true" className="hidden sm:block absolute -left-5 top-10 w-32 p-3 bg-[#E8E8E2] text-[#101010] -rotate-6">
          <p className="m-0 font-display text-sm font-bold leading-tight">Life drawing</p>
          <p className="m-0 mt-1 text-[10px]">Thursdays, 7pm</p>
          <div className="mt-3 h-16 bg-[#A5A59D]" />
        </div>
        <div aria-hidden="true" className="hidden sm:block absolute -right-4 top-28 w-28 p-3 bg-[#F5E642] text-[#101010] rotate-[5deg]">
          <p className="m-0 font-display text-sm font-bold leading-tight">Open studio</p>
          <p className="m-0 mt-1 text-[10px]">Friday from 6</p>
          <p className="m-0 mt-6 font-mono text-[9px]">Kiln · glaze · tea</p>
        </div>
        <div aria-hidden="true" className="hidden sm:block absolute left-12 -bottom-3 w-24 h-14 bg-[#A5A59D] rotate-3" />
        <div className="relative mx-auto w-full max-w-[380px]">
          <span aria-hidden="true" className="absolute -top-3 left-5 z-10 w-16 h-6 bg-[#F5E642]/70 -rotate-6" />
          <span aria-hidden="true" className="absolute -top-3 right-5 z-10 w-16 h-6 bg-[#F5E642]/70 rotate-[5deg]" />
          <article className="w-full bg-[#F7F7F2] text-[#101010] p-5 sm:p-6 shadow-[0_24px_40px_-24px_rgba(0,0,0,0.95)]">{parts}</article>
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 680 44" className="w-full -mt-4">
        <rect x="0" y="34" width="680" height="10" fill="#333333" />
        {[90, 300, 520].map((x, i) => (
          <path key={x} d={`M${x} 6 h${i === 1 ? 76 : 60} q-6 28 -${i === 1 ? 38 : 30} 28 q-${i === 1 ? 32 : 24} 0 -${i === 1 ? 38 : 30} -28Z`} fill={i === 1 ? '#F5E642' : '#E8E8E2'} />
        ))}
      </svg>
      {(beat === 'boxes' || gapsOn) && (
        <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642]">
          {hint}
        </p>
      )}
    </div>
  );
}

export const whitespaceLesson: Lesson = {
  slug: 'whitespace-negative-space',
  Stage: WhitespaceStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'choice',
      say: 'This page has only four parts. Why does it feel busy?',
      detail: 'A title, three details, two things you’ll make and a price. That’s all.',
      options: [
        {
          label: 'Too much text',
          reply:
            'There are only nine short lines. Count the outlines instead: every part sits in its own box, and the eye reads each edge as one more thing to look at.',
        },
        {
          label: 'Too many lines and boxes',
          reply: 'Yes. Every part sits in its own box, and the eye reads each edge as one more thing to look at. Next, you’ll take them away.',
        },
        {
          label: 'Everything is squashed together',
          reply:
            'Yes, and the boxes make it worse: every part sits in its own outline, and each edge is one more thing to look at. Start by taking them away.',
        },
      ],
    },
    {
      id: 'boxes',
      step: 'Unbox',
      kind: 'task',
      say: 'Take the boxes away.',
      detail: 'Tap each box to remove its outline.',
      replies: {
        clear:
          'No lines left, and it’s already calmer. But look closely: the groups now run into each other. The outlines were doing the separating, and something has to take over.',
        shown:
          'No lines left, and it’s calmer. But the groups now run into each other: the outlines were doing the separating, and something has to take over.',
      },
    },
    {
      id: 'gaps',
      step: 'Space',
      kind: 'task',
      say: 'Let empty space do the separating.',
      detail: 'Drag a yellow handle down (or focus it and press the down arrow) until each group reads as one piece.',
      replies: {
        apart:
          'A small gap holds each group together and a much bigger one separates the groups. The page is organised without a single line, and it feels calm.',
        shown: 'A small gap holds each group together, a gap five times bigger separates them. Organised without a single line.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called whitespace.',
    plain:
      'The empty space you leave on purpose: small gaps inside a group hold it together, big gaps between groups separate them. It organises a page without a single line, and it makes the page feel calm.',
    alsoCalled: ['Negative space', 'Breathing room', 'Macro and micro spacing'],
    seenIn: 'Product pages that feel expensive, good restaurant menus, magazine spreads, and any page that feels calm with very little on it.',
  },
  prompt:
    'Use whitespace instead of borders and boxes to organise this page: remove divider lines and outlines around sections, keep the spacing inside each group tight (8–12px), make the spacing between groups at least three times larger (32–64px), and give the page generous outer padding (at least 24px on phones and 48px on desktop).',
};
