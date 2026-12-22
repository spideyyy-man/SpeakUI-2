import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Spread = 'start' | 'center' | 'between' | 'evenly';
const SPREADS: Array<{ id: Spread; label: string; css: CSSProperties['justifyContent'] }> = [
  { id: 'start', label: 'Bunched left', css: 'flex-start' },
  { id: 'center', label: 'Bunched in the middle', css: 'center' },
  { id: 'between', label: 'Pushed to the ends', css: 'space-between' },
  { id: 'evenly', label: 'Even gaps', css: 'space-evenly' },
];
const SPREAD_HINT: Partial<Record<Spread, string>> = {
  start: 'Everything huddles on the left and the right side is empty.',
  center: 'A clump in the middle: the button doesn’t reach the right edge.',
  evenly: 'Close, but now the logo and the button float in from the edges too.',
};

type Align = 'start' | 'center' | 'end' | 'stretch';
const ALIGNS: Array<{ id: Align; label: string; css: CSSProperties['alignItems'] }> = [
  { id: 'start', label: 'Tops', css: 'flex-start' },
  { id: 'center', label: 'Middles', css: 'center' },
  { id: 'end', label: 'Bottoms', css: 'flex-end' },
  { id: 'stretch', label: 'Stretch', css: 'stretch' },
];
const ALIGN_HINT: Partial<Record<Align, string>> = {
  start: 'The short links hang from the top, above the button’s words.',
  end: 'Now they sit on a shelf: the links drop below the logo’s middle.',
  stretch: 'Everything grows to the tallest item. The button has turned into a slab.',
};

type Wrap = 'squash' | 'spill' | 'wrap';
const WRAPS: Array<{ id: Wrap; label: string }> = [
  { id: 'squash', label: 'Squash them' },
  { id: 'spill', label: 'Let them run off' },
  { id: 'wrap', label: 'Start a new line' },
];
const WRAP_HINT: Partial<Record<Wrap, string>> = {
  squash: 'Squeezed: the words break inside their labels.',
  spill: 'They run off the card and get cut off.',
};
const CHIPS = ['Ceramics', 'Linen', 'Oak', 'Hand-dyed', 'Small batch', 'Made in Lisbon', 'Gift ready'];

const cssOf = <T extends string, C>(list: Array<{ id: T; css: C }>, id: T) => list.find((x) => x.id === id)!.css;

function HeaderRow({ spread, align, named }: { spread: Spread; align: Align; named: boolean }) {
  return (
    <div className="relative w-full">
      <div
        className="relative w-full min-h-[104px] p-3 bg-[#F7F7F2] text-[#101010] border-2 border-dashed border-[#A5A59D]"
        style={{ display: 'flex', justifyContent: cssOf(SPREADS, spread), alignItems: cssOf(ALIGNS, align) }}
      >
        <motion.span layout className="flex items-center justify-center w-14 min-h-[64px] bg-[#101010] text-[#F7F7F2] font-display text-sm font-bold">
          Oak
        </motion.span>
        <motion.span layout className="flex gap-3 px-2 py-0.5 bg-[#E8E8E2] text-[13px] sm:text-sm font-semibold">
          <span>Shop</span>
          <span>Story</span>
          <span>Help</span>
        </motion.span>
        <motion.span layout className="flex items-center px-3 min-h-[40px] border-2 border-[#101010] text-[13px] sm:text-sm font-semibold">
          Basket
        </motion.span>
        {named && (
          <>
            <span aria-hidden="true" className="absolute left-3 right-3 top-1/2 h-px bg-[#F5E642]" />
            <Tag className="absolute left-1/2 -translate-x-1/2 -bottom-3">Main axis →</Tag>
          </>
        )}
      </div>
      {named && <Tag className="absolute -left-2 top-1/2 -translate-x-full -translate-y-1/2 max-sm:hidden">↕ Cross axis</Tag>}
    </div>
  );
}

