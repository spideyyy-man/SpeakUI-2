import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Split = 'one' | 'next' | 'numbers';
type Back = 'screen' | 'link';

const FIRST = [
  ['Black umbrella', 'Platform 2', '14 Mar'],
  ['Glasses case', 'Train 8:15', '14 Mar'],
  ['Blue scarf', 'Waiting room', '13 Mar'],
  ['Backpack', 'Platform 6', '13 Mar'],
  ['Teddy bear', 'Train 17:40', '12 Mar'],
];
const SEVENTH = [
  ['Red umbrella', 'Platform 4', '2 Mar'],
  ['Laptop charger', 'Café', '2 Mar'],
  ['One glove', 'Platform 1', '1 Mar'],
  ['Book: The Salt Road', 'Train 9:05', '1 Mar'],
  ['Bike helmet', 'Bike racks', '28 Feb'],
];

function Pager({ at }: { at: number }) {
  const cells = at === 1 ? ['1', '2', '3', '…', '21'] : ['1', '…', '6', '7', '8', '…', '21'];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs font-semibold">
      <span className="flex items-center gap-0.5 sm:gap-1">
        <span className="px-1">‹</span>
        {cells.map((c, i) => (
          <span key={i} className={`min-w-[22px] text-center py-0.5 ${c === String(at) ? 'bg-[#101010] text-[#F7F7F2]' : c === '…' ? '' : 'border border-[#101010]'}`}>
            {c}
          </span>
        ))}
        <span className="px-1">›</span>
      </span>
      <span className="font-mono">Page {at} of 21</span>
    </div>
  );
}

