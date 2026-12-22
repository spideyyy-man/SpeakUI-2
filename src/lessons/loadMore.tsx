import { useState, type ReactNode } from 'react';
import { ChevronDown, Loader } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type End = 'pages' | 'endless' | 'button';
type Back = 'top' | 'kept';

const RECORDS = [
  ['Nina Simone', 'Pastel Blues', '£18'],
  ['Fela Kuti', 'Zombie', '£24'],
  ['Talk Talk', 'Spirit of Eden', '£21'],
  ['Alice Coltrane', 'Journey in Satchidananda', '£26'],
  ['Cocteau Twins', 'Heaven or Las Vegas', '£19'],
  ['Arthur Russell', 'World of Echo', '£22'],
] as const;

function Sleeve({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 20 20" className="h-7 w-7 shrink-0" aria-hidden="true">
      <rect width="20" height="20" fill={['#101010', '#F5E642', '#A5A59D', '#333333', '#E8E8E2', '#C8C8C0'][i % 6]} stroke="#101010" />
      <circle cx="10" cy="10" r={3 + (i % 3) * 2} fill="none" stroke={i % 6 === 0 || i % 6 === 3 ? '#F7F7F2' : '#101010'} strokeWidth="1.2" />
    </svg>
  );
}

/** A record shop: crates of LPs on trestles, a turntable on the counter, posters. */
function RecordShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[30, 590].map((cx) => (
            <g key={cx}>
              <path d={`M${cx} 300 h80 v40 h-80Z M${cx + 8} 340 v30 M${cx + 72} 340 v30`} fill="#C8C8C0" strokeWidth="3" />
              {Array.from({ length: 7 }, (_, i) => (
                <rect key={i} x={cx + 6 + i * 10} y={258 + (i % 2) * 4} width="9" height={44 - (i % 2) * 4} fill={i % 3 === 0 ? '#101010' : i % 3 === 1 ? '#F5E642' : '#F7F7F2'} strokeWidth="1.5" />
              ))}
            </g>
          ))}
          <path d="M40 60 h70 v90 h-70Z" fill="#101010" strokeWidth="3" />
          <circle cx="75" cy="105" r="22" fill="none" stroke="#F5E642" strokeWidth="3" />
          <path d="M590 70 h80 v100 h-80Z" fill="#F5E642" strokeWidth="3" />
          <path d="M600 90 h60 M600 104 h40" stroke="#101010" strokeWidth="4" fill="none" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[140px] sm:pt-6 sm:pb-[80px]">{children}</div>
    </div>
  );
}

