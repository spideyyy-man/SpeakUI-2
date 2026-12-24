import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag, stageBtn } from './kit';

type Curve = 'linear' | 'in' | 'out' | 'inout';
const CURVES: Curve[] = ['linear', 'in', 'out', 'inout'];
const BEZIER: Record<Curve, [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  in: [0.55, 0, 1, 0.45],
  out: [0.23, 1, 0.32, 1],
  inout: [0.65, 0, 0.35, 1],
};
/** Plain names until the Name step; the CSS names appear as tags afterwards. */
const PLAIN: Record<Curve, string> = {
  linear: 'Steady',
  in: 'Slow start',
  out: 'Fast start, soft landing',
  inout: 'Slow at both ends',
};
const CSS_NAME: Record<Curve, string> = { linear: 'linear', in: 'ease-in', out: 'ease-out', inout: 'ease-in-out' };
const HINT: Partial<Record<Curve, string>> = {
  linear: 'Steady: it moves at one speed and stops dead at the end.',
  in: 'Slow start: the menu feels late, as if it had to think before moving.',
};
// Slower than a real interface so the difference is easy to feel.
const DURATION = 0.9;

const path = ([x1, y1, x2, y2]: [number, number, number, number]) =>
  `M0 100 C ${x1 * 100} ${100 - y1 * 100}, ${x2 * 100} ${100 - y2 * 100}, 100 0`;

/** A phone whose menu slides in with the given curve. Changing `run` replays it. */
function Phone({ curve, run, caption }: { curve: Curve; run: number; caption?: string }) {
  return (
    <figure className="m-0 flex flex-col items-center gap-3">
      <div
        role="img"
        aria-label={`A phone whose menu slides in from the right${caption ? `: ${caption}` : ''}`}
        className="relative w-[128px] h-[208px] sm:w-[156px] sm:h-[252px] rounded-[22px] border-[5px] border-[#333333] bg-[#F7F7F2] overflow-hidden shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
      >
        <div aria-hidden="true" className="p-3 space-y-2">
          <div className="h-2.5 w-1/2 bg-[#101010]" />
          <div className="h-12 bg-[#E8E8E2]" />
          <div className="h-2 w-full bg-[#E8E8E2]" />
          <div className="h-2 w-4/5 bg-[#E8E8E2]" />
          <div className="h-2 w-2/3 bg-[#E8E8E2]" />
        </div>
        <motion.div
          key={run}
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[72%] bg-[#101010] p-3 pt-4 space-y-2.5"
          initial={{ x: '105%' }}
          animate={{ x: '0%' }}
          transition={{ duration: DURATION, ease: BEZIER[curve], delay: 0.35 }}
        >
          <div className="h-2 w-3/4 bg-[#F5E642]" />
          <div className="h-2 w-2/3 bg-[#F7F7F2]/70" />
          <div className="h-2 w-4/5 bg-[#F7F7F2]/70" />
          <div className="h-2 w-1/2 bg-[#F7F7F2]/70" />
        </motion.div>
      </div>
      {caption && <figcaption className="text-sm text-[#E8E8E2] text-center">{caption}</figcaption>}
    </figure>
  );
}

/** The same motion drawn as distance over time; the dot rides the curve (time runs steadily left to right). */
function Graph({ curve, run, reducedMotion, caption }: { curve: Curve; run: number; reducedMotion: boolean; caption?: string }) {
  return (
    <figure className="m-0 flex flex-col items-center gap-3">
      <div className="relative w-[132px] h-[132px] sm:w-[168px] sm:h-[168px] border-l-2 border-b-2 border-[#F7F7F2]/60">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
          <path d={path(BEZIER[curve])} fill="none" stroke="#F5E642" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {reducedMotion ? (
          <span className="absolute -right-2 -top-2 w-4 h-4 bg-[#F5E642] border-2 border-[#101010]" aria-hidden="true" />
        ) : (
          <motion.span
            key={run}
            aria-hidden="true"
            className="absolute w-4 h-4 -ml-2 -mb-2 bg-[#F5E642] border-2 border-[#101010]"
            initial={{ left: '0%', bottom: '0%' }}
            animate={{ left: '100%', bottom: '100%' }}
            transition={{
              left: { duration: DURATION, ease: 'linear', delay: 0.35 },
              bottom: { duration: DURATION, ease: BEZIER[curve], delay: 0.35 },
            }}
          />
        )}
        <span className="absolute -left-1 -top-6 font-mono text-[10px] uppercase tracking-wider text-[#A5A59D]">Distance</span>
        <span className="absolute right-0 -bottom-6 font-mono text-[10px] uppercase tracking-wider text-[#A5A59D]">Time</span>
      </div>
      {caption && <figcaption className="mt-4 text-sm text-[#E8E8E2] text-center">{caption}</figcaption>}
    </figure>
  );
}

function MiniCurve({ curve }: { curve: Curve }) {
  return (
    <svg viewBox="-6 -6 112 112" className="w-10 h-10" aria-hidden="true">
      <path d="M0 0 V100 H100" fill="none" stroke="#A5A59D" strokeWidth="4" />
      <path d={path(BEZIER[curve])} fill="none" stroke="#F5E642" strokeWidth="8" />
    </svg>
  );
}

function EasingStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [run, setRun] = useState(0);
  const [curve, setCurve] = useState<Curve>('linear');
  const [hint, setHint] = useState('');
  const replay = () => setRun((r) => r + 1);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'under') {
      replay();
      done('shown');
    } else if (beat === 'try') {
      setCurve('out');
      setHint('');
      replay();
      done('shown');
    }
  }, [showMe, beat, done]);

  // Each new step starts with a fresh run so the learner sees the motion again.
  useEffect(replay, [beat]);

  const pick = (c: Curve) => {
    setCurve(c);
    replay();
    if (beat !== 'try') return;
    setHint(HINT[c] ?? '');
    if (c === 'out' || c === 'inout') done(c);
  };

  const playBtn = (label: string, onPlay = replay) => (
    <button type="button" onClick={onPlay} className={stageBtn}>
      <Play className="w-4 h-4" />
      {label}
    </button>
  );
  const reducedNote = reducedMotion && (
    <p className="m-0 text-sm text-[#E8E8E2] text-center max-w-[44ch]">
      Movement is reduced on your device, so the menus appear without sliding. The lines still show how each one would move.
    </p>
  );

  if (beat === 'notice') {
    return (
      <div className="w-full max-w-[520px] flex flex-col items-center gap-6 xl:[zoom:1.2]">
        <div className="flex justify-center gap-6 sm:gap-14">
          <Phone curve="linear" run={run} caption="Left" />
          <Phone curve="out" run={run} caption="Right" />
        </div>
        {playBtn('Play again')}
        {reducedNote}
      </div>
    );
  }

  if (beat === 'under') {
    return (
      <div className="w-full max-w-[560px] flex flex-col items-center gap-8 xl:[zoom:1.2]">
        <div className="flex justify-center gap-10 sm:gap-16 pt-6">
          <Graph curve="linear" run={run} reducedMotion={reducedMotion} caption="Left menu" />
          <Graph curve="out" run={run} reducedMotion={reducedMotion} caption="Right menu" />
        </div>
        {playBtn('Play', () => {
          replay();
          done('played');
        })}
        {reducedNote}
      </div>
    );
  }

  // try, and the steps after it: one phone, its line, and the four shapes to choose from
  const shown: Curve = beat === 'try' ? curve : curve === 'linear' || curve === 'in' ? 'out' : curve;
  return (
    <div className="w-full max-w-[640px] flex flex-col items-center gap-7">
      <div className="flex items-center justify-center gap-8 sm:gap-14 pt-4">
        <Phone curve={shown} run={run} />
        <Graph curve={shown} run={run} reducedMotion={reducedMotion} />
      </div>
      <div role="group" aria-label="Motion shapes" className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
        {CURVES.map((c) => (
          <div key={c} className="relative flex flex-col items-center">
            <button
              type="button"
              aria-pressed={shown === c}
              onClick={() => pick(c)}
              className={`w-full flex flex-col items-center gap-1.5 px-2 py-2.5 border-2 transition-colors ${
                shown === c ? 'border-[#F5E642] bg-[#F5E642]/10' : 'border-[#F7F7F2]/25 hover:border-[#F7F7F2]'
              }`}
            >
              <MiniCurve curve={c} />
              <span className="text-xs font-semibold text-[#F7F7F2] leading-tight text-center">{PLAIN[c]}</span>
            </button>
            {named && <Tag className="mt-2 font-mono">{CSS_NAME[c]}</Tag>}
          </div>
        ))}
      </div>
      {beat === 'try' && (
        <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center text-[#F5E642] font-semibold">
          {hint}
        </p>
      )}
      {reducedNote}
    </div>
  );
}

