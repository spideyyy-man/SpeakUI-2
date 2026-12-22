import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

// Each card's share of its own row (`own`), and its span on six shared columns.
const ROWS = [
  [
    { id: 'kitchen', label: 'Kitchen', own: 3, span: 4 },
    { id: 'chair', label: 'Chair', own: 2, span: 2 },
  ],
  [
    { id: 'lamp', label: 'Lamp', own: 3, span: 2 },
    { id: 'studio', label: 'Studio', own: 4.5, span: 2 },
    { id: 'shelf', label: 'Shelf', own: 2.5, span: 2 },
  ],
];
// Where the inner edges fall (in % of the width) when each row splits its own width, and when they share columns.
const OWN_EDGES = [60, 30, 75];
const SHARED_EDGES = [100 / 3, 200 / 3];

type Rows = 'own' | 'shared';
const ROW_MODES: Array<{ id: Rows; label: string }> = [
  { id: 'own', label: 'Splits its own width' },
  { id: 'shared', label: 'Shares one set of columns' },
];

const WIDTHS = [
  { id: '1', label: '1 column' },
  { id: '2', label: '2 columns' },
  { id: '3', label: '3 columns' },
] as const;
const HEIGHTS = [
  { id: '1', label: '1 row' },
  { id: '2', label: '2 rows' },
] as const;
type W = (typeof WIDTHS)[number]['id'];
type H = (typeof HEIGHTS)[number]['id'];
const SMALL = ['Mugs', 'Linen', 'Oak', 'Glass', 'Clay'];

function spanHint(w: W, h: H) {
  if (w === '2' && h === '2') return '';
  if (w === '3') return 'Now it’s a banner across the whole width, pushing everything else down.';
  if (w === '1' && h === '1') return 'It’s no bigger than the rest.';
  return 'Bigger in one direction only. Make it two by two.';
}

const Mark = ({ className }: { className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20" className={`absolute w-4 h-4 ${className}`}>
    <circle cx="10" cy="10" r="5" fill="none" stroke="#101010" strokeWidth="1" />
    <path d="M10 0V20M0 10H20" stroke="#101010" strokeWidth="1" />
  </svg>
);

/** A layout artist's paste-up sheet: the shared columns are printed on it, faintly, for the cards to land on. */
function PasteUp({ cols, label, children }: { cols: number; label: string; children: ReactNode }) {
  return (
    <div className="relative w-full bg-[#E8E8E2] px-6 sm:px-10 pt-11 pb-10 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div aria-hidden="true" className="absolute inset-x-6 sm:inset-x-10 inset-y-0 grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }, (_, i) => (
          <span key={i} className="bg-[#A5A59D]/20" />
        ))}
      </div>
      <Mark className="left-1.5 top-1.5" />
      <Mark className="right-1.5 top-1.5" />
      <Mark className="left-1.5 bottom-1.5" />
      <Mark className="right-1.5 bottom-1.5" />
      <p aria-hidden="true" className="absolute top-3.5 left-1/2 -translate-x-1/2 m-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-[#333333]">
        {label}
      </p>
      <div className="relative">{children}</div>
    </div>
  );
}

function Card({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <span className={`flex h-full flex-col justify-between p-2.5 ring-1 ring-[#101010]/15 ${dark ? 'bg-[#333333] text-[#F7F7F2]' : 'bg-[#F7F7F2] text-[#101010]'}`}>
      <span aria-hidden="true" className={`block h-8 ${dark ? 'bg-[#101010]' : 'bg-[#E8E8E2]'}`} />
      <span className="text-[13px] font-semibold">{label}</span>
    </span>
  );
}

