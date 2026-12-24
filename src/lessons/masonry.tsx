import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Fit = 'crop' | 'gaps' | 'stack';
type Order = 'down' | 'across';
type Art = 'lighthouse' | 'boat' | 'cliff' | 'gull' | 'dunes' | 'pier';

/** Visitors’ postcards, newest first, each as tall as its picture wants to be. */
const CARDS: Array<{ n: number; place: string; art: Art; tall: number }> = [
  { n: 1, place: 'North Light', art: 'lighthouse', tall: 150 },
  { n: 2, place: 'Harbour', art: 'boat', tall: 74 },
  { n: 3, place: 'Black Head', art: 'cliff', tall: 112 },
  { n: 4, place: 'Gull Rock', art: 'gull', tall: 92 },
  { n: 5, place: 'The Dunes', art: 'dunes', tall: 70 },
  { n: 6, place: 'Old Pier', art: 'pier', tall: 128 },
  { n: 7, place: 'Seal Bay', art: 'boat', tall: 96 },
  { n: 8, place: 'South Light', art: 'lighthouse', tall: 120 },
];

function Picture({ art }: { art: Art }) {
  const sea = <path d="M0 80 H100 V100 H0Z" fill="#333333" />;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" className="block w-full h-full" aria-hidden="true">
      <rect width="100" height="100" fill="#E8E8E2" />
      <g {...ink} strokeWidth="1.5">
        {art === 'lighthouse' && (
          <>
            {sea}
            <path d="M40 80 L44 -10 h12 L60 80Z" fill="#F7F7F2" />
            <path d="M42 30 h16 M41 55 h18" fill="none" strokeWidth="6" stroke="#101010" />
            <path d="M43 -10 h14 v-12 h-14Z" fill="#F5E642" />
          </>
        )}
        {art === 'boat' && (
          <>
            {sea}
            <path d="M26 74 h48 l-8 10 h-32Z" fill="#F5E642" />
            <path d="M50 74 V44 l18 26Z" fill="#F7F7F2" />
          </>
        )}
        {art === 'cliff' && (
          <>
            {sea}
            <path d="M0 20 L40 26 L54 50 L48 80 H0Z" fill="#A5A59D" />
            <path d="M0 20 L40 26 L34 30 H0Z" fill="#C8C8C0" />
          </>
        )}
        {art === 'gull' && (
          <>
            {sea}
            <circle cx="72" cy="30" r="10" fill="#F5E642" />
            <path d="M24 52 q10 -12 20 0 q10 -12 20 0" fill="none" strokeWidth="2.5" />
          </>
        )}
        {art === 'dunes' && <path d="M0 64 q30 -24 56 -4 q22 -18 44 -6 V100 H0Z" fill="#F5E642" />}
        {art === 'pier' && (
          <>
            {sea}
            <path d="M10 56 H90 V62 H10Z" fill="#A5A59D" />
            <path d="M20 62 V90 M40 62 V90 M60 62 V90 M80 62 V90" fill="none" strokeWidth="3" />
            <path d="M80 56 V30 h6 V56Z" fill="#101010" />
          </>
        )}
      </g>
    </svg>
  );
}

function Postcard({ card, height }: { card: (typeof CARDS)[number]; height?: number }) {
  return (
    <div className="flex flex-col border-2 border-[#101010] bg-[#F7F7F2] break-inside-avoid mb-2" style={height ? { height } : undefined}>
      <div className={`relative overflow-hidden ${height ? 'min-h-0 flex-1' : ''}`} style={height ? undefined : { height: card.tall }}>
        <Picture art={card.art} />
        <span className="absolute left-1 top-1 bg-[#101010] text-[#F7F7F2] font-mono text-[11px] px-1">{card.n}</span>
      </div>
      <span className="block border-t-2 border-[#101010] px-1.5 py-0.5 text-[11px] sm:text-xs font-semibold truncate">{card.place}</span>
    </div>
  );
}

/** Each card goes to whichever column is shortest so far, so the newest stay along the top. */
function shortestFirst() {
  const cols: Array<typeof CARDS> = [[], [], []];
  const tall = [0, 0, 0];
  for (const c of CARDS) {
    const i = tall.indexOf(Math.min(...tall));
    cols[i]!.push(c);
    tall[i]! += c.tall + 30;
  }
  return cols;
}

/** A seaside café’s corner: a dry-stone wall, and the board where visitors pin their postcards. */
function StoneWall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => {
          const row = Math.floor(i / 8);
          const sx = (i % 8) * 92 + (row % 2) * 40 - 30 + ((i * 17) % 13);
          const sy = row * 56 + ((i * 7) % 9);
          const w = 70 + ((i * 29) % 30);
          const h = 40 + ((i * 13) % 14);
          return <rect key={i} x={sx} y={sy} width={w} height={h} rx="14" fill={i % 3 ? '#C8C8C0' : '#E8E8E2'} stroke="#333333" strokeWidth="2" />;
        })}
      </svg>
      <div className="relative mx-auto w-full sm:w-[470px] my-0 sm:my-6 border-[6px] border-[#333333] bg-[#C8C8C0] p-2 sm:p-3">{children}</div>
    </div>
  );
}

