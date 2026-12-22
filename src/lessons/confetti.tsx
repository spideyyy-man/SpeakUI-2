import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type When = 'every' | 'never' | 'finish';

const COLOURS = ['#F5E642', '#F7F7F2', '#A5A59D', '#101010'];
const MARKS = [10, 20, 30, 40];

/** Paper pieces scattered over a box, the same way every time. */
function Paper({ count, still, over = false }: { count: number; still: boolean; over?: boolean }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${over ? 'z-20' : ''}`}>
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37.31) % 100;
        const top = (i * 53.71) % 100;
        return (
          <motion.span
            key={i}
            className="absolute block border border-[#101010]"
            style={{ left: `${left}%`, top: `${top}%`, width: 6 + (i % 3) * 3, height: 10 + (i % 2) * 4, background: COLOURS[i % 4], rotate: (i * 47) % 180 }}
            initial={still ? false : { y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: (i % 12) * 0.03, ease: [0.22, 1, 0.36, 1] }}
          />
        );
      })}
    </span>
  );
}

/** A marathon’s last stretch: the course with its kilometre posts, the finish arch, and your result. */
function Course({ when, still, children }: { when: When; still: boolean; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <div className="relative h-[120px] sm:h-[150px]">
        <svg viewBox="0 0 700 150" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <path d="M0 150 V104 Q180 70 360 96 T700 80 V150Z" fill="#C8C8C0" />
          <path d="M0 124 Q180 90 360 116 T700 100" fill="none" stroke="#333333" strokeWidth="14" />
          <path d="M0 124 Q180 90 360 116 T700 100" fill="none" stroke="#F7F7F2" strokeWidth="2" strokeDasharray="10 10" />
        </svg>
        {MARKS.map((km, i) => (
          <span key={km} className="absolute bottom-[34%] -translate-x-1/2 flex flex-col items-center" style={{ left: `${10 + i * 18}%` }}>
            <span className="border-2 border-[#101010] bg-[#F7F7F2] px-1.5 font-mono text-xs font-semibold">{km} km</span>
            <span className="w-0.5 h-5 bg-[#101010]" />
            {when === 'every' && (
              <span className="absolute -inset-x-6 -top-6 bottom-0">
                <Paper count={16} still={still} />
              </span>
            )}
          </span>
        ))}
        <span className="absolute right-[3%] bottom-[22%] w-[17%] min-w-[64px] h-[70%] border-x-[6px] border-t-[6px] border-[#101010]">
          <span className="relative z-10 block bg-[#F5E642] border-b-2 border-[#101010] text-center font-display font-bold text-xs sm:text-sm">Finish</span>
          {when === 'finish' && (
            <span className="absolute -inset-x-5 -top-4 bottom-0">
              <Paper count={26} still={still} />
            </span>
          )}
        </span>
      </div>
      <div className="relative border-t-2 border-[#101010] bg-[#F7F7F2] p-3 sm:p-5">{children}</div>
    </div>
  );
}

function ConfettiStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [when, setWhen] = useState<When>('every');
  const [amount, setAmount] = useState(300);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('finish'), amount: () => setAmount(60) });
  const choosing = beat === 'when';
  const moment: When = choosing ? when : 'finish';
  const pieces = beat === 'amount' ? amount : choosing ? 0 : 60;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Course when={moment} still={reducedMotion}>
        <div className="relative flex items-center justify-between gap-3 min-h-[86px]">
          <div className="relative z-10 bg-[#F7F7F2] pr-2">
            <p className="m-0 text-sm font-semibold">City Marathon · your result</p>
            <p className="m-0 font-mono text-3xl sm:text-4xl font-bold tabular-nums">3:42:10</p>
          </div>
          <span className="relative z-10 shrink-0 bg-[#101010] text-[#F5E642] px-3 py-1.5 text-sm font-semibold">New personal best</span>
          {pieces > 0 && <Paper key={pieces} count={pieces} still={reducedMotion} over={pieces > 90} />}
        </div>
        {choosing && <p className="m-0 mt-2 text-sm">{when === 'every' ? 'Paper showers so far: 42' : when === 'never' ? 'Paper showers so far: 0' : 'Paper showers so far: 1'}</p>}
        {named && <Tag className="absolute right-3 -top-3">Once, for the moment that matters</Tag>}
      </Course>
      {choosing && (
        <Toggles<When>
          label="When the paper flies"
          options={[
            { id: 'every', label: 'At every kilometre' },
            { id: 'never', label: 'Never' },
            { id: 'finish', label: 'Only at the finish' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'finish') pass('finish');
            else if (next === 'never') setHint('Four hours of running and a personal best. Nothing at all?');
            else setHint('By kilometre 30 nobody looks up any more. And what is left for the finish?');
          }}
        />
      )}
      {beat === 'amount' && (
        <Slider
          label="How much paper"
          value={amount}
          min={0}
          max={300}
          step={10}
          readout={`${amount} pieces`}
          onChange={(next) => {
            setAmount(next);
            if (next >= 30 && next <= 90) pass('amount');
            else if (next < 30) setHint(next === 0 ? 'Nothing happens. A personal best deserves more.' : 'A few scraps. It looks like a mistake.');
            else setHint('You can’t read your own time under all that paper.');
          }}
        />
      )}
      {(choosing || beat === 'amount') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const confettiLesson: Lesson = {
  slug: 'confetti',
  Stage: ConfettiStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'The race app throws paper in the air. A lot.',
      detail: 'Choose the moment that deserves a celebration.',
      replies: {
        finish: 'Saved for the finish, it means something. Celebrate everything, and you celebrate nothing.',
        shown: 'Only at the finish. Saved for the one moment that matters, it still means something.',
      },
    },
    {
      id: 'amount',
      step: 'Amount',
      kind: 'task',
      say: 'The finish shower buries the very thing it celebrates.',
      detail: 'Set an amount that feels like a party and still lets you read your time.',
      replies: {
        amount: 'A burst you notice, falling around your time instead of over it. Then it’s gone.',
        shown: 'Around 60 pieces is a party that still lets you read your time.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which moment earns a shower of paper?',
      options: [
        { label: 'Finishing something big for the first time', reply: 'Yes. A first sale, a finished course, a goal reached: rare and personal.' },
        { label: 'Saving a setting', reply: 'A small tick says “saved”. A party for every save soon becomes noise.' },
        { label: 'A payment that failed', reply: 'Never celebrate a problem. Say clearly what went wrong and what to do.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called confetti.',
    plain: 'A short shower of coloured pieces that celebrates a big moment. It works when it’s rare, brief and never covers what people came to see.',
    alsoCalled: ['Celebration animation', 'Particle burst', 'Success animation'],
    seenIn: 'Finishing a course on Duolingo, closing your rings on an Apple Watch, and a first sale in Shopify.',
  },
  prompt:
    'Add a confetti burst when a user completes their first project: about 60 pieces in the brand colours, fired from both lower corners, falling for no more than 2 seconds on a canvas that ignores pointer events and sits above the page without covering the success message. Play it once per achievement, never for routine actions or errors. Keep it decorative: aria-hidden, no sound by default, and pair it with a clear text message. Under prefers-reduced-motion, skip the animation and show the message with a static illustration instead.',
};