/** Lost property at the station: shelves of umbrellas, cases and a teddy behind the counter bell. */
function LostProperty({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] overflow-hidden">
      <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g {...ink}>
          {[90, 190, 290].map((sy) => (
            <path key={sy} d={`M0 ${sy} H700`} fill="none" strokeWidth="5" />
          ))}
          {[20, 44, 610, 640, 668].map((ux, i) => (
            <path key={ux} d={`M${ux} 90 v-46 q0 -12 10 -12`} fill="none" stroke={i % 2 ? '#F5E642' : '#101010'} strokeWidth="4" />
          ))}
          <path d="M14 190 v-40 h60 v40Z M600 190 v-50 h80 v50Z" fill="#C8C8C0" />
          <path d="M34 150 v-8 h20 v8 M626 140 v-8 h28 v8" fill="none" strokeWidth="2" />
          <circle cx="44" cy="262" r="16" fill="#E8E8E2" />
          <circle cx="44" cy="234" r="12" fill="#E8E8E2" />
          <circle cx="36" cy="224" r="5" fill="#E8E8E2" />
          <circle cx="52" cy="224" r="5" fill="#E8E8E2" />
          <path d="M610 290 v-30 h70 v30Z" fill="#F7F7F2" />
        </g>
        <path d="M0 370 H700 V420 H0Z" fill="#333333" />
        <path d="M600 370 q20 -24 40 0Z" fill="#F5E642" stroke="#101010" strokeWidth="2" />
      </svg>
      <div className="relative p-3 sm:px-[110px] sm:pt-8 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function PaginationStage({ beat, done, showMe }: StageProps) {
  const [split, setSplit] = useState<Split>('one');
  const [back, setBack] = useState<Back>('screen');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { split: () => setSplit('numbers'), back: () => setBack('link') });
  const splitting = beat === 'split';
  const returning = beat === 'back';
  const shownSplit: Split = splitting ? split : 'numbers';
  const page = splitting ? 1 : returning && back === 'screen' ? 1 : 7;
  const rows = page === 1 ? FIRST : SEVENTH;
  const address = `found.example/items${!splitting && page === 7 ? '?page=7' : ''}`;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <LostProperty>
        <div className="relative mx-auto max-w-[480px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-2.5 py-1 font-mono text-[11px] truncate">{address}</p>
          <div className="px-2.5 py-2 sm:px-3">
            <p className="m-0 flex justify-between gap-2 font-display font-bold text-sm sm:text-base">
              Found at Central Station <span className="font-mono font-normal text-[11px]">412 items</span>
            </p>
            <div className="relative mt-1.5">
              <ul className="m-0 p-0 pr-3 list-none">
                {rows.map(([what, spot, day]) => (
                  <li key={what} className="flex items-baseline justify-between gap-2 border-b border-[#C8C8C0] py-1 text-xs">
                    <span className={`font-semibold truncate ${what === 'Red umbrella' ? 'bg-[#F5E642]' : ''}`}>{what}</span>
                    <span className="shrink-0 text-[11px]">
                      {spot} · <span className="font-mono">{day}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {shownSplit === 'one' && (
                <span aria-hidden="true" className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#C8C8C0]">
                  <span className="block h-1.5 bg-[#101010]" />
                </span>
              )}
            </div>
            <div className="mt-2.5">
              {shownSplit === 'one' && <p className="m-0 text-[11px] font-mono">Loading 412 photos… 9%</p>}
              {shownSplit === 'next' && (
                <p className="m-0 flex justify-end">
                  <span className="border border-[#101010] px-2 py-0.5 text-xs font-semibold">Next ›</span>
                </p>
              )}
              {shownSplit === 'numbers' && <Pager at={page} />}
            </div>
          </div>
          {named && <Tag className="absolute right-3 -top-3">Where you are, and how far it goes</Tag>}
        </div>
      </LostProperty>
      {splitting && (
        <Toggles<Split>
          label="How the 412 items are shown"
          options={[
            { id: 'one', label: 'All on one long page' },
            { id: 'next', label: 'Only a Next button' },
            { id: 'numbers', label: 'Numbered pages' },
          ]}
          value={split}
          onPick={(next) => {
            setSplit(next);
            if (next === 'numbers') pass('numbers');
            else if (next === 'next') setHint('Next, Next, Next… with no idea how far it goes, and no way to jump back to a page you saw.');
            else setHint('412 photos at once. It loads slowly, the scroll bar shrinks to a dot, and you lose your place.');
          }}
        />
      )}
      {returning && (
        <Toggles<Back>
          label="Where the page number is kept"
          options={[
            { id: 'screen', label: 'Only on the screen' },
            { id: 'link', label: 'In the web address too' },
          ]}
          value={back}
          onPick={(next) => {
            setBack(next);
            if (next === 'link') pass('link');
            else setHint('Back lands on page 1. You click through six pages again, and can’t send page 7 to your sister.');
          }}
        />
      )}
      {(splitting || returning) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const paginationLesson: Lesson = {
  slug: 'pagination',
  Stage: PaginationStage,
  beats: [
    {
      id: 'split',
      step: 'Split',
      kind: 'task',
      say: 'You lost a red umbrella. The station has found 412 things this month.',
      detail: 'Choose how the list is broken up so you can search it and know where you are.',
      replies: {
        numbers: 'Page 1 of 21. You know where you are, how far it goes, and can jump to any page.',
        shown: 'Numbered pages tell you where you are and how far it goes, and let you jump to any page.',
      },
    },
    {
      id: 'back',
      step: 'Back',
      kind: 'task',
      say: 'On page 7 you open the red umbrella. It isn’t yours. You press Back.',
      detail: 'Decide where the page number is kept, so Back takes you to the right place.',
      replies: {
        link: 'Back returns to page 7, a refresh keeps it, and you can send the link to your sister.',
        shown: 'Keeping the page in the web address means Back, refresh and shared links all land on page 7.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When are numbered pages the right choice?',
      options: [
        { label: 'Long lists people search and come back to', reply: 'Yes. Search results, archives, shop categories: people know where they are and can return.' },
        { label: 'A feed people scroll for fun', reply: 'Nobody wants page 37 of a feed. Loading more as they scroll suits browsing.' },
        { label: 'A list of eight things', reply: 'It fits on one screen. Pages would only add clicks.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called pagination.',
    plain: 'Splitting a long list into numbered pages, with the current one marked and arrows either side, so people know where they are and can come back to it.',
    alsoCalled: ['Page numbers', 'Pager', 'Paged list'],
    seenIn: 'Google search results, shop categories on Amazon, and every forum and archive.',
  },
  prompt:
    'Add pagination under the results list: previous and next arrows, the first and last page, the current page with its two neighbours and ellipses between (‹ 1 … 6 7 8 … 21 ›), and “Page 7 of 21”. Mark the current page with aria-current="page", keep the page number in the URL (?page=7) so Back, refresh and shared links keep it, move focus to the top of the list on change, and make every button at least 44px on phones.',
};