function MasonryStage({ beat, done, showMe }: StageProps) {
  const [fit, setFit] = useState<Fit>('crop');
  const [order, setOrder] = useState<Order>('down');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { fit: () => setFit('stack'), order: () => setOrder('across') });
  const fitting = beat === 'fit';
  const way: Fit = fitting ? fit : 'stack';
  const flow: Order = beat === 'order' ? order : 'across';

  let board: ReactNode;
  if (way === 'crop') {
    board = (
      <div className="grid grid-cols-3 gap-x-2">
        {CARDS.map((c) => (
          <Postcard key={c.n} card={c} height={96} />
        ))}
      </div>
    );
  } else if (way === 'gaps') {
    board = (
      <div className="grid grid-cols-3 gap-x-2 items-start">
        {CARDS.map((c) => (
          <Postcard key={c.n} card={c} />
        ))}
      </div>
    );
  } else if (flow === 'down') {
    board = (
      <div className="columns-3 gap-2">
        {CARDS.map((c) => (
          <Postcard key={c.n} card={c} />
        ))}
      </div>
    );
  } else {
    board = (
      <div className="grid grid-cols-3 gap-2 items-start">
        {shortestFirst().map((col, i) => (
          <div key={i}>
            {col.map((c) => (
              <Postcard key={c.n} card={c} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <StoneWall>
        <div className="relative">
          {board}
          {named && <Tag className="absolute right-1 -top-4">Columns that stack, newest along the top</Tag>}
        </div>
      </StoneWall>
      {fitting && (
        <Toggles<Fit>
          label="How the postcards are pinned"
          options={[
            { id: 'crop', label: 'All cut to one size' },
            { id: 'gaps', label: 'In rows, as they are' },
            { id: 'stack', label: 'In columns, stacked' },
          ]}
          value={fit}
          onPick={(next) => {
            setFit(next);
            if (next === 'stack') pass('stack');
            else if (next === 'gaps') setHint('Every row is as tall as its tallest card. Look at the holes.');
            else setHint('Tidy, but the lighthouses lost their tops and the pier lost its end.');
          }}
        />
      )}
      {beat === 'order' && (
        <Toggles<Order>
          label="Where the next postcard goes"
          options={[
            { id: 'down', label: 'Down the first column' },
            { id: 'across', label: 'Into the shortest column' },
          ]}
          value={order}
          onPick={(next) => {
            setOrder(next);
            if (next === 'across') pass('across');
            else setHint('The three newest are all on the left. The top right holds number 7.');
          }}
        />
      )}
      {(fitting || beat === 'order') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const masonryLesson: Lesson = {
  slug: 'masonry',
  Stage: MasonryStage,
  beats: [
    {
      id: 'fit',
      step: 'Fit',
      kind: 'task',
      say: 'Every postcard is a different height. Pin them all, and keep them whole.',
      detail: 'Try ways of pinning until nothing is cut off and no space is wasted.',
      replies: {
        stack: 'Each card keeps its own height and the next one tucks in below. Like stones in a wall.',
        shown: 'In stacked columns, every card keeps its own height and the next tucks in below it, like stones in a wall.',
      },
    },
    {
      id: 'order',
      step: 'Order',
      kind: 'task',
      say: 'Numbers 1, 2 and 3 are the newest. Where did they end up?',
      detail: 'Choose where each new postcard goes, so the newest stay in sight.',
      replies: {
        across: '1, 2, 3 along the top, left to right. People read the newest first, the way they read a page.',
        shown: 'Filling the shortest column first puts 1, 2 and 3 along the top, where people start reading.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is a wall of uneven cards the right choice?',
      options: [
        { label: 'Pictures people browse, not read in order', reply: 'Yes. Photos, ideas, notes: each keeps its shape, and the eye wanders freely.' },
        { label: 'Steps people must follow in order', reply: 'The order gets lost when items zigzag between columns. Use one column.' },
        { label: 'A table of prices to compare', reply: 'Comparing needs things to line up. Uneven heights work against that.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a masonry layout.',
    plain: 'Columns where each item keeps its own height and the next one fills the gap below, like stones in a wall. New items go to the shortest column.',
    alsoCalled: ['Masonry grid', 'Waterfall layout', 'Pinterest layout'],
    seenIn: 'Pinterest boards, photo pages on Unsplash, and the notes in Google Keep.',
  },
  prompt:
    'Lay out this gallery as a masonry layout: 3 columns on desktop, 2 on tablets, 1 under 480px, with a 12px gap. Keep each image at its natural aspect ratio (set width and height so space is reserved before it loads). Place items in reading order across the top by adding each to the shortest column (or, as an enhancement inside @supports (display: grid-lanes), use display: grid-lanes), not CSS columns, which fill downwards. Keep keyboard and screen-reader order the same as the visual order, and reflow without jumps when more items load.',
};
