import { useEffect, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { MOTION_EASE, MOTION_TOKENS } from '@/lib/motion';
import type { Lesson, StageProps } from './types';
import { Tag, stageBtn } from './kit';

const PEOPLE: Array<[string, string, string]> = [
  ['M', 'Mina', 'liked your photo'],
  ['J', 'Jo', 'sent you a file'],
  ['S', 'Sam', 'commented “love this”'],
  ['A', 'Ari', 'started following you'],
  ['K', 'Kit', 'mentioned you'],
];
const ROW_MS = 280;
const total = (gap: number) => (PEOPLE.length - 1) * gap + ROW_MS;

function verdict(gap: number): string {
  if (gap < 20) return 'A flash: everything lands together.';
  if (gap <= 80) return 'Smooth: a quick wave.';
  if (gap <= 130) return 'Getting slow: you can feel the wait.';
  return `Too slow: the last row waits ${(PEOPLE.length - 1) * gap} ms before it even starts.`;
}

/** A phone's lock screen whose notifications land `gap` ms apart. Changing `run` replays it. */
function Feed({ gap, run, compact = false, label }: { gap: number; run: number; compact?: boolean; label?: string }) {
  return (
    <figure className="m-0 w-full flex flex-col items-center">
      {label && <figcaption className="mb-3 text-sm font-semibold">{label}</figcaption>}
      <div className={`w-full ${compact ? 'max-w-[210px] p-1.5 rounded-[26px]' : 'max-w-[300px] p-2 rounded-[40px]'} bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10 shadow-[0_40px_80px_-36px_rgba(0,0,0,0.95)]`}>
        <div
          className={`relative overflow-hidden ${compact ? 'rounded-[20px] px-2 pt-6 pb-4' : 'rounded-[32px] px-3 pt-10 pb-7'}`}
          style={{
            background:
              'radial-gradient(circle at 88% 9%, rgba(245,230,66,0.9) 0 5%, rgba(245,230,66,0.16) 6% 14%, transparent 15%), linear-gradient(180deg, #333333 0%, #1C1C1A 58%, #101010 100%)',
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-1/3 text-[#101010]">
            <path d="M0 70 Q60 30 120 62 T240 52 T300 60 V120 H0Z" fill="currentColor" opacity="0.7" />
            <path d="M0 92 Q80 64 160 88 T300 80 V120 H0Z" fill="currentColor" />
          </svg>
          <div aria-hidden="true" className="relative text-center text-[#F7F7F2]">
            <p className={`m-0 font-semibold ${compact ? 'text-[9px]' : 'text-xs'}`}>Thursday 18 December</p>
            <p className={`m-0 font-display font-bold leading-none tracking-[-0.03em] ${compact ? 'text-[38px] mt-0.5' : 'text-[64px] mt-1'}`}>9:41</p>
          </div>
          <ul key={run} className={`relative m-0 p-0 list-none ${compact ? 'mt-4 space-y-1' : 'mt-7 space-y-1.5'}`}>
            {PEOPLE.map(([initial, name, text], i) => (
              <motion.li
                key={name}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: ROW_MS / 1000, delay: (i * gap) / 1000, ease: MOTION_EASE.settle }}
                className={`flex items-center bg-[#F7F7F2]/90 text-[#101010] backdrop-blur ${compact ? 'gap-1.5 p-1.5 rounded-[10px]' : 'gap-2.5 p-2.5 rounded-2xl'}`}
              >
                <span
                  className={`rounded-full bg-[#101010] text-[#F5E642] font-bold inline-flex items-center justify-center shrink-0 ${compact ? 'w-5 h-5 text-[9px]' : 'w-8 h-8 text-xs'}`}
                >
                  {initial}
                </span>
                {compact ? (
                  <span aria-hidden="true" className="h-1.5 flex-1 bg-[#A5A59D]" />
                ) : (
                  <>
                    <span className="min-w-0 flex-1 text-xs sm:text-sm leading-snug truncate">
                      <strong>{name}</strong> {text}
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-[10px] text-[#333333]">now</span>
                  </>
                )}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}

/** One bar per row, placed at the moment it starts: the stagger drawn as a staircase. */
function Staircase({ gap, run, playhead, tag }: { gap: number; run: number; playhead: boolean; tag?: string }) {
  const scale = Math.max(600, Math.ceil(total(gap) / 100) * 100);
  return (
    <figure className="m-0 w-full p-4 sm:p-5 bg-[#1C1C1A] border border-[#333333] rounded-lg">
      <figcaption className="mb-3 flex items-center justify-between gap-3 text-sm font-semibold">
        <span>
          <span aria-hidden="true" className="block font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-[#A5A59D]">Timeline · lock screen</span>
          When each row starts
        </span>
        {tag && <Tag>{tag}</Tag>}
      </figcaption>
      <div
        role="img"
        aria-label={`Each row starts ${gap} milliseconds after the one above; the whole list takes ${total(gap)} milliseconds.`}
        className="relative ml-11 space-y-1.5"
      >
        {PEOPLE.map(([, name], i) => (
          <div key={name} className="relative h-5 sm:h-6 bg-[#F7F7F2]/10">
            <span aria-hidden="true" className="absolute right-full mr-2 top-1/2 -translate-y-1/2 text-[11px] text-[#A5A59D]">{name}</span>
            <motion.div
              className="absolute inset-y-0 bg-[#F5E642]"
              initial={false}
              animate={{ left: `${((i * gap) / scale) * 100}%`, width: `${(ROW_MS / scale) * 100}%` }}
              transition={MOTION_TOKENS.settle}
            />
          </div>
        ))}
        {playhead && (
          <motion.div
            key={run}
            aria-hidden="true"
            className="absolute -top-1 -bottom-1 w-0.5 bg-[#F7F7F2]"
            initial={{ left: '0%', opacity: 1 }}
            animate={{ left: '100%', opacity: [1, 1, 0] }}
            transition={{ duration: scale / 1000, ease: 'linear' }}
          />
        )}
      </div>
      <div className="mt-1.5 ml-11 flex justify-between font-mono text-[11px] text-[#A5A59D] tabular-nums">
        <span>0 ms</span>
        <span>{scale} ms</span>
      </div>
      <p className="m-0 mt-2 text-sm">
        Whole list: <span className="font-mono tabular-nums">{total(gap)} ms</span>
      </p>
    </figure>
  );
}

function StaggerStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [run, setRun] = useState(0);
  const [gap, setGap] = useState(0);
  const replay = () => setRun((r) => r + 1);
  const smoothNote = (g: number) =>
    `Each row now starts ${g} ms after the one above, and the whole list finishes in ${total(g)} ms.`;

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'compare') {
      replay();
      done('shown');
    } else if (beat === 'try') {
      setGap(40);
      done('shown', smoothNote(40));
    }
  }, [showMe, beat, done]);

  // While tuning, replay shortly after the slider settles so the learner sees each setting.
  useEffect(() => {
    if (beat !== 'try') return;
    const t = window.setTimeout(replay, 250);
    return () => window.clearTimeout(t);
  }, [gap, beat]);

  const playAgain = (
    <button type="button" onClick={replay} className={stageBtn}>
      <Play className="w-4 h-4" />
      Play again
    </button>
  );
  const reducedNote = reducedMotion && (
    <p className="m-0 text-sm text-[#E8E8E2] text-center max-w-[40ch]">
      Movement is reduced on your device, so the rows only fade in. The timing is the same.
    </p>
  );

  if (beat === 'compare') {
    return (
      <div className="w-full max-w-[720px] flex flex-col items-center gap-6">
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-8">
          <Feed gap={0} run={run} compact label="All at once" />
          <Feed gap={45} run={run} compact label="One after another" />
        </div>
        <button
          type="button"
          onClick={() => {
            replay();
            done('played');
          }}
          className={stageBtn}
        >
          <Play className="w-4 h-4" />
          Play both
        </button>
        {reducedNote}
      </div>
    );
  }

  if (beat === 'notice' || beat === 'use' || beat === 'save') {
    return (
      <div className="w-full max-w-[380px] flex flex-col items-center gap-6">
        <Feed gap={45} run={run} />
        {playAgain}
        {reducedNote}
      </div>
    );
  }

  const tuning = beat === 'try';
  const shownGap = tuning ? gap : 45;
  const pct = (gap / 200) * 100;

  return (
    <div className="w-full max-w-[880px] grid grid-cols-1 md:grid-cols-2 gap-7 md:gap-12 items-start">
      <Feed gap={shownGap} run={run} />
      <div className="space-y-6">
        <Staircase
          gap={shownGap}
          run={run}
          playhead={!reducedMotion}
          tag={beat === 'name' ? `Each row waits ${shownGap} ms` : undefined}
        />
        {tuning && (
          <div className="space-y-2">
            <label htmlFor="stagger-gap" className="flex items-baseline justify-between gap-3 text-sm font-semibold">
              Gap between rows
              <span className="font-mono tabular-nums text-base">{gap} ms</span>
            </label>
            <input
              id="stagger-gap"
              type="range"
              min={0}
              max={200}
              step={5}
              value={gap}
              style={{ '--range-progress': `${pct}%` } as CSSProperties}
              onChange={(e) => {
                const g = Number(e.target.value);
                setGap(g);
                if (g >= 20 && g <= 80) done('smooth', smoothNote(g));
              }}
              className="w-full"
            />
            <p aria-live="polite" className="m-0 font-semibold text-[#F5E642]">
              {verdict(gap)}
            </p>
          </div>
        )}
        {playAgain}
        {reducedNote}
      </div>
    </div>
  );
}

export const staggeredChoreographyLesson: Lesson = {
  slug: 'staggered-animation',
  Stage: StaggerStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'choice',
      say: 'Watch this list arrive. Did everything appear at once?',
      detail: 'Press Play again as often as you like.',
      options: [
        {
          label: 'One after another',
          reply: 'Right. Each row waited a tiny moment for the one above it, and the whole thing still took under half a second.',
        },
        {
          label: 'All at once',
          reply: 'Look again: each row starts a moment after the one above it. It’s fast, so it can feel like one movement.',
        },
        {
          label: 'I couldn’t tell',
          reply: 'That’s normal, it’s quick. Each row starts 45 milliseconds after the one above. Your eye feels the flow even when it can’t count it.',
        },
      ],
    },
    {
      id: 'compare',
      step: 'Compare',
      kind: 'task',
      say: 'Same list, two ways.',
      detail: 'Press “Play both” and watch the two lists side by side.',
      replies: {
        played: 'All at once lands like a flash. One after another gives your eye a direction to follow, top to bottom.',
        shown: 'All at once lands like a flash. One after another gives your eye a direction to follow, top to bottom.',
      },
    },
    {
      id: 'under',
      step: 'Underneath',
      kind: 'next',
      say: 'Here’s what’s happening underneath.',
      detail: 'Each yellow bar is one row. Every row starts a little later than the one above it. That staircase is the whole trick.',
    },
    {
      id: 'try',
      step: 'Try it',
      kind: 'task',
      say: 'Your turn: set the gap between rows.',
      detail: 'Drag the slider until the list feels smooth: not a flash, and not a wait.',
      replies: {
        smooth: 'That’s the sweet spot: fast enough that nobody waits, slow enough to read as a wave.',
        shown: 'A gap of about 40 ms is the sweet spot: fast enough that nobody waits, slow enough to read as a wave.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a staggered animation.',
    plain:
      'Starting each item’s animation a few milliseconds after the one before, so a group arrives as one smooth wave instead of all at once.',
    alsoCalled: ['Stagger', 'Cascade', 'Staggered entrance'],
    seenIn: 'Search results, notification lists, menus opening, and dashboards loading.',
  },
  prompt:
    'Animate the list items in one after another: each fades in and moves up 12px over 260ms, with a 40ms delay between items, top to bottom, so the whole list finishes in under half a second. Skip the movement when the user prefers reduced motion.',
};