function RowsDemo({ mode }: { mode: Rows }) {
  const edges = mode === 'own' ? OWN_EDGES : SHARED_EDGES;
  return (
    <div className="relative w-full">
      {mode === 'own' ? (
        <div className="space-y-2">
          {ROWS.map((row, i) => (
            <div key={i} className="flex gap-2">
              {row.map((c) => (
                <motion.div layoutId={c.id} key={c.id} className="h-24" style={{ flexGrow: c.own, flexBasis: 0 }}>
                  <Card label={c.label} dark={c.id === 'studio'} />
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-6 gap-2">
          {ROWS.flat().map((c) => (
            <motion.div layoutId={c.id} key={c.id} className="h-24" style={{ gridColumn: `span ${c.span}` }}>
              <Card label={c.label} dark={c.id === 'studio'} />
            </motion.div>
          ))}
        </div>
      )}
      {edges.map((e) => (
        <span
          key={`${mode}-${e}`}
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 -bottom-3 w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#F5E642_0_8px,#101010_8px_13px)]"
          style={{ left: `${e}%` }}
        />
      ))}
    </div>
  );
}

function Bento({ w, h, named }: { w: W; h: H; named: boolean }) {
  return (
    <div className="relative w-full grid grid-cols-3 gap-2 auto-rows-[76px] [grid-auto-flow:dense]">
      <motion.div layout className="relative bg-[#F5E642] text-[#101010] p-3 flex flex-col justify-end" style={{ gridColumn: `span ${w}`, gridRow: `span ${h}` }}>
        <span className="font-display text-lg font-bold leading-tight">Featured</span>
        <span className="text-[13px]">New spring pieces</span>
        {named && <Tag className="absolute top-2 left-2">Spans 2 × 2</Tag>}
      </motion.div>
      {SMALL.map((s) => (
        <motion.div layout key={s}>
          <Card label={s} />
        </motion.div>
      ))}
      {named && (
        <div aria-hidden="true" className="pointer-events-none absolute -inset-y-2 inset-x-0 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="border-x border-dashed border-[#101010]/50" />
          ))}
          <Tag className="absolute top-full mt-1 left-[16.6%] -translate-x-1/2">Column</Tag>
          <Tag className="absolute top-full mt-1 left-1/3 translate-x-1">Gap</Tag>
        </div>
      )}
    </div>
  );
}

function GridStage({ beat, done, showMe }: StageProps) {
  const [mode, setMode] = useState<Rows>('own');
  const [w, setW] = useState<W>('1');
  const [h, setH] = useState<H>('1');
  const [hint, setHint] = useState('');
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'line') setMode('shared');
    else if (beat === 'span') {
      setW('2');
      setH('2');
    } else return;
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const size = (nw: W, nh: H) => {
    setW(nw);
    setH(nh);
    const hnt = spanHint(nw, nh);
    setHint(hnt);
    if (!hnt) done('spanned');
  };

  if (beat === 'line') {
    return (
      <div className="w-full max-w-[560px] flex flex-col items-center gap-7">
        <PasteUp cols={6} label="Spread 04 · Rooms">
          <RowsDemo mode={mode} />
        </PasteUp>
        <Toggles
          label="Each row"
          options={ROW_MODES}
          value={mode}
          onPick={(id) => {
            setMode(id);
            if (id === 'shared') {
              setHint('');
              done('lined');
            } else setHint('That’s how it was: every row cuts its own edges.');
          }}
        />
        <Hint>{hint}</Hint>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[520px] flex flex-col items-center gap-6">
      <PasteUp cols={3} label="Spread 05 · Spring">
        <Bento w={named ? '2' : w} h={named ? '2' : h} named={named} />
      </PasteUp>
      {beat === 'span' && (
        <>
          <div className="flex flex-col items-center gap-3">
            <Toggles label="Featured card width" options={WIDTHS} value={w} onPick={(id) => size(id, h)} />
            <Toggles label="Featured card height" options={HEIGHTS} value={h} onPick={(id) => size(w, id)} />
          </div>
          <Hint>{hint}</Hint>
        </>
      )}
    </div>
  );
}

export const cssGridLesson: Lesson = {
  slug: 'css-grid-systems',
  Stage: GridStage,
  beats: [
    {
      id: 'line',
      step: 'Line up',
      kind: 'task',
      say: 'The yellow lines mark where cards meet. Why does this page feel slightly off?',
      detail: 'Change how each row decides its widths until the edges line up across both rows.',
      replies: {
        lined:
          'Both rows now sit on the same six columns, so the edges line up from top to bottom. Each card simply covers as many columns as it needs.',
        shown: 'Shared columns: both rows sit on the same six columns, so the edges line up from top to bottom.',
      },
    },
    {
      id: 'span',
      step: 'Span',
      kind: 'task',
      say: 'Make the featured card stand out: two columns wide and two rows tall.',
      detail: 'Set its width and height. The small cards will find their own places.',
      replies: {
        spanned:
          'It covers a two-by-two block, and the small cards flowed into the free cells around it without you placing a single one.',
        shown: 'Two columns by two rows: the small cards flow into the free cells around it by themselves.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'Which of these needs edges lined up in both directions?',
      options: [
        {
          label: 'A row of buttons in a toolbar',
          reply: 'A single row only shares space along one line. A simpler one-direction layout handles it.',
        },
        {
          label: 'A dashboard of cards in different sizes',
          reply: 'Yes. Cards of different widths and heights still line up across rows and down columns, so the whole page reads as one piece.',
        },
        {
          label: 'A list of messages',
          reply: 'A list stacks in one direction only; nothing needs to line up side by side.',
        },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called CSS grid.',
    plain:
      'A way to lay out a page in rows and columns at once. You set up the columns and rows first, then each piece covers as many of them as it needs, so edges line up across the whole page.',
    alsoCalled: ['Grid layout', 'Bento grid', 'Layout grid', 'Column grid'],
    seenIn: 'Magazine layouts, dashboards, photo galleries and the “bento” feature blocks on product sites.',
  },
  prompt:
    'Lay out the section with CSS grid: grid-template-columns: repeat(6, minmax(0, 1fr)) with one consistent gap (e.g. 16px), and place each card with grid-column: span N and grid-row: span N so edges align across every row. For a bento layout add grid-auto-rows: minmax(160px, auto) and grid-auto-flow: dense. Drop to two columns or one on phones with a media query, and keep the source order meaningful for screen readers. Use flexbox, not grid, for single rows such as toolbars.',
};
