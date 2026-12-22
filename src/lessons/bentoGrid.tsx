import { useState, type ReactNode } from 'react';
import { Bell, Snowflake } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Size = 'equal' | 'mixed';
type Fill = 'words' | 'show';

const FEATURES = [
  ['Round-ups', 'Every purchase rounded up, the change saved.'],
  ['Bills', 'See each bill before it leaves.'],
  ['Split', 'Share costs with friends.'],
  ['Goals', 'Save toward what matters.'],
  ['Alerts', 'Know when you’re near your limit.'],
  ['Freeze', 'Lost your card? Freeze it.'],
] as const;

function Piece({ i }: { i: number }) {
  if (i === 0)
    return (
      <div className="mt-1 flex items-end gap-2">
        <svg viewBox="0 0 30 36" className="h-[46px] w-[38px] shrink-0" aria-hidden="true">
          <path d="M5 8 h20 v24 q0 3 -3 3 h-14 q-3 0 -3 -3Z" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" />
          <path d="M4 4 h22 v4 h-22Z" fill="#101010" />
          {[[10, 30], [19, 30], [14, 25], [10, 20], [20, 22]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill="#F5E642" stroke="#101010" strokeWidth="1" />
          ))}
        </svg>
        <span className="leading-tight">
          <span className="block font-display text-[20px] font-bold">£214.60</span>
          <span className="block font-mono text-[8px]">£3.40 coffee → 60p saved</span>
        </span>
      </div>
    );
  if (i === 1) return <span className="mt-1 block font-mono text-[9px]">Rent · 1st · £950</span>;
  if (i === 2)
    return (
      <span className="mt-1 flex items-center">
        {['JO', 'AM', '+2'].map((a, n) => (
          <span key={a} className={`-ml-1 first:ml-0 flex h-4 w-4 items-center justify-center rounded-full border border-[#101010] text-[6px] ${n === 1 ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'}`}>
            {a}
          </span>
        ))}
        <span className="ml-1 font-mono text-[8px]">£18 each</span>
      </span>
    );
  if (i === 3)
    return (
      <span className="mt-1.5 block h-1.5 bg-[#F7F7F2] shadow-[inset_0_0_0_1px_#101010]">
        <span className="block h-full w-[70%] bg-[#101010]" />
      </span>
    );
  if (i === 4)
    return (
      <span className="mt-1 flex items-center gap-1 font-mono text-[8px]">
        <Bell aria-hidden="true" className="h-3 w-3" /> £40 left
      </span>
    );
  return (
    <span className="mt-1 flex items-center gap-1 font-mono text-[8px]">
      <Snowflake aria-hidden="true" className="h-3 w-3" /> Frozen
      <span className="ml-auto h-2.5 w-5 rounded-full bg-[#101010] p-px">
        <span className="ml-auto block h-2 w-2 rounded-full bg-[#F5E642]" />
      </span>
    </span>
  );
}

