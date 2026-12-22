import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, stageToggle } from './kit';

const EDGE = 24;
const PARTS: Array<{ id: string; name: string; off: number; node: ReactNode }> = [
  { id: 'kicker', name: 'label', off: 24, node: <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Travel</span> },
  { id: 'title', name: 'title', off: 31, node: <span className="block font-display text-[22px] font-bold leading-tight">Ten nights on the sleeper train</span> },
  { id: 'byline', name: 'byline', off: 19, node: <span className="text-[12px] text-[#333333]">By Inês Moura · 6 min read</span> },
  {
    id: 'photo',
    name: 'photo',
    off: 24,
    node: <span className="block h-[92px]" style={{ background: 'linear-gradient(#333333 0 55%, #F5E642 55% 58%, #101010 58%)' }} />,
  },
  { id: 'text', name: 'paragraph', off: 28, node: <span className="block text-[13px] leading-relaxed text-[#333333]">Lisbon to Vienna by rail: what to pack, where to change and which carriage to book.</span> },
  { id: 'button', name: 'button', off: 16, node: <span className="inline-flex items-center min-h-[38px] px-4 bg-[#101010] text-[#F7F7F2] text-[13px] font-semibold">Read the story</span> },
];
const START = Object.fromEntries(PARTS.map((p) => [p.id, p.off]));
const SNAPPED = Object.fromEntries(PARTS.map((p) => [p.id, EDGE]));