function LoadMoreStage({ beat, done, showMe }: StageProps) {
  const [end, setEnd] = useState<End>('pages');
  const [back, setBack] = useState<Back>('top');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { end: () => setEnd('button'), back: () => setBack('kept') });
  const ending = beat === 'end';
  const returning = beat === 'back';
  const how: End = ending ? end : 'button';
  const lost = returning && back === 'top';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <RecordShop>
        <div className="relative mx-auto max-w-[380px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Second Spin · new in</span>
            <span className="font-mono font-normal text-[11px]">{lost ? '24' : '72'} of 2,140</span>
          </p>
          <ul className="m-0 p-0 list-none">
            {RECORDS.map(([who, what, price], i) => {
              const here = returning && !lost && i === 3;
              return (
                <li key={what} className={`flex items-center gap-2 border-b border-[#C8C8C0] px-3 py-1 ${here ? 'bg-[#F5E642]' : ''}`}>
                  <Sleeve i={lost ? i + 2 : i} />
                  <span className="min-w-0 flex-1 text-[11px] leading-tight">
                    <span className="block truncate font-semibold">{lost ? RECORDS[(i + 2) % RECORDS.length]![1] : what}</span>
                    <span className="block truncate">{lost ? RECORDS[(i + 2) % RECORDS.length]![0] : who}</span>
                  </span>
                  <span className="font-mono text-[11px]">{price}</span>
                </li>
              );
            })}
          </ul>
          <div className="px-3 py-2 text-center text-[11px]">
            {how === 'pages' && (
              <span className="inline-flex gap-1 font-mono">
                {['‹', '1', '2', '3', '…', '90', '›'].map((p) => (
                  <span key={p} className={`border border-[#101010] px-1.5 ${p === '3' ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                    {p}
                  </span>
                ))}
              </span>
            )}
            {how === 'endless' && (
              <span className="inline-flex items-center gap-1">
                <Loader aria-hidden="true" className="h-3.5 w-3.5" /> Loading 24 more…
              </span>
            )}
            {how === 'button' && (
              <span className="inline-flex items-center gap-1 border-2 border-[#101010] px-3 py-1 font-semibold">
                Show 24 more <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
          <p className={`m-0 border-t-2 border-[#101010] bg-[#101010] px-3 py-1.5 text-[11px] text-[#F7F7F2] ${how === 'endless' ? 'opacity-30' : ''}`}>
            Open Tue–Sat 11–7 · 4 Lark Lane
          </p>
          {named && <Tag className="absolute right-3 -top-3">More when asked, place kept</Tag>}
        </div>
      </RecordShop>
      {ending && (
        <Toggles<End>
          label="At the end of the first 72"
          options={[
            { id: 'pages', label: 'Numbered pages' },
            { id: 'endless', label: 'More load on their own' },
            { id: 'button', label: 'A button for more' },
          ]}
          value={end}
          onPick={(next) => {
            setEnd(next);
            if (next === 'button') pass('button');
            else if (next === 'endless') setHint('Nina wants the opening hours at the bottom. Each time she gets near, 24 more records push them away.');
            else setHint('Page 3 of 90. Flicking through crates shouldn’t feel like turning pages of a phone book.');
          }}
        />
      )}
      {returning && (
        <Toggles<Back>
          label="Nina opens a record, then presses Back"
          options={[
            { id: 'top', label: 'The list starts again from the top' },
            { id: 'kept', label: 'She lands on the record she left' },
          ]}
          value={back}
          onPick={(next) => {
            setBack(next);
            if (next === 'kept') pass('kept');
            else setHint('Back to the first 24. The Alice Coltrane she was near is three clicks of “Show more” away.');
          }}
        />
      )}
      {(ending || returning) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const loadMoreLesson: Lesson = {
  slug: 'load-more',
  Stage: LoadMoreStage,
  beats: [
    {
      id: 'end',
      step: 'End',
      kind: 'task',
      say: 'Second Spin has 2,140 records online. Nina flicks through the new arrivals like a crate in the shop.',
      detail: 'Decide what happens when she reaches the end of the first 72.',
      replies: {
        button: '“Show 24 more” when she wants more, and the footer with the opening hours stays reachable.',
        shown: 'A button for more keeps the flow of browsing and leaves the bottom of the page within reach.',
      },
    },
    {
      id: 'back',
      step: 'Back',
      kind: 'task',
      say: 'Nina opens the Alice Coltrane, reads the details, and presses Back.',
      detail: 'Decide where she lands.',
      replies: {
        kept: 'Right back on the record she left, with all 72 still loaded. She carries on flicking.',
        shown: 'Keeping what was loaded and the scroll position means Back returns people exactly where they were.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a “show more” button fit best?',
      options: [
        { label: 'Browsing long catalogues and feeds', reply: 'Yes. People keep going at their own pace, and the footer stays reachable.' },
        { label: 'Search results people compare and share', reply: 'Numbered pages work better there: “it was on page 2” is something you can go back to.' },
        { label: 'A list of ten items', reply: 'Just show all ten.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a load more button.',
    plain: 'A button at the end of a long list that adds the next batch when people ask for it. The page keeps what’s loaded, so Back returns to the same spot.',
    alsoCalled: ['Show more button', 'Progressive loading', 'Incremental loading'],
    seenIn: 'Shop catalogues like ASOS and Etsy, Google Images on mobile, and comment threads.',
  },
  prompt:
    'Replace infinite scroll on the catalogue with a load more button: show 24 items, then a “Show 24 more” button under the list (with a spinner while loading and “Showing 72 of 2,140”). Keep the footer reachable, append results without moving focus off the button, store the loaded count and scroll position so Back restores them, and announce new results with aria-live.',
};
