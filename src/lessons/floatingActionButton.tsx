import { useState, type ReactNode } from 'react';
import { Plus, Search, Share2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Reach = 'top' | 'end' | 'corner';
type Count = 'three' | 'one';

const BIRDS: Array<[string, number]> = [
  ['Mallard', 23],
  ['Coot', 14],
  ['Lapwing', 9],
  ['Teal', 6],
  ['Moorhen', 5],
  ['Little grebe', 3],
  ['Grey heron', 2],
];

const Round = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`absolute right-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#101010] bg-[#F5E642] text-[#101010] shadow-[3px_3px_0_#101010] ${className}`}>
    {children}
  </span>
);

/** Inside a birdwatching hide: plank walls, the long viewing slot onto reeds and water, a heron outside. */
function Hide({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] overflow-hidden">
      <svg viewBox="0 0 700 460" preserveAspectRatio="xMidYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 ${i * 40} H700`} stroke="#262623" strokeWidth="3" />
        ))}
        <rect x="0" y="40" width="700" height="110" fill="#E8E8E2" stroke="#101010" strokeWidth="6" />
        <path d="M0 120 H700 V150 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[30, 60, 90, 560, 600, 640, 672].map((rx, i) => (
            <path key={rx} d={`M${rx} 150 q${i % 2 ? 6 : -6} -40 ${i % 2 ? 2 : -2} -60`} fill="none" strokeWidth="3" />
          ))}
          <path d="M600 120 v-30 q0 -14 14 -14 h12 l-4 -14 h10 l4 14 q10 6 4 18 q-8 10 -26 12 v14Z" fill="#C8C8C0" strokeWidth="2" />
          <path d="M610 120 v14 M620 120 v14" fill="none" strokeWidth="2" />
        </g>
        <path d="M0 150 H700 V172 H0Z" fill="#1C1C1A" />
        <g {...ink}>
          <circle cx="80" cy="230" r="16" fill="#101010" stroke="#A5A59D" />
          <circle cx="116" cy="230" r="16" fill="#101010" stroke="#A5A59D" />
          <path d="M80 180 V214 M116 180 V214 M70 180 h56" fill="none" stroke="#A5A59D" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:pt-[110px] sm:pb-6">{children}</div>
    </div>
  );
}

function FloatingActionButtonStage({ beat, done, showMe }: StageProps) {
  const [reach, setReach] = useState<Reach>('top');
  const [count, setCount] = useState<Count>('three');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { reach: () => setReach('corner'), count: () => setCount('one') });
  const placing = beat === 'reach';
  const counting = beat === 'count';
  const where: Reach = placing ? reach : 'corner';
  const many = counting && count === 'three';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Hide>
        <div className="relative mx-auto w-[240px] sm:w-[260px] h-[330px] rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 py-2 text-sm font-semibold">
            <span>Tally · Reed hide</span>
            {!placing && !many && (
              <span className="flex gap-2">
                <Search aria-hidden="true" className="h-4 w-4" />
                <Share2 aria-hidden="true" className="h-4 w-4" />
              </span>
            )}
          </p>
          {where === 'top' && <p className="m-0 bg-[#E8E8E2] px-3 py-1 font-mono text-[11px]">↑ Add sighting: 3 screens up</p>}
          <ul className="m-0 p-0 list-none">
            {BIRDS.map(([bird, n]) => (
              <li key={bird} className="flex items-center justify-between border-b border-[#C8C8C0] px-3 py-2 text-[13px]">
                {bird}
                <span className="font-mono font-semibold">{n}</span>
              </li>
            ))}
          </ul>
          {where === 'end' && <p className="m-0 absolute inset-x-0 bottom-0 bg-[#E8E8E2] px-3 py-1 font-mono text-[11px]">↓ Add sighting: after 31 more birds</p>}
          {where === 'corner' && (
            <Round className="bottom-3">
              <Plus aria-hidden="true" className="h-6 w-6" />
            </Round>
          )}
          {many && (
            <>
              <Round className="bottom-[66px]">
                <Search aria-hidden="true" className="h-5 w-5" />
              </Round>
              <Round className="bottom-[119px]">
                <Share2 aria-hidden="true" className="h-5 w-5" />
              </Round>
            </>
          )}
          {named && <Tag className="absolute right-2 bottom-16">One job, always in reach</Tag>}
        </div>
      </Hide>
      {placing && (
        <Toggles<Reach>
          label="Where Add sighting lives"
          options={[
            { id: 'top', label: 'At the top of the list' },
            { id: 'end', label: 'At the end of the list' },
            { id: 'corner', label: 'Hovering in the corner' },
          ]}
          value={reach}
          onPick={(next) => {
            setReach(next);
            if (next === 'corner') pass('corner');
            else if (next === 'end') setHint('After 31 more birds. The kingfisher will be long gone.');
            else setHint('Three screens up. By the time the button is back in view, the kingfisher has gone.');
          }}
        />
      )}
      {counting && (
        <Toggles<Count>
          label="What hovers in the corner"
          options={[
            { id: 'three', label: 'Add, Search and Share' },
            { id: 'one', label: 'Only Add' },
          ]}
          value={count}
          onPick={(next) => {
            setCount(next);
            if (next === 'one') pass('one');
            else setHint('Three round buttons hide the counts behind them, and none of them looks like the main one any more.');
          }}
        />
      )}
      {(placing || counting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const floatingActionButtonLesson: Lesson = {
  slug: 'floating-action-button',
  Stage: FloatingActionButtonStage,
  beats: [
    {
      id: 'reach',
      step: 'Reach',
      kind: 'task',
      say: 'A kingfisher lands. Jo has scrolled far down the day’s list, and the add button is nowhere in sight.',
      detail: 'Put Add sighting where Jo’s thumb can always reach it.',
      replies: {
        corner: 'It hovers in the corner over the list, right under the thumb, wherever Jo has scrolled. Tap, kingfisher, done.',
        shown: 'Hovering in the corner over the list keeps Add right under the thumb, however far Jo has scrolled.',
      },
    },
    {
      id: 'count',
      step: 'One',
      kind: 'task',
      say: 'The team wants Search and Share to hover in the corner too.',
      detail: 'Decide what earns a place in that corner.',
      replies: {
        one: 'One round button, one job: add a bird. Search and Share fit neatly in the top bar.',
        shown: 'Only Add hovers. Search and Share move to the top bar, so the corner keeps one clear job.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does one round button hovering over the screen fit?',
      options: [
        { label: 'One main action people repeat often', reply: 'Yes. Add a bird, write a message, new note: the job the whole screen is for.' },
        { label: 'Delete', reply: 'A button always under the thumb makes slips easy. Risky actions need more care.' },
        { label: 'A link to Help', reply: 'That spends the best spot on the screen on something rarely needed.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a floating action button.',
    plain: 'A round button that hovers in the corner over the content, always within thumb reach, for the one action the screen is for.',
    alsoCalled: ['FAB', 'Floating button', 'Speed dial'],
    seenIn: 'Gmail’s Compose button, the + in Google Keep, and the new-chat button in WhatsApp on Android.',
  },
  prompt:
    'Add a floating action button for “Add sighting”: a 56px round button fixed 16px from the bottom-right corner, above any bottom navigation and the safe area, with a plus icon, aria-label "Add sighting" and a visible focus ring. It stays put while the list scrolls, the list gets bottom padding so its last row isn’t hidden, and there is only one per screen. On wide screens, use an ordinary button in the toolbar instead.',
};
