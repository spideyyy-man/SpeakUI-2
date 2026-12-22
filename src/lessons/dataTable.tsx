import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, useBeats } from './kit';

type Key = 'lane' | 'name' | 'secs';
type Side = 'left' | 'center' | 'right';

const SWIMMERS = [
  { lane: 1, name: 'Ines', time: '1:02.41', secs: 62.41 },
  { lane: 2, name: 'Tomas', time: '59.90', secs: 59.9 },
  { lane: 3, name: 'Yuki', time: '58.20', secs: 58.2 },
  { lane: 4, name: 'Bram', time: '1:00.07', secs: 60.07 },
  { lane: 5, name: 'Leila', time: '57.88', secs: 57.88 },
  { lane: 6, name: 'Otto', time: '1:04.50', secs: 64.5 },
];
const HEADS: Array<{ key: Key; label: string }> = [
  { key: 'lane', label: 'Lane' },
  { key: 'name', label: 'Swimmer' },
  { key: 'secs', label: 'Time' },
];
const TEXT: Record<Side, string> = { left: 'text-left', center: 'text-center', right: 'text-right' };
const ROW: Record<Side, string> = { left: 'justify-start', center: 'justify-center', right: 'justify-end' };

/** A swimming hall: the results board hangs over six lanes of water. */
function Pool({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <div aria-hidden="true" className="hidden sm:flex justify-between px-[150px] h-7">
        <span className="w-1 bg-[#333333]" />
        <span className="w-1 bg-[#333333]" />
      </div>
      <div className="mx-auto w-full sm:w-[480px] relative">{children}</div>
      <svg viewBox="0 0 700 118" preserveAspectRatio="none" className="block w-full h-[56px] sm:h-[118px] mt-0 sm:mt-5" aria-hidden="true">
        <path d="M0 0 H700 V14 H0Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
        <path d="M0 14 H700 V118 H0Z" fill="#333333" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${225 + i * 41} 14 L${i * 116} 118`} stroke={i % 2 ? '#F5E642' : '#F7F7F2'} strokeWidth="4" strokeDasharray="9 5" />
        ))}
        <path d="M40 60 q14 -8 28 0 t28 0 M300 84 q14 -8 28 0 t28 0 M540 50 q14 -8 28 0 t28 0" fill="none" stroke="#A5A59D" strokeWidth="2" />
      </svg>
    </div>
  );
}

function DataTableStage({ beat, done, showMe }: StageProps) {
  const [sort, setSort] = useState<Key>('lane');
  const [side, setSide] = useState<Side>('left');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { first: () => setSort('secs'), digits: () => setSide('right') });
  const sorting = beat === 'first';
  const key: Key = sorting ? sort : 'secs';
  const align: Side = sorting ? 'left' : beat === 'digits' ? side : 'right';
  const rows = [...SWIMMERS].sort((a, b) => (key === 'name' ? a.name.localeCompare(b.name) : a[key] - b[key]));

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Pool>
        <table aria-label="Race results" className="w-full border-collapse bg-[#101010] text-[#F7F7F2] sm:border-4 border-[#333333]">
          <thead>
            <tr>
              {HEADS.map((h) => {
                const on = key === h.key;
                const label = (
                  <span className={`flex items-center gap-1.5 ${h.key === 'secs' ? ROW[align] : ''}`}>
                    {h.label}
                    <ArrowDown aria-hidden="true" className={`w-4 h-4 ${on ? '' : 'opacity-0'}`} />
                  </span>
                );
                return (
                  <th key={h.key} scope="col" aria-sort={on ? 'ascending' : undefined} className={`p-0 text-sm font-semibold border-b-2 border-[#A5A59D] ${on ? 'text-[#F5E642]' : ''}`}>
                    {sorting ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSort(h.key);
                          if (h.key === 'secs') pass('time');
                          else if (h.key === 'name') setHint('A to Z helps you find a name, not a winner.');
                          else setHint('That’s the order they stood in, before anyone swam.');
                        }}
                        className="w-full min-h-[44px] px-3 sm:px-5 text-left hover:bg-[#262623]"
                      >
                        {label}
                      </button>
                    ) : (
                      <span className="flex flex-col justify-center min-h-[44px] px-3 sm:px-5">{label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name} className={`border-b border-[#333333] ${key === 'secs' && i === 0 ? 'bg-[#333333]' : ''}`}>
                <td className="px-3 sm:px-5 py-[7px] font-mono">{r.lane}</td>
                <td className="px-3 sm:px-5 py-[7px] font-semibold">{r.name}</td>
                <td className={`px-3 sm:px-5 py-[7px] font-mono tabular-nums text-lg ${TEXT[align]}`}>{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {named && <Tag className="absolute right-3 -bottom-3">Digits line up on the right</Tag>}
      </Pool>
      {beat === 'digits' && (
        <Toggles<Side>
          label="Where the times line up"
          options={[
            { id: 'left', label: 'On the left' },
            { id: 'center', label: 'In the middle' },
            { id: 'right', label: 'On the right' },
          ]}
          value={side}
          onPick={(next) => {
            setSide(next);
            if (next === 'right') pass('right');
            else if (next === 'center') setHint('Now neither end lines up, so every row starts somewhere new.');
            else setHint('The 5 in 59.90 sits over the 1 in 1:00.07. Tens are above minutes.');
          }}
        />
      )}
      {(sorting || beat === 'digits') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const dataTableLesson: Lesson = {
  slug: 'data-table',
  Stage: DataTableStage,
  beats: [
    {
      id: 'first',
      step: 'Order',
      kind: 'task',
      say: 'Six swimmers have finished. Who won?',
      detail: 'Press a heading on the board to put the rows in order.',
      replies: {
        time: 'Leila, in lane 5. One press turned six rows into an answer.',
        shown: 'Ordered by time, the winner is simply the top row: Leila, in lane 5.',
      },
    },
    {
      id: 'digits',
      step: 'Line up',
      kind: 'task',
      say: 'Which times are over a minute? It takes a second look.',
      detail: 'Choose where the times should line up.',
      replies: {
        right: 'Hundredths sit under hundredths, so a longer time sticks out to the left by itself.',
        shown: 'Lined up on the right, hundredths sit under hundredths and longer times stick out by themselves.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What belongs in rows and columns like these?',
      options: [
        { label: 'Many of the same thing, to compare', reply: 'Yes. Same facts about each one, so your eye can run down a column and spot the odd one out.' },
        { label: 'Holiday photos', reply: 'People pick photos by looking, not by comparing facts. Give the pictures the space.' },
        { label: 'One customer’s details', reply: 'There’s nothing to compare with only one. A simple list of labels and answers reads better.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a data table.',
    plain: 'Rows of similar things with the same facts in each column, so you can compare them. Press a heading to change the order.',
    alsoCalled: ['Data grid', 'Sortable table', 'Table view'],
    seenIn: 'Orders in Shopify, payments in Stripe, and any spreadsheet in Excel or Google Sheets.',
  },
  prompt:
    'Build a data table for orders using a real HTML table. Make each column heading a button that sorts ascending, then descending, with an arrow on the active column and aria-sort set. Left-align text, right-align numbers with tabular figures, and keep dates in one format. Keep the header row visible while scrolling, make rows 44px high with a thin line between them, and highlight the row on hover and focus. Under 640px, keep the two most useful columns and move the rest behind a tap on the row. Include loading, empty (“No orders yet”) and no-match states.',
};
