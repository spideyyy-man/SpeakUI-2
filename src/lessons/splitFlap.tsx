import { useEffect, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type When = 'always' | 'all' | 'change';

const ROWS = [
  { time: '10:42', to: 'PORTO', note: 'ON TIME' },
  { time: '10:55', to: 'BRAGA', note: 'PLATFORM 4' },
  { time: '11:10', to: 'COIMBRA', note: 'ON TIME' },
];
const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
const CHANGED = 1;

/** Letters flip through random glyphs, one after another, then settle. `round` restarts it. */
function useFlap(text: string, ms: number, run: boolean, round: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setTick(0);
    if (!run) return;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [text, ms, run, round]);
  if (!run) return text;
  return text
    .split('')
    .map((ch, i) => (ch === ' ' || tick > i + 3 ? ch : GLYPHS[(i * 7 + tick * 11) % GLYPHS.length]!))
    .join('');
}

function Tiles({ text }: { text: string }) {
  return (
    <span className="inline-flex gap-px">
      {text.split('').map((ch, i) => (
        <span key={i} className="relative flex h-[18px] w-[12px] items-center justify-center bg-[#262623] text-[#F7F7F2] font-mono text-[11px] sm:h-[22px] sm:w-[15px] sm:text-[13px]">
          {ch === ' ' ? '' : ch}
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-[#101010]" />
        </span>
      ))}
    </span>
  );
}

function Row({ row, ms, run, round, flips }: { row: (typeof ROWS)[number]; ms: number; run: boolean; round: number; flips: boolean }) {
  const note = useFlap(row.note.padEnd(10), ms, run && flips, round);
  const to = useFlap(row.to.padEnd(7), ms, run && flips, round);
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-[#333333] py-1.5 last:border-b-0">
      <span className="font-mono text-xs text-[#F5E642]">{row.time}</span>
      <Tiles text={to} />
      <Tiles text={note} />
    </li>
  );
}

/** A station concourse: arched glass roof, a clock, people with suitcases. */
function Concourse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 140 Q350 -60 700 140" fill="#E8E8E2" stroke="#A5A59D" strokeWidth="6" />
        {[120, 230, 350, 470, 580].map((rx) => (
          <path key={rx} d={`M${rx} ${rx === 350 ? 40 : 70} V140`} stroke="#A5A59D" strokeWidth="3" />
        ))}
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <circle cx="350" cy="78" r="22" fill="#F7F7F2" strokeWidth="4" />
          <path d="M350 78 V64 M350 78 h10" fill="none" strokeWidth="3" />
          {[60, 620].map((px, i) => (
            <g key={px}>
              <circle cx={px} cy="292" r="10" fill="#F7F7F2" strokeWidth="3" />
              <path d={`M${px} 302 v44 M${px} 346 l-10 34 M${px} 346 l10 34 M${px} 316 l${i ? -16 : 16} 20`} fill="none" strokeWidth="4" />
              <rect x={i ? px - 46 : px + 18} y="336" width="28" height="44" rx="4" fill={i ? '#F5E642' : '#333333'} strokeWidth="3" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[120px] sm:pt-[120px] sm:pb-[80px]">{children}</div>
    </div>
  );
}

function SplitFlapStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [when, setWhen] = useState<When>('always');
  const [ms, setMs] = useState(400);
  const [round, setRound] = useState(0);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('change'), speed: () => setMs(80) });
  const choosing = beat === 'when';
  const timing = beat === 'speed';
  const how: When = choosing ? when : 'change';
  const speed = timing ? ms : 80;

  // 'always' never stops; 'all' and 'change' replay every few seconds so the effect can be seen.
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => setRound((r) => r + 1), how === 'always' ? speed * 14 : 3500);
    return () => window.clearInterval(id);
  }, [how, speed, reducedMotion]);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Concourse>
        <div className="relative mx-auto max-w-[420px] border-[6px] border-[#101010] bg-[#141413] px-3 py-2">
          <p className="m-0 mb-1 flex justify-between font-mono text-[11px] text-[#A5A59D]">
            <span>DEPARTURES</span>
            <span>10:38</span>
          </p>
          <ul className="m-0 p-0 list-none">
            {ROWS.map((row, i) => (
              <Row key={row.time} row={row} ms={speed} run={!reducedMotion} round={round} flips={how !== 'change' || i === CHANGED} />
            ))}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">Only what changed, quickly</Tag>}
        </div>
      </Concourse>
      {choosing && (
        <Toggles<When>
          label="The letters flip"
          options={[
            { id: 'always', label: 'All the time' },
            { id: 'all', label: 'Every row, every few seconds' },
            { id: 'change', label: 'Only on the row that changed' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'change') pass('change');
            else if (next === 'all') setHint('Every row clatters at once. Which one is news? Everyone reads the whole board again.');
            else setHint('The board never stops shuffling. Nobody can read a platform number that won’t sit still.');
          }}
        />
      )}
      {timing && (
        <Slider
          label="Each letter flips for"
          value={ms}
          min={20}
          max={400}
          step={20}
          readout={`${ms} ms`}
          onChange={(next) => {
            setMs(next);
            if (next >= 60 && next <= 140) pass('quick');
            else if (next > 140) setHint('The word takes seconds to spell out. Half the platform has walked off reading “PLAT”.');
            else setHint('A flicker. Too quick to see the flip, so it just looks like a glitch.');
          }}
        />
      )}
      {(choosing || timing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const splitFlapLesson: Lesson = {
  slug: 'split-flap',
  Stage: SplitFlapStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'The station app copies the old departure board, letters flipping into place. The Braga train just got its platform.',
      detail: 'Decide when the letters flip.',
      replies: {
        change: 'Only the Braga row clatters into “PLATFORM 4”. The movement itself says: this is the news.',
        shown: 'Flipping only the row that changed turns the movement into a signal: look here.',
      },
    },
    {
      id: 'speed',
      step: 'Speed',
      kind: 'task',
      say: 'Now set how long each letter takes to flip.',
      detail: 'Fast enough to read, slow enough to see the flip.',
      replies: {
        quick: 'About a tenth of a second per letter: you see the clatter, and the word is readable within a second.',
        shown: 'Around 60 to 140 milliseconds per letter shows the flip and still settles in about a second.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do flipping letters earn their place?',
      options: [
        { label: 'A short value that changes, like a status or a headline', reply: 'Yes. The flip draws the eye to the change and settles fast.' },
        { label: 'A paragraph of body text', reply: 'Hundreds of flipping letters is a wait, not an effect. Just show the text.' },
        { label: 'A form people are typing into', reply: 'Letters moving under someone’s fingers would be maddening.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a split-flap effect.',
    plain: 'Letters that flip through other characters before settling, like an old station board. It works best on short text, only when it changes, and quickly.',
    alsoCalled: ['Flap display', 'Solari board', 'Text scramble'],
    seenIn: 'Departure boards at stations and airports, Vestaboard message boards, and launch pages that spell out their headline.',
  },
  prompt:
    'Animate the status text with a split-flap effect: when the value changes, each character cycles through random letters for about 80ms before settling, left to right with a small stagger, in a monospace font on dark tiles with a hairline across the middle. Only animate the row that changed, never on first load or while idle, and with prefers-reduced-motion swap the text instantly. Keep the real text in an aria-live region.',
};
