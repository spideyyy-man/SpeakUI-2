import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Mode = 'still' | 'lean';
/** How near, in px from the button's centre, the pointer starts to pull. */
const REACH = 150;
const spring = { type: 'spring', stiffness: 260, damping: 16, mass: 0.6 } as const;

function Hero({ lean, pull, named, still, onNear }: { lean: boolean; pull: number; named: boolean; still: boolean; onNear: () => void }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent) => {
    const el = anchor.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2);
    const dy = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > REACH) return setOff({ x: 0, y: 0 });
    onNear();
    if (!lean || still) return;
    // Strongest halfway out, nothing at the centre or the edge of its reach, never more than `pull`.
    const k = 1 - d / REACH;
    const cap = (v: number) => Math.max(-pull, Math.min(pull, v * 0.35 * k * 2));
    setOff({ x: cap(dx), y: cap(dy) });
  };
  return (
    <div
      onPointerMove={move}
      onPointerLeave={() => setOff({ x: 0, y: 0 })}
      className="relative w-full h-[250px] bg-[#F7F7F2] text-[#101010] p-5 flex items-center justify-between gap-4 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
    >
      <div className="min-w-0">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Harbour Films</p>
        <p className="m-0 mt-1 font-display text-[30px] font-bold leading-none">
          Showreel
          <br />
          2026
        </p>
        <p className="m-0 mt-2 text-[13px] text-[#333333]">Two minutes, eleven films.</p>
      </div>
      <span ref={anchor} className="relative shrink-0 w-[104px] h-[104px]">
        <motion.button
          type="button"
          animate={off}
          transition={spring}
          className="absolute inset-0 rounded-full bg-[#101010] text-[#F7F7F2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
        >
          <motion.span animate={{ x: off.x * 0.5, y: off.y * 0.5 }} transition={spring} className="flex flex-col items-center gap-1 text-[13px] font-semibold">
            <Play className="w-5 h-5 fill-[#F5E642] text-[#F5E642]" aria-hidden="true" />
            Play reel
          </motion.span>
        </motion.button>
      </span>
      {named && <Tag className="absolute right-4 bottom-4">Leans a few pixels, then springs back</Tag>}
    </div>
  );
}

const Sprockets = () => (
  <div aria-hidden="true" className="flex justify-between px-3 py-2">
    {Array.from({ length: 16 }, (_, i) => (
      <span key={i} className="w-3.5 h-3 rounded-[2px] bg-[#262623]" />
    ))}
  </div>
);

const STILLS = [
  'radial-gradient(circle at 70% 35%, #F5E642 0 12%, transparent 13%), linear-gradient(#333333 0 62%, #1C1C1A 62%)',
  'repeating-linear-gradient(90deg, #333333 0 10px, #262623 10px 22px), #1C1C1A',
];

