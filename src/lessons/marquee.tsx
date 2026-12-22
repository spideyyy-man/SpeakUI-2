import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Loop = 'empty' | 'jump' | 'join';

const STOPS = ['Harbour', 'Old Town', 'Museum', 'Zoo', 'Market', 'Station'];
/** Roughly how wide one run of stop names is, to turn a speed into a lap time. */
const RUN = 900;

function Names() {
  return (
    <span className="flex shrink-0 items-center">
      {STOPS.map((s) => (
        <span key={s} className="flex items-center whitespace-nowrap pl-6">
          {s}
          <span className="ml-6 w-2 h-2 bg-[#F5E642]" />
        </span>
      ))}
    </span>
  );
}

/** The tram stop's sign: one fixed line, and the stops gliding along below it. */
function Sign({ loop, speed, still }: { loop: Loop; speed: number; still: boolean }) {
  const lap = RUN / speed;
  const run = loop === 'join' ? { x: ['0%', '-50%'] } : loop === 'jump' ? { x: ['0%', '-62%'] } : { x: ['75%', '-100%'] };
  return (
    <div className="border-4 border-[#333333] bg-[#101010] text-[#F5E642] font-mono uppercase">
      <p className="m-0 flex justify-between px-3 sm:px-4 pt-2 text-[12px] sm:text-sm tracking-wider">
        <span>Line 7</span>
        <span>Next tram 4 min</span>
      </p>
      <p className="sr-only">Stops on line 7: {STOPS.join(', ')}.</p>
      <div aria-hidden="true" className="relative overflow-hidden h-12 sm:h-14 flex items-center text-xl sm:text-2xl tracking-wider" style={{ filter: speed > 110 ? `blur(${speed > 160 ? 2 : 1.2}px)` : undefined }}>
        <motion.span
          key={`${loop}-${still}`}
          className="flex w-max"
          initial={false}
          animate={still ? { x: '0%' } : run}
          transition={still ? { duration: 0 } : { duration: loop === 'empty' ? lap * 1.75 : lap * (loop === 'jump' ? 0.62 : 1), ease: 'linear', repeat: Infinity }}
        >
          <Names />
          {loop === 'join' && <Names />}
        </motion.span>
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_1.1px,rgba(16,16,16,0.6)_1.5px)] bg-[length:4px_4px]" />
      </div>
    </div>
  );
}

/** A tram stop: the shelter roof the sign hangs from, then the bench, the platform edge and the rails. */
function TramStop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 46" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M30 18 H670 L650 6 H50Z" fill="#333333" {...ink} />
        <path d="M150 18 V46 M550 18 V46" stroke="#101010" strokeWidth="3" />
      </svg>
      <div className="relative px-3 pt-3 sm:px-[120px] sm:pt-0">{children}</div>
      <svg viewBox="0 0 700 150" className="block w-full" aria-hidden="true">
        <g {...ink}>
          <path d="M60 0 V96 M640 0 V96" fill="none" strokeWidth="6" />
          <path d="M240 70 h220 v10 h-220Z M256 80 v16 M444 80 v16" fill="#A5A59D" />
          <path d="M0 96 H700 V112 H0Z" fill="#C8C8C0" />
          <path d="M0 112 H700 V150 H0Z" fill="#333333" stroke="none" />
          <path d="M0 132 H700 M0 144 H700" stroke="#A5A59D" strokeWidth="3" />
          <path d="M470 98 q0 -64 60 -64 H700 V98Z" fill="#F7F7F2" />
          <path d="M520 46 h60 v26 h-60Z M600 46 h80 v26 h-80Z" fill="#333333" />
          <path d="M486 80 h24" strokeWidth="4" />
        </g>
        <path d="M0 98 H700" stroke="#F5E642" strokeWidth="4" strokeDasharray="18 10" />
      </svg>
    </div>
  );
}

function MarqueeStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [loop, setLoop] = useState<Loop>('empty');
  const [speed, setSpeed] = useState(190);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { loop: () => setLoop('join'), pace: () => setSpeed(60) });
  const looping = beat === 'loop';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <TramStop>
        <Sign loop={looping ? loop : 'join'} speed={beat === 'pace' ? speed : 60} still={reducedMotion} />
        {named && <Tag className="absolute right-3 sm:right-[120px] -bottom-3">The end runs into the start</Tag>}
      </TramStop>
      {looping && (
        <Toggles<Loop>
          label="What happens after the last stop"
          options={[
            { id: 'empty', label: 'The sign goes blank' },
            { id: 'jump', label: 'It jumps back' },
            { id: 'join', label: 'The first stop follows on' },
          ]}
          value={loop}
          onPick={(next) => {
            setLoop(next);
            if (next === 'join') pass('join');
            else if (next === 'jump') setHint('Watch the end: Station vanishes and Harbour pops in. Your eye loses its place.');
            else setHint('For a while the sign is empty. People think it’s broken.');
          }}
        />
      )}
      {beat === 'pace' && (
        <Slider
          label="How fast the names glide"
          value={speed}
          min={20}
          max={200}
          step={10}
          readout={`${speed} px a second`}
          onChange={(next) => {
            setSpeed(next);
            if (next >= 40 && next <= 80) pass('readable');
            else if (next < 40) setHint('Your tram will arrive before Station comes round.');
            else setHint('The names smear past. Nobody can read a stop at this speed.');
          }}
        />
      )}
      {(looping || beat === 'pace') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const marqueeLesson: Lesson = {
  slug: 'marquee',
  Stage: MarqueeStage,
  beats: [
    {
      id: 'loop',
      step: 'Loop',
      kind: 'task',
      say: 'The sign shows every stop, one after another, forever.',
      detail: 'Decide what happens when the last stop has gone by.',
      replies: {
        join: 'Harbour follows Station as if the list were a ring. The sign never empties and never jumps.',
        shown: 'When the first stop follows the last, the line looks endless: no blank sign, no jump.',
      },
    },
    {
      id: 'pace',
      step: 'Speed',
      kind: 'task',
      say: 'Someone set the sign to hurry.',
      detail: 'Find a speed a person waiting can actually read.',
      replies: {
        readable: 'Slow enough to read a name as it passes, quick enough to come round before the tram.',
        shown: 'Around 60 pixels a second, a name can be read as it passes and the list still comes round in time.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What belongs on a moving strip like this?',
      options: [
        { label: 'Things people may glance at and skip', reply: 'Yes. Partner logos, stops, headlines: nothing is lost if someone misses one.' },
        { label: 'A warning that the line is closed', reply: 'Something everyone must read has to stay still, so it can be read at once.' },
        { label: 'Prices people compare', reply: 'People look back and forth to compare. Numbers that move away make that impossible.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a marquee.',
    plain: 'A strip of text or logos that glides sideways and loops without end. It suits things people can skip, and it needs to be slow and pausable.',
    alsoCalled: ['Scrolling ticker', 'Logo carousel', 'Infinite slider'],
    seenIn: 'Rows of customer logos on product sites, news headlines along the bottom of TV news, and departure signs at stations.',
  },
  prompt:
    'Add a marquee of partner logos under the hero: one row that glides left at about 50px per second and loops seamlessly, by placing two identical copies side by side and moving the track by exactly one copy’s width with a linear CSS animation. Fade both edges with a mask, pause on hover and focus, and offer a visible pause button. Under prefers-reduced-motion, show the row still and let it scroll by hand. Hide the duplicate copy from screen readers, give each logo alt text, and never put anything people must read in a moving strip.',
};