export const easingCurvesLesson: Lesson = {
  slug: 'easing-curves',
  Stage: EasingStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'choice',
      say: 'Two menus slide in. Which one feels more natural?',
      detail: 'They take exactly the same time. Press Play again as often as you like.',
      options: [
        {
          label: 'The left one',
          reply: 'Most people pick the right one. The left menu moves at one speed and stops dead, like a machine. The right one starts fast and slows into place.',
        },
        {
          label: 'The right one',
          reply: 'Most people agree. The right menu starts fast and slows down as it arrives, the way a real object comes to rest. The left one stops dead.',
        },
        {
          label: 'They feel the same',
          reply: 'They do take the same time. Watch the very end: the left menu stops dead, while the right one glides the last bit into place.',
        },
      ],
    },
    {
      id: 'under',
      step: 'See it',
      kind: 'task',
      say: 'Here is what you felt, drawn as a line.',
      detail: 'Press Play and watch both dots. Up means further along the way; left to right is time passing.',
      replies: {
        played:
          'The straight line climbs at one steady rate. The curve shoots up early and flattens out at the end: fast start, soft landing. The shape of that line is what you were feeling.',
        shown:
          'The straight line climbs at one steady rate. The curve shoots up early and flattens out at the end: fast start, soft landing.',
      },
    },
    {
      id: 'try',
      step: 'Try it',
      kind: 'task',
      say: 'Your turn. Pick the motion for this menu.',
      detail: 'Tap each shape to preview it, and keep the one that feels right for something arriving on screen.',
      replies: {
        out: 'Fast start, soft landing. The menu answers the instant you tap and settles gently. That is the shape most interfaces use for things arriving.',
        inout:
          'Slow at both ends feels smooth, and it suits something travelling from one spot to another. For something arriving, a fast start feels quicker to respond.',
        shown: 'Fast start, soft landing: the menu answers the instant you tap and settles gently.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an easing curve.',
    plain:
      'The shape of an animation’s speed over time: whether it starts fast, starts slow, or keeps one pace. The same move with a different curve feels completely different.',
    alsoCalled: ['Easing function', 'Timing function', 'Cubic bézier curve', 'Ease-out, ease-in, ease-in-out'],
    seenIn: 'Every menu, drawer, toggle and page change. Even “no easing” is a curve: linear.',
  },
  prompt:
    'Animate menus and panels that enter the screen with an ease-out curve, cubic-bezier(0.23, 1, 0.32, 1), over about 250ms. Use ease-in-out for elements moving from one place to another on screen, and keep linear easing for spinners and progress bars.',
};
