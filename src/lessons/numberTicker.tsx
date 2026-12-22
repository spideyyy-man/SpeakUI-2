import { useEffect, useState, type ReactNode } from 'react';
import { animate } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type From = 'zero' | 'last';

/** What the board flashed on the way, sampled. */
const FRAMES: Record<From, number[]> = {
  zero: [0, 154, 308, 462, 615],
  last: [612, 613, 614, 615],
};

/** The county fair: bunting, the scoreboard, and the champion squash on its platform scale. */
function Fair({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 40" className="block w-full" aria-hidden="true">
        <path d="M0 6 Q175 30 350 6 T700 6" fill="none" stroke="#101010" strokeWidth="2" />
        {Array.from({ length: 14 }, (_, i) => {
          const bx = 18 + i * 49;
          const by = 6 + Math.sin((bx / 700) * Math.PI * 2) * -1 + (i % 7 < 4 ? 10 : 6);
          return <path key={bx} d={`M${bx} ${by} l12 0 l-6 14Z`} fill={i % 2 ? '#F7F7F2' : '#F5E642'} {...ink} strokeWidth="1.5" />;
        })}
      </svg>
      <div className="px-3 sm:px-16">{children}</div>
      <svg viewBox="0 0 700 150" className="block w-full" aria-hidden="true">
        <g {...ink}>
          <path d="M280 128 h140 v10 h-140Z" fill="#333333" />
          <path d="M300 128 q-34 -2 -36 -46 q2 -46 46 -48 q20 -6 40 0 q46 2 48 48 q-2 44 -38 46Z" fill="#F5E642" />
          <path d="M318 40 q-16 40 0 88 M350 34 v94 M382 40 q16 40 0 88" fill="none" />
          <path d="M350 34 q-4 -14 8 -22" fill="none" strokeWidth="4" />
          <path d="M240 138 h220 v12 h-220Z" fill="#A5A59D" />
          <path d="M60 150 V110 q30 -26 60 0 V150Z M560 150 V104 q40 -32 80 0 V150Z" fill="#C8C8C0" />
        </g>
      </svg>
    </div>
  );
}

function NumberTickerStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [seconds, setSeconds] = useState(0);
  const [from, setFrom] = useState<From>('zero');
  const [value, setValue] = useState(612);
  const [run, setRun] = useState(0);
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      count: () => {
        setSeconds(1);
        setRun((r) => r + 1);
      },
      update: () => {
        setFrom('last');
        setRun((r) => r + 1);
      },
    }
  );
  const counting = beat === 'count';
  const updating = beat === 'update';
  const target = counting ? 612 : 615;
  const start = updating && from === 'last' ? 612 : 0;
  const duration = counting ? seconds : 1;
  const later = !counting && !updating;

  useEffect(() => {
    if (reducedMotion || later || run === 0) {
      setValue(target);
      return;
    }
    setValue(start);
    const controls = animate(start, target, { duration: Math.max(duration, 0.001), ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [run, start, target, duration, reducedMotion, later]);

  const replay = () => setRun((r) => r + 1);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Fair>
        <div className="relative mx-auto w-full max-w-[420px] border-4 border-[#101010] bg-[#101010] text-center">
          <p className="m-0 py-1.5 bg-[#333333] text-[#F7F7F2] text-sm font-semibold">Heaviest squash of the fair</p>
          <p className="m-0 py-3 sm:py-4 font-mono tabular-nums text-[#F5E642] text-6xl sm:text-7xl font-bold" aria-live="off">
            {value}
            <span className="text-2xl sm:text-3xl ml-2">kg</span>
          </p>
          {updating && (
            <p className="m-0 flex flex-wrap justify-center gap-x-2 px-2 py-1.5 bg-[#262623] text-[#C8C8C0] font-mono text-[13px]">
              <span className="text-[#F7F7F2]">The crowd saw:</span>
              {FRAMES[from].join(' · ')}
            </p>
          )}
          {named && <Tag className="absolute -bottom-3 right-3">Counts to it, from where it was</Tag>}
        </div>
      </Fair>
      {counting && (
        <Slider
          label="How long the count takes"
          value={seconds}
          min={0}
          max={4}
          step={0.2}
          readout={`${seconds.toFixed(1)} s`}
          onChange={(next) => {
            setSeconds(next);
            replay();
            if (next >= 0.6 && next <= 1.6) pass('count');
            else if (next < 0.6) setHint('It just appears. Half the crowd didn’t notice it change.');
            else setHint('People start to look away. A long count feels like loading.');
          }}
        />
      )}
      {updating && (
        <Toggles<From>
          label="Where the new number starts"
          options={[
            { id: 'zero', label: 'Count up from zero again' },
            { id: 'last', label: 'Go on from 612' },
          ]}
          value={from}
          onPick={(next) => {
            setFrom(next);
            replay();
            if (next === 'last') pass('last');
            else setHint('For a moment it said 154 kg. The leader looked beaten by a melon.');
          }}
        />
      )}
      {(counting || updating) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const numberTickerLesson: Lesson = {
  slug: 'number-ticker',
  Stage: NumberTickerStage,
  beats: [
    {
      id: 'count',
      step: 'Count',
      kind: 'task',
      say: 'The champion squash goes on the scale. The result just appears.',
      detail: 'Give the number a count-up the crowd can feel, without making them wait.',
      replies: {
        count: 'About a second: long enough to feel the number climb, short enough that nobody waits for it.',
        shown: 'A count of about one second, slowing at the end, makes the result land without making anyone wait.',
      },
    },
    {
      id: 'update',
      step: 'Change',
      kind: 'task',
      say: 'The judge spots a stone on the scale. The weight becomes 615.',
      detail: 'Choose how the board should move to the new number.',
      replies: {
        last: '612, 613, 614, 615. The board only moved by what changed, so everyone saw the difference.',
        shown: 'Going on from 612 shows only what changed: three kilos, not a whole new count.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is a counting number worth it?',
      options: [
        { label: 'A big figure people should feel', reply: 'Yes. Funds raised, a final score, a new record: the count makes it land.' },
        { label: 'Every price in a shop', reply: 'People compare prices. Numbers that wobble on every visit just slow them down.' },
        { label: 'A phone number', reply: 'It isn’t an amount. Counting up to it means nothing, and it must be copied exactly.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a number ticker.',
    plain: 'A number that counts quickly to its new value instead of just appearing. It moves from where it was, and settles in about a second.',
    alsoCalled: ['Count-up animation', 'Animated counter', 'Rolling numbers'],
    seenIn: 'Totals raised on fundraising pages, scores in sports apps, and headline figures on company sites.',
  },
  prompt:
    'Add a number ticker to the stats section: when each figure scrolls into view, count from 0 to its value in about 1 second with an ease-out curve, once per visit. When a number changes later, count from the old value to the new one, never from zero. Use tabular figures and reserve the final width so nothing beside it moves. Format with the user’s locale (thousands separators), put the final value in the accessible text from the start, and hide the moving digits from screen readers. Under prefers-reduced-motion, show the final number straight away.',
};