/** The showreel as one frame of a 35mm strip: sprocket holes, the frames either side, edge numbers. */
function FilmStrip({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[720px] bg-[#101010] ring-1 ring-[#F7F7F2]/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95)]">
      <Sprockets />
      <div className="flex items-stretch gap-3 px-3">
        <div aria-hidden="true" className="hidden md:block w-[110px] shrink-0 opacity-60" style={{ background: STILLS[0] }} />
        <div className="flex-1 min-w-0">{children}</div>
        <div aria-hidden="true" className="hidden md:block w-[110px] shrink-0 opacity-60" style={{ background: STILLS[1] }} />
      </div>
      <div aria-hidden="true" className="flex justify-between px-4 pt-1.5 font-mono text-[9px] text-[#F5E642]/70">
        <span className="hidden md:inline">23A</span>
        <span>24 ▸</span>
        <span className="hidden md:inline">25A</span>
      </div>
      <Sprockets />
    </div>
  );
}

function MagnetStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [mode, setMode] = useState<Mode>('still');
  const [pull, setPull] = useState(8);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'where';
  // Fingers don't hover: there the button can only ever stay still.
  const noHover = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

  useEffect(() => {
    setHint('');
    if (beat === 'strength') setPull(28);
  }, [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'pull') setMode('lean');
    else if (beat === 'strength') setPull(8);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const near = () => {
    if (beat !== 'pull') return;
    if (mode === 'lean') pass('pull', reducedMotion ? 'still' : 'pulled');
    else setHint('It just sits there. Fine, but nothing answers your hand.');
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <FilmStrip>
        <Hero lean={beat === 'pull' ? mode === 'lean' : true} pull={settled ? 8 : beat === 'strength' ? pull : 8} named={named} still={reducedMotion} onNear={near} />
      </FilmStrip>
      {beat === 'pull' && (
        <Toggles
          label="When the pointer comes near, the button"
          options={[
            { id: 'still', label: 'Stays still' },
            { id: 'lean', label: 'Leans toward it' },
          ]}
          value={mode}
          onPick={(v) => {
            setMode(v);
            if (v === 'lean' && noHover) pass('pull', 'touch');
            else setHint(v === 'lean' ? 'Now move your pointer near the button.' : '');
          }}
        />
      )}
      {beat === 'strength' && (
        <Slider
          label="Pull"
          value={pull}
          min={0}
          max={40}
          readout={`${pull} px`}
          onChange={(v) => {
            setPull(v);
            if (v < 3) setHint('You can’t feel it any more.');
            else if (v > 12) setHint('It leaps so far it runs away from where you aimed. Hard to hit.');
            else pass('strength', 'subtle');
          }}
        />
      )}
      {(beat === 'pull' || beat === 'strength') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const magneticLesson: Lesson = {
  slug: 'magnetic-cursor-pull',
  Stage: MagnetStage,
  beats: [
    {
      id: 'pull',
      step: 'Pull',
      kind: 'task',
      say: 'This is the one button that matters on this page.',
      detail: 'Make it answer your pointer before you even click: choose how it behaves, then move near it.',
      replies: {
        pulled: 'It leaned toward your pointer and sprang back when you left, like it was glad to see you. The page feels touchable.',
        still: 'You’ve asked your device for less motion, so it stays put here. Elsewhere it would lean toward your pointer and spring back.',
        touch: 'With a mouse, it leans toward the pointer as you near it. Fingers don’t hover, so on this screen it rightly stays put.',
        shown: 'It leans toward the pointer as you near it and springs back when you leave, so the page feels touchable.',
      },
    },
    {
      id: 'strength',
      step: 'Strength',
      kind: 'task',
      say: 'This one pulls too hard.',
      detail: 'Set a pull you can feel that never makes the button hard to hit.',
      replies: {
        subtle: 'A few pixels is enough to feel alive while the button stays where you aim.',
        shown: 'About 8 px: enough to feel alive, while the button stays where you aim.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does this belong?',
      options: [
        { label: 'On one signature button, like the main hero action', reply: 'Yes. One button that answers your hand feels special; it’s a signature, not a system.' },
        { label: 'On every link and button', reply: 'A page where everything leans feels jittery and makes every click harder to aim. Keep it for one.' },
        { label: 'On phone screens', reply: 'Fingers don’t hover, so there’s nothing to lean toward. It’s for mouse and trackpad.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a magnetic hover.',
    plain:
      'A button that leans a few pixels toward the pointer as it comes near, then springs back when it leaves. Kept small and saved for one important button, it makes a page feel like it responds to your hand.',
    alsoCalled: ['Magnetic button', 'Cursor-aware hover', 'Pointer follow', 'Hover attraction'],
    seenIn: 'Award-winning studio and agency sites, Apple TV’s tilting posters, and the dock-style icons in creative portfolios.',
  },
  prompt:
    'Add a magnetic hover to the single signature call-to-action only: on pointermove within ~150px of the button’s resting centre (measure a non-transformed wrapper, not the moving element), translate the button toward the pointer, capped at 4–10px, and its label a little further for depth; on pointerleave spring back (stiffness ~260, damping ~16). Enable it only under @media (hover: hover) and (pointer: fine), skip it under prefers-reduced-motion, keep the hit area at its resting position, and use transform only.',
};