/** A shared studio: a pinboard of sticky notes, a desk with a monitor, a tall plant. */
function Cowork({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 190 h150 v100 h-150Z" fill="#C8C8C0" strokeWidth="3" />
          {[[34, 202, '#F5E642'], [78, 210, '#F7F7F2'], [122, 200, '#F7F7F2'], [40, 246, '#F7F7F2'], [96, 250, '#F5E642']].map(([x, y, c]) => (
            <rect key={`${x}-${y}`} x={x as number} y={y as number} width="34" height="30" fill={c as string} strokeWidth="1.5" />
          ))}
          <path d="M20 330 h160 M36 330 v40 M164 330 v40" fill="none" strokeWidth="4" />
          <path d="M70 330 v-8 h40 v8 M78 322 h24 l-2 -8 h-20Z" fill="#333333" strokeWidth="2" />
          <path d="M600 370 l-6 -50 h56 l-6 50Z" fill="#333333" strokeWidth="3" />
          <path d="M622 320 q-30 -40 -14 -96 M622 320 q20 -50 40 -86 M622 320 q0 -60 4 -110" fill="none" strokeWidth="3" />
          {[[600, 236], [656, 246], [626, 214], [610, 280], [646, 290]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="16" ry="7" fill="#F5E642" strokeWidth="2" transform={`rotate(-30 ${x} ${y})`} />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function BentoGridStage({ beat, done, showMe }: StageProps) {
  const [size, setSize] = useState<Size>('equal');
  const [fill, setFill] = useState<Fill>('words');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { size: () => setSize('mixed'), fill: () => setFill('show') });
  const sizing = beat === 'size';
  const filling = beat === 'fill';
  const mixed = !sizing || size === 'mixed';
  const show = !sizing && (!filling || fill === 'show');

  const spot = (i: number) =>
    !mixed ? '' : i === 0 ? 'col-span-2 row-span-2' : i === 1 ? 'col-start-3 row-start-1' : i === 2 ? 'col-start-3 row-start-2' : '';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Cowork>
        <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-2.5 py-1 font-mono text-[9px] text-[#333333]">penny.example/features</p>
          <div className="px-2.5 pb-3 pt-2">
            <p className="m-0 font-display text-[15px] font-bold leading-tight">Everything your money needs</p>
            <div className={`mt-2 grid grid-cols-3 gap-1.5 ${mixed ? 'grid-rows-[repeat(3,58px)]' : 'auto-rows-[74px]'}`}>
              {FEATURES.map(([title, blurb], i) => (
                <div key={title} className={`overflow-hidden rounded-[6px] border-2 border-[#101010] p-1.5 text-[10px] ${i === 0 && mixed ? 'bg-[#F5E642]' : 'bg-[#E8E8E2]'} ${spot(i)}`}>
                  <p className={`m-0 font-semibold ${i === 0 && mixed ? 'text-[13px]' : ''}`}>{title}</p>
                  {show ? <Piece i={i} /> : <p className="m-0 mt-0.5 text-[8.5px] leading-tight text-[#333333]">{blurb}</p>}
                </div>
              ))}
            </div>
          </div>
          {named && <Tag className="absolute right-2 top-9">Big tile first, small ones around</Tag>}
        </div>
      </Cowork>
      {sizing && (
        <Toggles<Size>
          label="Six features: Round-ups is the reason to switch"
          options={[
            { id: 'equal', label: 'Six equal cards' },
            { id: 'mixed', label: 'One big tile, smaller ones around it' },
          ]}
          value={size}
          onPick={(next) => {
            setSize(next);
            if (next === 'mixed') pass('mixed');
            else setHint('Six identical boxes. Nothing says which feature matters most, so visitors read none of them.');
          }}
        />
      )}
      {filling && (
        <Toggles<Fill>
          label="Inside each tile"
          options={[
            { id: 'words', label: 'A heading and a sentence' },
            { id: 'show', label: 'A small piece of the app itself' },
          ]}
          value={fill}
          onPick={(next) => {
            setFill(next);
            if (next === 'show') pass('show');
            else setHint('Six small paragraphs in boxes. It reads like the terms and conditions.');
          }}
        />
      )}
      {(sizing || filling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const bentoGridLesson: Lesson = {
  slug: 'bento-grid',
  Stage: BentoGridStage,
  beats: [
    {
      id: 'size',
      step: 'Size',
      kind: 'task',
      say: 'Jonah is redesigning the features section of Penny, a budgeting app. There are six features, but one, Round-ups, is why people switch.',
      detail: 'Decide how the six are laid out.',
      replies: {
        mixed: 'Round-ups gets a big tile; the other five fit around it in smaller ones. The section has a clear first thing to look at.',
        shown: 'Tiles of different sizes in one tidy grid say what matters most, while everything still lines up.',
      },
    },
    {
      id: 'fill',
      step: 'Fill',
      kind: 'task',
      say: 'The layout works. Now the tiles need content.',
      detail: 'Decide what goes inside each one.',
      replies: {
        show: 'The jar of savings, the bill due, friends splitting a bill, the frozen card. Visitors see the app working before they download it.',
        shown: 'Filling each tile with a small, real piece of the product shows what it does faster than a paragraph can.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a grid of mixed-size tiles work well?',
      options: [
        { label: 'Feature overviews and dashboards with one clear headline', reply: 'Yes. A big tile for the headline, smaller ones for the rest.' },
        { label: 'A long article', reply: 'Reading needs one column. Tiles would chop it up.' },
        { label: 'A list of products that matter equally', reply: 'Equal items deserve equal tiles. A regular grid is fairer.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a bento grid.',
    plain: 'A grid of tiles in different sizes, fitted together like a lunchbox: one big tile for the main thing, smaller ones around it, each showing a small piece of the product.',
    alsoCalled: ['Bento layout', 'Bento box', 'Mixed-size grid'],
    seenIn: 'Apple’s product pages, the homepages of Linear and Vercel, and portfolio sites.',
  },
  prompt:
    'Lay out the features section as a bento grid: a 3-column CSS grid with 8px gaps and equal row heights, the main feature spanning 2 columns and 2 rows, the rest in single cells. Fill each tile with a small real piece of the product instead of a paragraph, keep one radius and padding for every tile, and on phones stack to one column with the main tile first.',
};
