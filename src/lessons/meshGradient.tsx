import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Fill = 'flat' | 'straight' | 'pools';

/** Four soft pools of colour on a near-black base; `strength` is 0–100. */
const pools = (strength: number) => {
  const a = strength / 100;
  return [
    `radial-gradient(70% 80% at 72% 30%, rgba(245,230,66,${a.toFixed(2)}) 0%, rgba(245,230,66,0) 70%)`,
    `radial-gradient(55% 60% at 8% 90%, rgba(165,165,157,${(a * 0.8).toFixed(2)}) 0%, rgba(165,165,157,0) 70%)`,
    `radial-gradient(45% 50% at 96% 96%, rgba(232,232,226,${(a * 0.55).toFixed(2)}) 0%, rgba(232,232,226,0) 70%)`,
    `radial-gradient(50% 60% at 30% 20%, rgba(51,51,51,${Math.min(1, a * 1.6).toFixed(2)}) 0%, rgba(51,51,51,0) 70%)`,
    '#101010',
  ].join(', ');
};
const BACK: Record<Exclude<Fill, 'pools'>, string> = {
  flat: '#1C1C1A',
  straight: 'linear-gradient(135deg, #F5E642 0%, #A5A59D 38%, #333333 62%, #101010 100%)',
};

function Hero({ fill, strength, named }: { fill: Fill; strength: number; named: boolean }) {
  return (
    <div
      role="img"
      aria-label="A dark hero banner behind a studio’s name"
      className="relative w-full h-[280px] overflow-hidden outline outline-1 outline-[#333333]"
      style={{ background: fill === 'pools' ? pools(strength) : BACK[fill] }}
    >
      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#F7F7F2]">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em]">Sound for film</p>
        <p className="m-0 mt-1 font-display text-[34px] font-bold leading-[0.95]">
          Studio
          <br />
          Nightfall
        </p>
      </div>
      {named && (
        <>
          <Tag className="absolute right-3 top-3">Yellow pool</Tag>
          <Tag className="absolute left-3 bottom-3">Grey pool</Tag>
        </>
      )}
    </div>
  );
}

const CHANNELS = [62, 48, 74, 55, 40, 66, 52, 70, 45, 58];

/** The studio's control room: acoustic wall, the banner on the screen, a mixing desk whose yellow master fader sits at the colour strength. */
function ControlRoom({ level, children }: { level: number; children: ReactNode }) {
  const fader = (pct: number, key: string, master = false) => (
    <div key={key} className={`flex-col items-center gap-1.5 ${master ? 'flex' : 'hidden sm:flex'}`}>
      <span className="w-3 h-3 rounded-full bg-[#333333] ring-1 ring-[#A5A59D]/40" />
      <span className="w-3 h-3 rounded-full bg-[#333333] ring-1 ring-[#A5A59D]/40" />
      <span className="relative w-1.5 h-20 rounded-full bg-[#101010]">
        <span
          className={`absolute left-1/2 -translate-x-1/2 w-6 h-3 rounded-[2px] transition-[bottom] duration-300 ${master ? 'bg-[#F5E642]' : 'bg-[#E8E8E2]'}`}
          style={{ bottom: `calc(${pct}% - 6px)` }}
        />
      </span>
    </div>
  );
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#141413] px-3 sm:px-10 pt-8 flex flex-col items-center">
      <span aria-hidden="true" className="absolute inset-0 bg-[repeating-conic-gradient(#1C1C1A_0_25%,#141413_0_50%)] bg-[length:28px_28px]" />
      <div className="relative w-full max-w-[460px] p-2 bg-[#101010] ring-1 ring-[#F7F7F2]/10 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">{children}</div>
      <div aria-hidden="true" className="relative mt-8 -mx-3 sm:-mx-10 self-stretch bg-[#262623] border-t-2 border-[#333333] px-6 pt-4 pb-5 flex justify-center gap-4 sm:gap-5">
        {CHANNELS.map((c, i) => fader(c, `c${i}`))}
        <span className="hidden sm:block w-px bg-[#333333]" />
        {fader(level, 'master', true)}
      </div>
    </div>
  );
}

