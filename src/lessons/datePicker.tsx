import { useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Ask = 'box' | 'lists' | 'month';
type Full = 'after' | 'hide' | 'cross';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LONG_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** May 2026 starts on a Friday. */
const OFFSET = 4;
const FULL = [1, 2, 15, 16, 22, 23, 30];

/** A mountain hut: the pass through the window, and the booking book on the sill. */
function Hut({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] text-[#101010] overflow-hidden bg-[repeating-linear-gradient(0deg,transparent_0_38px,#333333_38px_40px)]">
      <svg viewBox="0 0 700 138" className="hidden sm:block w-full" aria-hidden="true">
        <g {...ink}>
          <rect x="130" y="14" width="440" height="112" fill="#E8E8E2" />
          <circle cx="500" cy="42" r="14" fill="#F5E642" />
          <path d="M131 125 L220 48 L274 94 L350 30 L444 106 L486 74 L569 125Z" fill="#333333" />
          <path d="M220 48 l-22 19 l16 -2 l10 8 l12 -10Z M350 30 l-28 24 l18 -3 l12 10 l14 -9 l10 4Z" fill="#F7F7F2" />
          <path d="M350 14 V126 M124 126 H576" fill="none" strokeWidth="6" />
          <path d="M42 34 h46 M65 34 v20 M50 54 h30 l6 34 h-42Z" fill="#F5E642" />
          <path d="M622 30 v10 M606 40 h32 v66 h-32Z" fill="#F7F7F2" />
        </g>
      </svg>
      <div className="mx-auto my-3 sm:mt-1 sm:mb-6 w-[calc(100%-24px)] sm:w-[440px] relative border-2 border-[#101010] bg-[#F7F7F2]">{children}</div>
    </div>
  );
}

function DatePickerStage({ beat, done, showMe }: StageProps) {
  const [ask, setAsk] = useState<Ask>('box');
  const [picked, setPicked] = useState<number | null>(null);
  const [full, setFull] = useState<Full>('after');
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      which: () => {
        setAsk('month');
        setPicked(9);
      },
      full: () => setFull('cross'),
    }
  );
  const first = beat === 'which';
  const way: Ask = first ? ask : 'month';
  const mode: Full = beat === 'full' ? full : first ? 'after' : 'cross';
  const chosen = first ? picked : beat === 'full' && full === 'after' ? 16 : 9;

  const day = (d: number) => {
    const name = LONG_DAYS[(d + OFFSET - 1) % 7]!;
    const gone = !first && FULL.includes(d);
    const look = `flex items-center justify-center h-11 sm:h-9 text-sm font-mono ${chosen === d ? 'bg-[#F5E642] border-2 border-[#101010] font-bold' : ''}`;
    if (first)
      return (
        <button
          key={d}
          type="button"
          aria-label={`${name} ${d} May`}
          aria-pressed={picked === d}
          onClick={() => {
            setPicked(d);
            if (d === 9) pass('seen');
            else setHint(`That’s ${name} ${d} May. Look for Saturday 9.`);
          }}
          className={`${look} hover:bg-[#E8E8E2]`}
        >
          {d}
        </button>
      );
    if (gone && mode === 'hide') return <span key={d} />;
    return (
      <span key={d} className={`${look} relative ${gone && mode === 'cross' ? 'text-[#333333] bg-[#E8E8E2]' : ''}`}>
        {d}
        {gone && mode === 'cross' && (
          <>
            <span className="sr-only">, full</span>
            <span aria-hidden="true" className="absolute inset-x-2 top-1/2 h-0.5 bg-[#101010] -rotate-[24deg]" />
          </>
        )}
      </span>
    );
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Hut>
        <div className="flex items-baseline justify-between px-3 sm:px-4 py-2.5 border-b-2 border-[#101010]">
          <span className="font-display font-bold text-lg">{way === 'month' ? 'May 2026' : 'Which night?'}</span>
          <span className="text-xs font-semibold">Ridge Hut, 12 beds</span>
        </div>
        <div className={`p-2 sm:px-4 sm:pb-3 ${way === 'month' ? '' : 'min-h-[150px] flex items-center justify-center'}`}>
          {way === 'box' && (
            <div className="text-center">
              <span className="inline-block border-2 border-[#101010] px-6 py-2.5 font-mono text-2xl">04/05/2026</span>
              <p className="m-0 mt-3 text-sm font-semibold">4 May? Or 5 April?</p>
            </div>
          )}
          {way === 'lists' && (
            <div className="flex gap-2 sm:gap-3">
              {[
                ['Day', '09'],
                ['Month', 'May'],
                ['Year', '2026'],
              ].map(([label, value]) => (
                <span key={label} className="text-xs font-semibold">
                  {label}
                  <span className="mt-1 flex items-center gap-3 sm:gap-5 border-2 border-[#101010] px-2.5 sm:px-3 py-2 font-mono text-base">
                    {value} <span aria-hidden="true">▾</span>
                  </span>
                </span>
              ))}
            </div>
          )}
          {way === 'month' && (
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {DAYS.map((d) => (
                <span key={d} className="text-[11px] font-semibold py-1">
                  {d}
                </span>
              ))}
              {Array.from({ length: OFFSET }, (_, i) => (
                <span key={`gap${i}`} />
              ))}
              {Array.from({ length: 31 }, (_, i) => day(i + 1))}
            </div>
          )}
        </div>
        {beat === 'full' && full === 'after' && (
          <p className="m-0 border-t-2 border-[#101010] bg-[#101010] text-[#F7F7F2] px-4 py-2 text-sm font-semibold">Sorry, Saturday 16 is full. Try another night.</p>
        )}
        {named && <Tag className="absolute right-3 -bottom-3">Full nights stay visible</Tag>}
      </Hut>
      {first && (
        <Toggles<Ask>
          label="How the hut asks for the night"
          options={[
            { id: 'box', label: 'A box to type in' },
            { id: 'lists', label: 'Three lists' },
            { id: 'month', label: 'A month to tap' },
          ]}
          value={ask}
          onPick={(next) => {
            setAsk(next);
            if (next === 'box') setHint('Half the world reads that one way, and half the other.');
            else if (next === 'lists') setHint('No mix-up now, but is 9 May a Saturday? You still can’t tell.');
            else setHint('Now you can see the weekends. Tap Saturday 9.');
          }}
        />
      )}
      {beat === 'full' && (
        <Toggles<Full>
          label="What full nights look like"
          options={[
            { id: 'after', label: 'Say so afterwards' },
            { id: 'hide', label: 'Leave them out' },
            { id: 'cross', label: 'Cross them out' },
          ]}
          value={full}
          onPick={(next) => {
            setFull(next);
            if (next === 'cross') pass('cross');
            else if (next === 'hide') setHint('Holes in the month look like a mistake, and nobody can tell why they’re there.');
            else setHint('You have to guess, be told no, and guess again.');
          }}
        />
      )}
      {(first || beat === 'full') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const datePickerLesson: Lesson = {
  slug: 'date-picker',
  Stage: DatePickerStage,
  beats: [
    {
      id: 'which',
      step: 'Which day',
      kind: 'task',
      say: 'You typed 04/05. Which night did you book?',
      detail: 'Find a clearer way to ask, then book Saturday 9 May.',
      replies: {
        seen: 'You could see the Saturday before you tapped it. No format to guess, no diary to check.',
        shown: 'With the month laid out, Saturday 9 is easy to find. No format to guess, no diary to check.',
      },
    },
    {
      id: 'full',
      step: 'Full nights',
      kind: 'task',
      say: 'You tap Saturday 16. The hut says it’s full.',
      detail: 'Choose how to show nights nobody can book.',
      replies: {
        cross: 'Now you know before you tap, and the month still reads like a month.',
        shown: 'Crossed-out nights tell you before you tap, and the month still reads like a month.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is a month to tap the right way to ask?',
      options: [
        { label: 'Booking something in the next few weeks', reply: 'Yes. People think in weekends and “the Friday after”, so let them see the weeks.' },
        { label: 'Asking for a date of birth', reply: 'That’s hundreds of months of tapping back. Three short boxes to type in are much faster.' },
        { label: 'Asking for the year a house was built', reply: 'Only the year matters, so a box for four digits is enough.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a date picker.',
    plain: 'A small month you tap instead of typing a date. You see the weekdays, and which days can’t be chosen, before you decide.',
    alsoCalled: ['Calendar picker', 'Date selector', 'Day picker'],
    seenIn: 'Choosing nights on Airbnb, departure days on Google Flights, and due dates in a to-do app.',
  },
  prompt:
    'Build a date picker for booking: a text field that also accepts typing, with a button that opens one month in a popover (a bottom sheet under 640px). Lay days out in a 7-column grid with weekday names, starting the week by the user’s locale. Days are buttons of at least 44px on touch; mark today, the chosen day, and unavailable days, which stay visible but struck through and disabled. Arrow keys move by day, Page Up and Page Down by month, Enter chooses, Escape closes and returns focus to the field. Give each day a full accessible name (“Saturday 9 May 2026”), and show the chosen date written out, never as 04/05.',
};