/** The header row hung from a rail, with a tape measure under it: one line, measured along its length. */
function Rail({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full pt-12">
      <div aria-hidden="true" className="absolute inset-x-0 top-2 h-2 rounded-full bg-[#A5A59D]" />
      <div aria-hidden="true" className="absolute left-[6%] top-0 w-3 h-5 bg-[#333333]" />
      <div aria-hidden="true" className="absolute right-[6%] top-0 w-3 h-5 bg-[#333333]" />
      <div aria-hidden="true" className="absolute left-[24%] top-4 w-px h-8 bg-[#A5A59D]" />
      <div aria-hidden="true" className="absolute right-[24%] top-4 w-px h-8 bg-[#A5A59D]" />
      {children}
      <div
        aria-hidden="true"
        className="relative mt-6 h-8 bg-[#F5E642] border border-[#101010]"
        style={{ backgroundImage: 'repeating-linear-gradient(90deg, #101010 0 1px, transparent 1px 10%)', backgroundSize: '100% 40%', backgroundRepeat: 'no-repeat' }}
      >
        <div className="absolute inset-x-0 bottom-0.5 flex justify-between px-0.5 font-mono text-[9px] text-[#101010]">
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A stoneware jug with the product's tag hanging off its handle on a string. */
function Jug({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex items-start justify-center">
      <svg aria-hidden="true" viewBox="0 0 150 190" className="hidden sm:block w-[150px] shrink-0 -mr-3 mt-6">
        <path d="M38 22 h58 l-6 18 q34 26 28 82 q-4 48 -50 58 q-46 -10 -50 -58 q-6 -56 28 -82Z" fill="#E8E8E2" stroke="#101010" strokeWidth="3" />
        <path d="M112 64 q34 4 28 40 q-6 28 -30 30" fill="none" stroke="#101010" strokeWidth="8" strokeLinecap="round" />
        <path d="M30 108 q50 14 106 0" fill="none" stroke="#A5A59D" strokeWidth="3" />
        <path d="M136 98 C160 104 168 70 150 40" fill="none" stroke="#A5A59D" strokeWidth="1.5" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

function ChipRow({ wrap }: { wrap: Wrap }) {
  return (
    <div className="relative w-[260px] max-w-full p-3 bg-[#F7F7F2] border-2 border-dashed border-[#A5A59D] overflow-hidden">
      <span aria-hidden="true" className="absolute right-2.5 top-2.5 w-3.5 h-3.5 rounded-full bg-[#101010] ring-2 ring-[#E8E8E2]" />
      <p className="m-0 mb-2 font-display text-base font-bold text-[#101010]">Stoneware jug</p>
      <ul className={`m-0 p-0 list-none flex gap-2 ${wrap === 'wrap' ? 'flex-wrap' : 'flex-nowrap'}`}>
        {CHIPS.map((c) => (
          <motion.li
            layout
            key={c}
            className={`px-2.5 py-1 border border-[#101010] text-[13px] font-medium text-[#101010] ${
              wrap === 'squash' ? 'min-w-0 shrink break-all' : 'shrink-0 whitespace-nowrap'
            }`}
          >
            {c}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function FlexStage({ beat, done, showMe }: StageProps) {
  const [spread, setSpread] = useState<Spread>('start');
  const [align, setAlign] = useState<Align>('start');
  const [wrap, setWrap] = useState<Wrap>('spill');
  const [hint, setHint] = useState('');
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'spread') setSpread('between');
    else if (beat === 'align') setAlign('center');
    else if (beat === 'wrap') setWrap('wrap');
    else return;
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const pick =
    <T extends string>(set: (v: T) => void, pass: T, outcome: string, hints: Partial<Record<T, string>>) =>
    (id: T) => {
      set(id);
      if (id === pass) {
        setHint('');
        done(outcome);
      } else setHint(hints[id] ?? '');
    };

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-6">
      {beat === 'wrap' ? (
        <Jug>
          <ChipRow wrap={wrap} />
        </Jug>
      ) : (
        <Rail>
          <HeaderRow
            spread={beat === 'spread' ? spread : 'between'}
            align={beat === 'align' ? align : named ? 'center' : 'start'}
            named={named}
          />
        </Rail>
      )}
      {named && (
        <Jug>
          <ChipRow wrap="wrap" />
        </Jug>
      )}

      {beat === 'spread' && (
        <Toggles label="Share the space along the row" options={SPREADS} value={spread} onPick={pick<Spread>(setSpread, 'between', 'spread', SPREAD_HINT)} />
      )}
      {beat === 'align' && (
        <Toggles label="Line them up across the row" options={ALIGNS} value={align} onPick={pick<Align>(setAlign, 'center', 'aligned', ALIGN_HINT)} />
      )}
      {beat === 'wrap' && (
        <Toggles label="When they run out of room" options={WRAPS} value={wrap} onPick={pick<Wrap>(setWrap, 'wrap', 'wrapped', WRAP_HINT)} />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const flexboxLesson: Lesson = {
  slug: 'flexbox-one-dimensional',
  Stage: FlexStage,
  beats: [
    {
      id: 'spread',
      step: 'Spread',
      kind: 'task',
      say: 'Lay out this header: logo on the left, basket on the right, links in between.',
      detail: 'Choose how the three share the space along the row.',
      replies: {
        spread:
          'The first item starts at the left edge, the last ends at the right, and whatever space is left goes between them. Add a link and they share the space again by themselves.',
        shown: 'Pushed to the ends: the first item starts at the left, the last ends at the right, and the leftover space goes between them.',
      },
    },
    {
      id: 'align',
      step: 'Line up',
      kind: 'task',
      say: 'They don’t line up.',
      detail: 'The logo is tall and the links are short. Choose how they line up across the row.',
      replies: {
        aligned: 'Every item now centres on one shared line, whatever its height, so the links sit level with the word Basket.',
        shown: 'Middles: every item centres on one shared line, whatever its height, so the links sit level with the word Basket.',
      },
    },
    {
      id: 'wrap',
      step: 'Wrap',
      kind: 'task',
      say: 'On a phone, these labels don’t fit on one line.',
      detail: 'Choose what happens when they run out of room.',
      replies: {
        wrapped: 'When the row runs out of room, the next label starts a new line. Nothing gets squashed or cut off, at any width.',
        shown: 'Start a new line: when the row runs out of room, the next label moves down. Nothing gets squashed or cut off.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called flexbox.',
    plain:
      'A way to lay things out in a single line, a row or a column. You decide how they share the space along it, how they line up across it, and whether they start a new line when they run out of room.',
    alsoCalled: ['Flex layout', 'CSS flexbox', 'Auto layout (in Figma)', 'Stack'],
    seenIn: 'Navigation bars, button rows, tag lists and card footers, and Figma’s auto layout, which works the same way.',
  },
  prompt:
    'Lay out the header with flexbox: display: flex; justify-content: space-between to push the logo left and the actions right; align-items: center so items of different heights share one centre line; and gap (for example 16px) instead of margins between items. For tag and chip lists use flex-wrap: wrap with a row and column gap, so items move to the next line instead of shrinking or overflowing. Use flex-direction: column for vertical stacks, and switch to CSS grid when items must line up in both rows and columns.',
};
