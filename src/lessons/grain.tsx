import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Where = 'all' | 'back';
const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
// A dark sky drawn in 10 hard steps: the banding a cheap screen shows on a smooth gradient.
const BANDED = `linear-gradient(180deg, ${Array.from({ length: 10 }, (_, i) => {
  const c = Math.round(16 + i * 4.6);
  return `rgb(${c},${c},${c + 2}) ${i * 10}% ${(i + 1) * 10}%`;
}).join(', ')})`;

function Grain({ amount }: { amount: number }) {
  return <span aria-hidden="true" className="absolute inset-0 pointer-events-none mix-blend-overlay" style={{ backgroundImage: NOISE, opacity: amount / 100 }} />;
}

function Sky({ amount, named }: { amount: number; named: boolean }) {
  return (
    <div role="img" aria-label="A dark evening sky behind a headline" className="relative w-full h-[260px] overflow-hidden" style={{ background: BANDED }}>
      <Grain amount={amount} />
      <div className="absolute left-6 bottom-6 text-[#F7F7F2]">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A59D]">Night trains</p>
        <p className="m-0 font-display text-[28px] font-bold leading-tight">Sleep in Lisbon,
          <br />
          wake in Madrid.
        </p>
      </div>
      {named && <Tag className="absolute right-3 top-3">Grain at {amount}%</Tag>}
    </div>
  );
}

function Poster({ grain, where }: { grain: boolean; where: Where }) {
  return (
    <div className="relative h-[220px] overflow-hidden bg-[#F5E642] text-[#101010] p-4 flex flex-col justify-between">
      {grain && where === 'back' && <Grain amount={55} />}
      <p className="relative m-0 font-mono text-[10px] uppercase tracking-[0.14em]">Harbour Lights · 14 June</p>
      <p className="relative m-0 font-display text-[24px] font-bold leading-none">
        Two hundred
        <br />
        lanterns
      </p>
      <p className="relative m-0 text-[11px] leading-snug">Pier 3 from 21:00. Free entry, lanterns €4. Last tram home 00:40.</p>
      {grain && where === 'all' && <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ backdropFilter: 'blur(0.6px)' }} />}
      {grain && where === 'all' && <Grain amount={55} />}
    </div>
  );
}

const Peg = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`absolute -top-6 z-10 w-3 h-9 rounded-[2px] bg-[#C8C8C0] ${className}`}>
    <span className="absolute inset-x-0 top-3 h-px bg-[#333333]" />
  </span>
);

