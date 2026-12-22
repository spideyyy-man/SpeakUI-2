import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, stageBtn, useBeats } from './kit';

type Exact = 'handle' | 'both';

const CLOUD = 620;

/** Open sky: the balloon rises with the number, and the cloud hides the valley. */
function Sky({ height, still, children }: { height: number; still: boolean; children?: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] h-[280px] sm:h-[400px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 L110 270 L230 320 L360 262 L500 322 L610 280 L700 316 V400 H0Z" fill="#C8C8C0" {...ink} />
        <path d="M0 360 Q170 326 350 356 T700 346 V400 H0Z" fill="#333333" />
        {[70, 120, 560, 610, 640].map((tx) => (
          <path key={tx} d={`M${tx} 372 l11 -28 l11 28Z`} fill="#101010" />
        ))}
      </svg>
      <motion.div
        className="absolute left-1/2 -ml-[52px] sm:-ml-[68px] w-[104px] sm:w-[136px]"
        initial={false}
        animate={{ bottom: `${2 + (height / 1000) * 52}%` }}
        transition={{ duration: still ? 0 : 0.25 }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 136 176" className="block w-full">
          <g {...ink}>
            <path d="M54 126 L60 148 M82 126 L76 148" fill="none" />
            <path d="M68 4 q58 0 58 56 q0 38 -44 68 h-28 q-44 -30 -44 -68 q0 -56 58 -56Z" fill="#F5E642" />
            <path d="M68 4 q-26 10 -26 56 q0 38 12 68 h28 q12 -30 12 -68 q0 -46 -26 -56Z" fill="#F7F7F2" />
            <path d="M68 4 V128" fill="none" />
            <path d="M54 148 h28 l-3 24 h-22Z" fill="#A5A59D" />
          </g>
        </svg>
      </motion.div>
      <svg viewBox="0 0 700 90" preserveAspectRatio="none" className="absolute inset-x-0 w-full h-[54px] sm:h-[78px] opacity-95" style={{ top: '20%' }} aria-hidden="true">
        <path d="M-10 64 q20 -34 70 -22 q34 -40 92 -12 q24 -14 46 4 q18 4 14 30Z M452 70 q16 -30 60 -20 q36 -40 92 -10 q40 -16 60 14 q30 0 36 16Z" fill="#F7F7F2" {...ink} />
      </svg>
      <span className="absolute left-3 top-3 border-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 font-mono font-semibold">{height} m</span>
      {children}
    </div>
  );
}

function RangeSliderStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [height, setHeight] = useState(100);
  const [exact, setExact] = useState<Exact>('handle');
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      feel: () => setHeight(400),
      exact: () => setExact('both'),
    }
  );
  const feeling = beat === 'feel';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Sky height={feeling ? height : 400} still={reducedMotion}>
        {named && <Tag className="absolute right-3 top-3">Drag, see, adjust</Tag>}
        {beat === 'exact' && (
          <span className="absolute inset-x-3 sm:left-auto sm:right-4 sm:w-[290px] bottom-3 border-2 border-[#101010] bg-[#F7F7F2] px-3 pt-2 pb-3">
            <span className="flex justify-between text-sm font-semibold">
              Fuel for the burner <span className="font-mono">{exact === 'both' ? '42.5' : '42 or so'} l</span>
            </span>
            <span className="relative block mt-3 h-1 bg-[#101010]">
              <span className="absolute -top-[9px] w-[22px] h-[22px] -ml-[11px] bg-[#F5E642] border-2 border-[#101010]" style={{ left: '42%' }} />
            </span>
            {exact === 'both' && <span className="block mt-4 w-24 border-2 border-[#101010] px-2 py-1 font-mono text-sm">42.5</span>}
          </span>
        )}
      </Sky>
      {feeling && (
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-[600px]">
          <button
            type="button"
            className={`${stageBtn} shrink-0`}
            onClick={() => {
              setHeight(height === 900 ? 100 : 900);
              setHint(height === 900 ? 'Too low: you’re in the trees. Guess again?' : 'Too high: nothing but cloud. Guess again?');
            }}
          >
            Type {height === 900 ? '100' : '900'} m
          </button>
          <Slider
            className="w-full"
            label="Or drag the height"
            value={height}
            min={0}
            max={1000}
            step={20}
            readout={`${height} m`}
            onChange={(next) => {
              setHeight(next);
              if (next >= 280 && next <= 520) pass('level');
              else setHint(next > CLOUD ? 'Up in the cloud. Come down a little.' : next > 520 ? 'The top is brushing the cloud. A touch lower.' : 'Still close to the trees. Higher.');
            }}
          />
        </div>
      )}
      {beat === 'exact' && (
        <Toggles<Exact>
          label="How to set the fuel"
          options={[
            { id: 'handle', label: 'Only a handle' },
            { id: 'both', label: 'A handle and a box' },
          ]}
          value={exact}
          onPick={(next) => {
            setExact(next);
            if (next === 'both') pass('both');
            else setHint('42, 43, 42, 44… it keeps jumping past 42.5.');
          }}
        />
      )}
      {(feeling || beat === 'exact') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const rangeSliderLesson: Lesson = {
  slug: 'range-slider',
  Stage: RangeSliderStage,
  beats: [
    {
      id: 'feel',
      step: 'Feel',
      kind: 'task',
      say: 'You want to float above the trees and below the cloud.',
      detail: 'Type a guess, or drag and watch. Stop between the trees and the cloud.',
      replies: {
        level: 'You never needed the number. You moved, watched, and stopped when it looked right.',
        shown: 'Dragging lets you watch the balloon and stop when it looks right. The number hardly matters.',
      },
    },
    {
      id: 'exact',
      step: 'Exact',
      kind: 'task',
      say: 'The burner needs exactly 42.5 litres. The handle won’t stop there.',
      detail: 'Give the pilot a way to be precise.',
      replies: {
        both: 'Drag to get close, type to be exact. The two always show the same value.',
        shown: 'A box beside the handle takes the exact figure, and both always show the same value.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which of these suits a handle you drag?',
      options: [
        { label: 'Brightness of a lamp', reply: 'Yes. You see the effect while you move, and roughly right is good enough.' },
        { label: 'Your year of birth', reply: 'There’s one right answer among a hundred. Typing four digits is far quicker.' },
        { label: 'Yes or no to a newsletter', reply: 'Two choices don’t need a scale. One tick box does it.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a range slider.',
    plain: 'A handle on a line. You drag it to set an amount and see the effect as you go, which suits things you judge by eye or ear.',
    alsoCalled: ['Slider', 'Range input', 'Track and thumb'],
    seenIn: 'Volume and brightness on your phone, price filters in shops, and every photo editor.',
  },
  prompt:
    'Add a range slider for brightness using a native range input styled to match: a 4px track, filled up to the handle, and a 24px handle with a 44px touch area. Update the result live while dragging. Show the current value with its unit, and put a small number field beside it for exact values, kept in sync. Arrow keys move one step, Page Up and Page Down ten, Home and End go to the ends. Label it, set aria-valuetext to a spoken value (“60 percent”), mark useful stops on the track, and for a price filter use two handles that can’t cross.',
};