function MeshStage({ beat, done, showMe }: StageProps) {
  const [fill, setFill] = useState<Fill>('straight');
  const [strength, setStrength] = useState(35);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    if (beat === 'strength') setStrength(90);
  }, [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'bands') setFill('pools');
    else if (beat === 'strength') setStrength(35);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <ControlRoom level={beat === 'strength' ? strength : 35}>
        <Hero fill={beat === 'bands' ? fill : 'pools'} strength={beat === 'strength' ? strength : 35} named={named} />
      </ControlRoom>
      {beat === 'bands' && (
        <Toggles
          label="Colour the background with"
          options={[
            { id: 'flat', label: 'One flat colour' },
            { id: 'straight', label: 'One straight fade' },
            { id: 'pools', label: 'Soft pools of colour' },
          ]}
          value={fill}
          onPick={(v) => {
            setFill(v);
            if (v === 'pools') pass('bands', 'pools');
            else if (v === 'straight') setHint('You can see where one colour hands over to the next: a diagonal stripe across the banner.');
            else setHint('Calm, but it has no atmosphere at all.');
          }}
        />
      )}
      {beat === 'strength' && (
        <Slider
          label="Colour strength"
          value={strength}
          min={0}
          max={100}
          readout={`${strength}%`}
          onChange={(v) => {
            setStrength(v);
            if (v < 15) setHint('You can barely see the colour now.');
            else if (v > 55) setHint('Loud: the yellow fights the name for your eye, and the white letters wash out.');
            else pass('strength', 'soft');
          }}
        />
      )}
      {(beat === 'bands' || beat === 'strength') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const meshGradientLesson: Lesson = {
  slug: 'gradient-mesh-aurora',
  Stage: MeshStage,
  beats: [
    {
      id: 'bands',
      step: 'Mood',
      kind: 'task',
      say: 'A sound studio wants its banner to feel like dusk.',
      detail: 'Choose how to colour the background.',
      replies: {
        pools: 'Several soft pools of colour, each fading on its own, melt into each other with no line where one ends. It feels like light in a room, not paint on a wall.',
        shown: 'Soft pools of colour, each fading on its own, melt together with no visible line. It feels like light, not paint.',
      },
    },
    {
      id: 'strength',
      step: 'Strength',
      kind: 'task',
      say: 'Now the colour is shouting.',
      detail: 'Turn it down until the name leads and the colour sits behind it.',
      replies: {
        soft: 'Quiet enough to sit behind the name, strong enough that the banner still feels lit.',
        shown: 'Around a third: quiet enough to sit behind the name, strong enough to feel lit.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does this kind of background work best?',
      options: [
        { label: 'Behind a big headline or hero picture', reply: 'Yes. A few large words on top, and the colour sets the mood around them.' },
        { label: 'Behind long paragraphs', reply: 'Shifting colour under small text makes some lines harder to read than others. Keep it behind big words.' },
        { label: 'On every card', reply: 'Atmosphere everywhere is just noise. Save it for the one place that sets the mood.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a mesh gradient.',
    plain:
      'A background made of several soft pools of colour, each fading out on its own and overlapping the others, on a dark or plain base. Because no pool has a straight edge, the colours melt together like light instead of forming stripes.',
    alsoCalled: ['Aurora gradient', 'Gradient mesh', 'Blurred blobs', 'Radial gradient stack', 'Ambient background'],
    seenIn: 'Stripe’s home page, Apple’s product launch pages and wallpapers, and Linear’s and Vercel’s hero banners.',
  },
  prompt:
    'Build an atmospheric hero background as a mesh gradient: stack 3–4 radial-gradient() layers in one background, each positioned at a different point (e.g. 72% 30%, 8% 90%, 96% 96%, 30% 20%), sized 45–70% and fading to transparent by ~70%, over a deep solid base; keep the brand accent at 25–45% opacity and the others lower, check text contrast over the brightest spot, add a subtle grain overlay against banding, and if you animate it, drift the positions slowly (20s+) with transform on a pseudo-element, never under prefers-reduced-motion.',
};
