import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useTransform, type Transition } from 'framer-motion';
import { Package, Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, stageBtn } from './kit';

const CLOCK: Transition = { type: 'tween', duration: 0.45, ease: 'easeInOut' };
const SPRUNG: Transition = { type: 'spring', stiffness: 500, damping: 32 };

/** Position over time of a unit spring released from 0 toward 1 (mass 1), sampled at 240 Hz. */
function simulate(k: number, c: number, seconds: number) {
  const dt = 1 / 240;
  const pts: number[] = [];
  let x = 0;
  let v = 0;
  for (let t = 0; t <= seconds; t += dt) {
    v += (k * (1 - x) - c * v) * dt;
    x += v * dt;
    pts.push(x);
  }
  return pts;
}
function feel(k: number, c: number) {
  const pts = simulate(k, c, 3);
  const overshoot = Math.max(0, Math.max(...pts) - 1);
  let last = 0;
  pts.forEach((x, i) => {
    if (Math.abs(x - 1) > 0.02) last = i;
  });
  return { overshoot, settle: last / 240 };
}
function tuneHint(k: number, c: number) {
  const { overshoot, settle } = feel(k, c);
  if (overshoot > 0.15) return 'It wobbles like jelly before it settles.';
  if (overshoot < 0.02) return settle > 0.7 ? 'No bounce at all, and it creeps into place.' : 'Quick, but dead: give it a hint of bounce.';
  if (settle > 0.7) return 'Right amount of bounce, but it takes too long to come to rest.';
  return '';
}

function Trace({ k, c }: { k: number; c: number }) {
  const pts = useMemo(() => simulate(k, c, 1.2), [k, c]);
  const W = 300;
  const H = 120;
  const y = (v: number) => H - 10 - ((v + 0.1) / 1.7) * (H - 20);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * W).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[300px] h-auto" role="img" aria-label="How the drawer moves over 1.2 seconds">
      <line x1="0" x2={W} y1={y(1)} y2={y(1)} stroke="#F5E642" strokeDasharray="4 4" strokeWidth="1.5" />
      <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#333333" strokeWidth="1" />
      <path d={d} fill="none" stroke="#F7F7F2" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** A workshop pegboard: each step's demo is a small machine mounted on it, with its own bench plate. */
function Bench({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[640px] px-5 sm:px-10 pt-14 pb-8 bg-[#1C1C1A] border-2 border-[#333333]"
      style={{ backgroundImage: 'radial-gradient(circle, #101010 0 2.5px, transparent 3px)', backgroundSize: '22px 22px', backgroundPosition: '11px 11px' }}
    >
      <p aria-hidden="true" className="absolute left-4 top-3.5 m-0 px-2 py-1 bg-[#333333] font-mono text-[10px] uppercase tracking-[0.16em] text-[#E8E8E2]">
        {label}
      </p>
      {children}
    </div>
  );
}

const Screw = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`absolute w-2.5 h-2.5 rounded-full bg-[#A5A59D] ${className}`}>
    <span className="absolute left-0.5 right-0.5 top-1/2 h-px -translate-y-1/2 rotate-45 bg-[#333333]" />
  </span>
);

function Switch({ label, on, onToggle, transition }: { label: string; on: boolean; onToggle: () => void; transition: Transition }) {
  return (
    <div className="relative flex flex-col items-center gap-3 px-6 pt-6 pb-4 bg-[#333333] rounded-[6px] shadow-[inset_0_1px_0_rgba(247,247,242,0.12),0_10px_24px_-12px_rgba(0,0,0,0.9)]">
      <Screw className="left-2 top-2" />
      <Screw className="right-2 top-2" />
      <Screw className="left-2 bottom-2" />
      <Screw className="right-2 bottom-2" />
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onToggle}
        className="relative w-[164px] h-[60px] border-2 border-[#F7F7F2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]/60"
      >
        <motion.span aria-hidden="true" initial={false} animate={{ x: on ? 104 : 4 }} transition={transition} className="absolute left-0 top-1 w-12 h-12 bg-[#F5E642]" />
      </button>
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#E8E8E2]">{label}</span>
    </div>
  );
}

const DRAWER = 112;
const REST = 28;