/** A print pegged to the drying line. */
function Hung({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative shadow-[0_24px_40px_-24px_rgba(0,0,0,0.9)] ${className}`}>
      <Peg className="left-[16%]" />
      <Peg className="right-[16%]" />
      {children}
    </div>
  );
}

/** The riso print shop: a drying line strung across the wall, an ink roller resting on the bench. */
function PrintShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[680px] overflow-hidden border-2 border-[#333333] bg-[#1C1C1A] px-4 sm:px-10 pt-16 pb-12 flex flex-col items-center">
      <svg aria-hidden="true" viewBox="0 0 680 40" preserveAspectRatio="none" className="absolute inset-x-0 top-6 w-full h-10">
        <path d="M0 6 Q 340 34 680 6" fill="none" stroke="#A5A59D" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <p aria-hidden="true" className="absolute left-4 top-2.5 m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">Riso · two drums</p>
      <svg aria-hidden="true" viewBox="0 0 120 50" className="hidden md:block absolute right-3 bottom-2 w-24">
        <rect x="4" y="8" width="84" height="22" rx="11" fill="#F5E642" />
        <rect x="4" y="8" width="84" height="22" rx="11" fill="none" stroke="#101010" strokeWidth="2" />
        <path d="M88 19 H104 V42 H116" fill="none" stroke="#A5A59D" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div className="relative w-full max-w-[440px] flex flex-col items-center">{children}</div>
    </div>
  );
}

function GrainStage({ beat, done, showMe }: StageProps) {
  const [amount, setAmount] = useState(0);
  const [where, setWhere] = useState<Where>('all');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'bands') setAmount(40);
    else if (beat === 'where') setWhere('back');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-5">
      <PrintShop>
        {(beat === 'bands' || named) && (
          <Hung className="w-full">
            <Sky amount={named ? Math.min(Math.max(amount, 25), 60) : amount} named={named} />
          </Hung>
        )}
        {beat === 'feel' && (
          <div className="w-full grid grid-cols-2 gap-4">
            <Hung>
              <Poster grain={false} where="back" />
            </Hung>
            <Hung>
              <Poster grain where="back" />
            </Hung>
          </div>
        )}
        {beat === 'where' && (
          <Hung className="w-[230px]">
            <Poster grain where={where} />
          </Hung>
        )}
      </PrintShop>
      {beat === 'bands' && (
        <Slider
          label="Speckle"
          value={amount}
          min={0}
          max={100}
          readout={`${amount}%`}
          onChange={(v) => {
            setAmount(v);
            if (v < 25) setHint('You can still count the stripes in the sky.');
            else if (v > 60) setHint('The stripes are gone, but now it looks like a dirty lens.');
            else pass('bands', 'smooth');
          }}
        />
      )}
      {beat === 'where' && (
        <>
          <Toggles
            label="Put the speckle"
            options={[
              { id: 'all', label: 'Over everything' },
              { id: 'back', label: 'Behind the words only' },
            ]}
            value={where}
            onPick={(v) => {
              setWhere(v);
              if (v === 'back') pass('where', 'behind');
              else setHint('Look at the small print: it’s fuzzy and harder to read.');
            }}
          />
        </>
      )}
      {(beat === 'bands' || beat === 'where') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const grainLesson: Lesson = {
  slug: 'noise-grain-texture',
  Stage: GrainStage,
  beats: [
    {
      id: 'bands',
      step: 'Stripes',
      kind: 'task',
      say: 'This sky should be one smooth fade. Look closely.',
      detail: 'Add just enough texture to hide the stripes.',
      replies: {
        smooth: 'A fine speckle breaks up the hard edges between shades, so your eye blends them into one smooth fade.',
        shown: 'A fine speckle breaks up the edges between shades, so your eye blends them into one smooth fade.',
      },
    },
    {
      id: 'feel',
      step: 'Feel',
      kind: 'choice',
      say: 'Same poster, twice. Which one feels printed on paper?',
      options: [
        { label: 'The left', reply: 'The left is perfectly flat, the way only a screen can be. The right has a faint speckle, like ink on paper.' },
        { label: 'The right', reply: 'Yes. A faint speckle makes a flat colour feel like ink on a real surface instead of light from a screen.' },
        { label: 'No difference', reply: 'Look closely at the yellow: the right has a faint speckle, like ink on paper. The left is perfectly flat.' },
      ],
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'task',
      say: 'Something’s off with the small print.',
      detail: 'Decide where the texture should go.',
      replies: {
        behind: 'Texture belongs to the surface, not the words. Kept behind the text, the small print stays sharp.',
        shown: 'Behind the words only: texture belongs to the surface, and the small print stays sharp.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called grain.',
    plain:
      'A fine, random speckle laid over a surface. It hides the stripes (banding) that smooth fades can show on screens, and makes flat colour feel like a real material. Used lightly, and kept behind text.',
    alsoCalled: ['Noise', 'Film grain', 'Dither', 'Texture overlay', 'Anti-banding'],
    seenIn: 'Stripe’s and Linear’s gradient backgrounds, Spotify Wrapped, film posters and editorial sites with a paper feel.',
  },
  prompt:
    'Add a subtle grain layer to large gradients and flat brand surfaces: a tiling SVG feTurbulence (fractalNoise, baseFrequency ~0.8, desaturated) as a background-image on an absolutely positioned, pointer-events:none overlay with mix-blend-mode: overlay at 4–8% visible strength. Keep it behind text (lower z-index than content), never over small type or UI controls, make it static (no animated noise) and lightweight (a small data-URI SVG, not a large PNG), and check that it hides visible banding on dark gradients.',
};