function Story({ offs, guides, onSnap, named }: { offs: Record<string, number>; guides: boolean; onSnap?: (id: string) => void; named: boolean }) {
  const edges = [...new Set(Object.values(offs))].sort((a, b) => a - b);
  return (
    <div className="relative w-[320px] max-w-full bg-[#F7F7F2] text-[#101010] py-6 space-y-3 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      {guides &&
        edges.map((x) => (
          <motion.span
            key={x}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-px border-l border-dashed border-[#101010]/60 z-10 pointer-events-none"
            style={{ left: x }}
          >
            <span className="absolute -top-5 -translate-x-1/2 font-mono text-[10px] text-[#F5E642]">{x}</span>
          </motion.span>
        ))}
      {PARTS.map((p) => {
        const off = offs[p.id]!;
        const loose = off !== EDGE && !!onSnap;
        return (
          <motion.div key={p.id} initial={false} animate={{ marginLeft: off, marginRight: p.id === 'photo' ? EDGE : 16 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
            {loose ? (
              <button
                type="button"
                aria-label={`Move the ${p.name} onto the line`}
                onClick={() => onSnap!(p.id)}
                className="block w-full text-left outline-none hover:bg-[#F5E642]/30 focus-visible:ring-2 focus-visible:ring-[#101010]"
              >
                {p.node}
              </button>
            ) : (
              p.node
            )}
          </motion.div>
        );
      })}
      {named && <Tag className="absolute -top-3 left-3">One left edge</Tag>}
    </div>
  );
}

function PageAndList({ pad, named }: { pad: number; named: boolean }) {
  return (
    <div className="relative w-[320px] max-w-full bg-[#E8E8E2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <span aria-hidden="true" className="absolute top-0 bottom-0 border-l border-dashed border-[#101010]/60 z-10" style={{ left: EDGE }} />
      <div className="px-6 pt-5 pb-4">
        <p className="m-0 font-display text-[22px] font-bold">Bookings</p>
        <p className="m-0 text-[12px] text-[#333333]">3 trips this spring</p>
      </div>
      <ul aria-label="Trips" className="m-0 p-0 list-none bg-[#F7F7F2]">
        {['Lisbon → Madrid', 'Madrid → Paris', 'Paris → Vienna'].map((t, i) => (
          <motion.li key={t} initial={false} animate={{ paddingLeft: pad }} className="flex items-center justify-between pr-6 h-12 text-[14px] border-t border-[#101010]/10 first:border-t-0">
            {t}
            <span className="font-mono text-[11px] text-[#333333]">{['12 Apr', '14 Apr', '17 Apr'][i]}</span>
          </motion.li>
        ))}
      </ul>
      {named && <Tag className="absolute right-3 -bottom-3">Shared across both</Tag>}
    </div>
  );
}

/** A tiled station wall above platform 3: name board, clock, the yellow safety line and the track. */
function Station({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#1C1C1A]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,16,16,0.55)_1px,transparent_1px),linear-gradient(rgba(16,16,16,0.55)_1px,transparent_1px)] bg-[length:48px_24px]"
      />
      <div aria-hidden="true" className="relative flex items-center justify-between gap-3 px-4 sm:px-8 pt-5">
        <p className="m-0 px-3 py-1.5 bg-[#101010] border-y-2 border-[#F5E642] font-display text-sm font-bold text-[#F7F7F2]">Santa Apolónia</p>
        <p className="hidden sm:block m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">Platform 3 · Madrid 21:25</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="hidden md:block absolute right-8 top-16 w-16 h-16">
        <circle cx="32" cy="32" r="29" fill="#F7F7F2" stroke="#101010" strokeWidth="5" />
        <path d="M32 32 L32 14 M32 32 L44 38" stroke="#101010" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="32" r="2.5" fill="#F5E642" />
      </svg>
      <div className="relative flex flex-wrap justify-center items-start gap-10 px-3 sm:px-8 pt-10 pb-10">{children}</div>
      <div aria-hidden="true" className="relative">
        <div className="h-5 bg-[#A5A59D]" />
        <div className="h-3 bg-[#F5E642] bg-[radial-gradient(circle,rgba(16,16,16,0.35)_0_1.5px,transparent_2px)] bg-[length:7px_7px]" />
        <div className="h-3 bg-[#A5A59D]" />
        <div className="relative h-12 bg-[#101010] bg-[repeating-linear-gradient(90deg,#333333_0_10px,transparent_10px_34px)]">
          <span className="absolute inset-x-0 top-3 h-1 bg-[#C8C8C0]" />
          <span className="absolute inset-x-0 bottom-3 h-1 bg-[#C8C8C0]" />
        </div>
      </div>
    </div>
  );
}

function AlignStage({ beat, done, showMe }: StageProps) {
  const [guides, setGuides] = useState(false);
  const [offs, setOffs] = useState<Record<string, number>>(START);
  const [pad, setPad] = useState<'16' | '24' | '32'>('16');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    if (beat === 'snap') setGuides(true);
  }, [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'snap') setOffs(SNAPPED);
    else if (beat === 'across') setPad('24');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const snapOne = (id: string) => {
    const next = { ...offs, [id]: EDGE };
    setOffs(next);
    const left = Object.values(next).filter((v) => v !== EDGE).length;
    if (left === 0) pass('snap', 'snapped');
    else setHint(`${left} still off the line.`);
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-6">
      <Station>
        {(beat === 'feel' || beat === 'snap' || named) && (
          <Story offs={named ? SNAPPED : offs} guides={named || guides} onSnap={beat === 'snap' ? snapOne : undefined} named={named} />
        )}
        {(beat === 'across' || named) && <PageAndList pad={named ? EDGE : Number(pad)} named={named} />}
      </Station>
      {beat === 'feel' && (
        <button type="button" aria-pressed={guides} onClick={() => setGuides(!guides)} className={stageToggle(guides)}>
          Show the left edges
        </button>
      )}
      {beat === 'across' && (
        <Toggles
          label="Space before each trip"
          options={[
            { id: '16', label: '16 px' },
            { id: '24', label: '24 px' },
            { id: '32', label: '32 px' },
          ]}
          value={pad}
          onPick={(v) => {
            setPad(v);
            if (v === '24') pass('across', 'shared');
            else setHint(v === '16' ? 'The trips start further left than the heading above them.' : 'Now the trips start further in than the heading.');
          }}
        />
      )}
      {(beat === 'snap' || beat === 'across') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const alignmentLesson: Lesson = {
  slug: 'alignment-grid-edges',
  Stage: AlignStage,
  beats: [
    {
      id: 'feel',
      step: 'Look',
      kind: 'choice',
      say: 'This card feels a little loose. Why?',
      detail: 'The button under the card draws in the hidden lines.',
      options: [
        { label: 'The fonts don’t match', reply: 'The fonts are fine. Turn on the edges: every piece starts at a slightly different distance from the left.' },
        { label: 'Its pieces start at different places', reply: 'Yes. Six pieces, five different left edges. Each is only a few pixels off, but your eye notices the jagged line.' },
        { label: 'The colours clash', reply: 'The colours are fine. Turn on the edges: every piece starts at a slightly different distance from the left.' },
      ],
    },
    {
      id: 'snap',
      step: 'Line up',
      kind: 'task',
      say: 'Put everything on one line.',
      detail: 'Tap each piece that’s off the line to move it onto the edge at 24.',
      replies: {
        snapped: 'One edge, top to bottom. The card reads as one piece, and your eye runs straight down it.',
        shown: 'One edge, top to bottom: the card reads as one piece, and your eye runs straight down it.',
      },
    },
    {
      id: 'across',
      step: 'Across',
      kind: 'task',
      say: 'The heading and the list are separate pieces. Do they line up?',
      detail: 'Choose the space before each trip so the list starts on the heading’s edge.',
      replies: {
        shared: 'The heading and the list now share one edge, even though they’re built separately. Lines that run through a whole screen are what make it feel designed.',
        shown: 'At 24 the list shares the heading’s edge, even though they’re built separately.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called alignment.',
    plain:
      'Placing things so their edges sit on the same invisible lines, within one card and across separate parts of a screen. A few shared edges make a layout feel calm and intentional; many nearly-matching ones make it feel loose.',
    alsoCalled: ['Shared edges', 'Plumb line', 'Keyline', 'Left edge', 'Grid alignment'],
    seenIn: 'Every editorial layout, Apple’s settings screens, and the alignment guides Figma draws while you drag.',
  },
  prompt:
    'Align content to a small set of shared edges: give every block inside a card the same horizontal padding token (e.g. 24px) instead of per-element margins, and use the same token for sibling sections (page header, lists, tables) so their content starts on one vertical line across the screen. Remove stray margin-left values, align icons and text to the text edge rather than the icon edge, and check with a vertical guide or outline overlay that every left edge lands on the same x position.',
};