/** A drawer pushed home by a coil fixed to the cabinet's back wall; the coil stretches and squeezes with it. */
function Drawer({ k, c, drop }: { k: number; c: number; drop: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0);
  const x = useMotionValue(0);
  // The coil runs from the back wall to the drawer's back, wherever the drawer is.
  const coil = useTransform(x, (v) => Math.max(4, REST + v));

  useLayoutEffect(() => {
    const measure = () => setMax(Math.max(0, (ref.current?.clientWidth ?? 0) - DRAWER - REST - 8));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Each drop releases the drawer from the back wall with the tension and friction set at that moment.
  useEffect(() => {
    if (!max) return;
    x.set(0);
    const run = animate(x, max, { type: 'spring', stiffness: k, damping: c, mass: 1 });
    return () => run.stop();
  }, [drop, max]);

  return (
    <div ref={ref} className="relative w-full h-[84px] bg-[#141413] border-2 border-[#333333]">
      <span aria-hidden="true" className="absolute left-0 inset-y-0 w-2 bg-[#A5A59D]" />
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className="absolute left-2 top-1/2 h-6 -translate-y-1/2"
        style={{ width: coil }}
      >
        <polyline
          points={Array.from({ length: 21 }, (_, i) => `${i * 10},${i % 2 ? 2 : 18}`).join(' ')}
          fill="none"
          stroke="#A5A59D"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
      <span aria-hidden="true" className="absolute right-1 top-1/2 -translate-y-1/2 w-[112px] h-[60px] border-2 border-dashed border-[#F5E642]" />
      <motion.div style={{ x }} className="absolute top-1/2 -translate-y-1/2" initial={false}>
        <span
          className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-1.5 w-[112px] h-[60px] bg-[#F7F7F2] text-[#101010] text-sm font-semibold"
          style={{ left: REST + 8 }}
        >
          <span aria-hidden="true" className="w-8 h-1.5 rounded-full bg-[#101010]" />
          Drawer
        </span>
      </motion.div>
    </div>
  );
}

const CARD = 96;
function ThrowTrack({ onLand, onMiss, solve }: { onLand: () => void; onMiss: () => void; solve: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [max, setMax] = useState(0);

  useLayoutEffect(() => {
    const measure = () => setMax(Math.max(0, (trackRef.current?.clientWidth ?? 0) - CARD - 12));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Wherever it's let go, it carries its speed into the settle.
  const settle = (to: number, velocity: number) => {
    animate(x, to, { type: 'spring', stiffness: 320, damping: 26, velocity });
    if (to > 0) onLand();
    else onMiss();
  };

  // Only a new "Show me" throws it; a resize alone must not.
  useEffect(() => {
    if (solve) settle(max, 1800);
  }, [solve]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    settle(e.key === 'ArrowRight' ? max : 0, e.key === 'ArrowRight' ? 1600 : -1600);
  };

  return (
    <div
      ref={trackRef}
      className="relative w-full h-[112px] border-y-4 border-[#A5A59D] bg-[repeating-linear-gradient(90deg,#333333_0_12px,#1C1C1A_12px_16px)]"
    >
      <span aria-hidden="true" className="absolute right-[4px] top-[6px] bottom-[6px] w-[96px] border-2 border-[#F5E642] flex items-end justify-center pb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5E642]">
        Tray
      </span>
      <motion.button
        type="button"
        drag="x"
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.08}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={(_, info) => {
          const projected = x.get() + info.velocity.x * 0.25;
          settle(projected > max / 2 ? max : 0, info.velocity.x);
        }}
        onKeyDown={onKey}
        aria-label="Parcel. Drag and let go, or press the right arrow."
        className="absolute left-[4px] top-[6px] w-[96px] h-[96px] bg-[#F7F7F2] text-[#101010] flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing touch-none outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
      >
        <Package className="w-6 h-6" aria-hidden="true" />
        <span className="text-xs font-semibold">Parcel</span>
      </motion.button>
    </div>
  );
}

function SpringStage({ beat, done, showMe }: StageProps) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [k, setK] = useState(170);
  const [c, setC] = useState(6);
  const [drop, setDrop] = useState(0);
  const [hint, setHint] = useState('');
  const tuned = useRef(false);
  const landed = useRef(false);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'tune') {
      setK(300);
      setC(22);
      setDrop((n) => n + 1);
      tuned.current = true;
      setHint('');
      done('shown');
    }
    // 'throw' is solved by the track itself, through `solve`
  }, [showMe, beat, done]);

  const tune = (nk: number, nc: number) => {
    setK(nk);
    setC(nc);
    const h = tuneHint(nk, nc);
    setHint(h);
    if (!h && !tuned.current) {
      tuned.current = true;
      setDrop((n) => n + 1);
      done('tuned');
    }
  };

  if (beat === 'flick') {
    return (
      <Bench label="Bench 1 · Two switches">
        <div className="w-full flex flex-col items-center gap-6">
          <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
            <Switch label="First" on={a} onToggle={() => setA((v) => !v)} transition={CLOCK} />
            <Switch label="Second" on={b} onToggle={() => setB((v) => !v)} transition={SPRUNG} />
          </div>
          <p className="m-0 text-sm text-[#E8E8E2] text-center max-w-[40ch]">Tap each one several times, fast, changing your mind halfway.</p>
        </div>
      </Bench>
    );
  }

  if (beat === 'throw') {
    return (
      <Bench label="Bench 3 · Sorting table">
      <div className="w-full flex flex-col items-center gap-5">
        <ThrowTrack
          solve={showMe}
          onLand={() => {
            setHint('');
            if (landed.current) return;
            landed.current = true;
            done(showMe ? 'shown' : 'thrown');
          }}
          onMiss={() => setHint('It slid back. Throw it harder, or carry it further before letting go.')}
        />
        <Hint>{hint}</Hint>
      </div>
      </Bench>
    );
  }

  // tune, and the name steps
  const kk = named ? 300 : k;
  const cc = named ? 22 : c;
  return (
    <Bench label="Bench 2 · Return drawer">
      <div className="w-full flex flex-col items-center gap-5">
        <Drawer k={kk} c={cc} drop={drop} />
      <div className="relative w-full flex justify-center">
        <Trace k={kk} c={cc} />
        {named && (
          <>
            <Tag className="absolute left-0 top-0">Tension {kk}</Tag>
            <Tag className="absolute right-0 top-0">Friction {cc}</Tag>
          </>
        )}
      </div>
      {beat === 'tune' && (
        <>
          <button type="button" onClick={() => setDrop((n) => n + 1)} className={stageBtn}>
            <Play className="w-4 h-4" aria-hidden="true" />
            Play again
          </button>
          <Slider label="Tension" value={k} min={50} max={600} step={10} readout={String(k)} onChange={(v) => tune(v, c)} />
          <Slider label="Friction" value={c} min={2} max={60} readout={String(c)} onChange={(v) => tune(k, v)} />
          <Hint>{hint}</Hint>
        </>
      )}
      </div>
    </Bench>
  );
}

export const springPhysicsLesson: Lesson = {
  slug: 'spring-physics',
  Stage: SpringStage,
  beats: [
    {
      id: 'flick',
      step: 'Flick',
      kind: 'choice',
      say: 'Two switches. Which one keeps up with you?',
      detail: 'Tap each several times, fast, and change your mind halfway through.',
      options: [
        {
          label: 'The first',
          reply:
            'Most people find the first one lags. Each tap restarts a fixed 0.45-second move from a standstill, so changing your mind halfway feels like wading.',
        },
        {
          label: 'The second',
          reply:
            'It turns around mid-move without stopping first. It isn’t timed: it’s pulled toward its new spot, keeping whatever speed it already had.',
        },
        {
          label: 'They feel the same',
          reply:
            'Try changing your mind halfway: the first restarts a fixed 0.45-second move from a standstill; the second turns around without stopping.',
        },
      ],
    },
    {
      id: 'tune',
      step: 'Tune',
      kind: 'task',
      say: 'This drawer wobbles. Calm it down.',
      detail: 'Adjust Tension and Friction until it arrives quickly with one small overshoot. The line shows its path over time.',
      replies: {
        tuned:
          'Tension is how hard it’s pulled toward its spot; friction is what calms it. Together they decide the speed and the bounce, so there’s no duration to set.',
        shown: 'About 300 tension and 22 friction: it arrives fast, overshoots a touch and settles. There’s no duration to set.',
      },
    },
    {
      id: 'throw',
      step: 'Throw',
      kind: 'task',
      say: 'Throw the parcel into the tray.',
      detail: 'Drag it and let go mid-swing. (Keyboard: focus it and press the right arrow.)',
      replies: {
        thrown:
          'It left your hand at the speed you threw it and slowed into place. Because it starts from the speed it already has, a fast flick lands fast and a gentle push drifts.',
        shown: 'It keeps the speed it was thrown with and slows into place, so a fast flick lands fast and a gentle push drifts.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called spring animation.',
    plain:
      'Motion that behaves like a weight on a spring instead of following a clock: you set how hard it pulls (tension) and how much it’s calmed (friction). It can change direction mid-move and carries the speed of your gesture.',
    alsoCalled: ['Spring physics', 'Physics-based motion', 'Damped spring', 'Interruptible animation'],
    seenIn: 'iPhone sheets and app switching, toggles and drawers in Framer and Linear, and anything you can drag and throw.',
  },
  prompt:
    'Animate toggles, drawers, sheets and draggable elements with springs instead of fixed durations, e.g. Framer Motion transition={{ type: "spring", stiffness: 300, damping: 22 }} (or a damping ratio around 0.6–0.8), so they can be interrupted mid-move and keep their velocity. On drag end, pass the gesture velocity into the spring and project the release point to choose the resting position. Use a little overshoot for playful UI and none for dense tools, and fall back to an instant change when prefers-reduced-motion is set.',
};
