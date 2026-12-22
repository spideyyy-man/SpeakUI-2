import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Sun } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag } from './kit';

const LAMP_ANGLE = 45; // the lamp sits up and to the right of the card
const angleGap = (a: number) => {
  const d = Math.abs((((a - LAMP_ANGLE) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};
const lit = (a: number): CSSProperties => ({ background: `linear-gradient(${a}deg, #101010 35%, #57574F)` });

type Kind = 'straight' | 'point' | 'around';
const KINDS: Array<{ id: Kind; label: string }> = [
  { id: 'straight', label: 'Straight across' },
  { id: 'point', label: 'Out from a point' },
  { id: 'around', label: 'Around a point' },
];
type Item = 'fade' | 'glow' | 'ring';
const ITEMS: Array<{ id: Item; label: string; fits: Kind; hint: string }> = [
  { id: 'fade', label: 'Darken the top of a photo', fits: 'straight', hint: 'A fade at the top runs straight down from the edge.' },
  { id: 'glow', label: 'A soft glow behind a button', fits: 'point', hint: 'A glow spreads out from one point and fades in every direction.' },
  { id: 'ring', label: 'A progress ring at 70%', fits: 'around', hint: 'A ring fills by going around its centre, like a clock hand.' },
];

// What each kind of blend looks like on each item, so a wrong pick shows why it’s wrong.
const PAINT: Record<Item, Record<Kind, string>> = {
  fade: {
    straight: 'linear-gradient(to bottom, rgba(16,16,16,0.9), rgba(16,16,16,0) 70%)',
    point: 'radial-gradient(circle at 50% 0%, rgba(16,16,16,0.9), rgba(16,16,16,0) 60%)',
    around: 'conic-gradient(from 0deg at 50% 0%, rgba(16,16,16,0.9), rgba(16,16,16,0) 50%, rgba(16,16,16,0.9))',
  },
  glow: {
    straight: 'linear-gradient(to right, rgba(245,230,66,0.45), rgba(245,230,66,0))',
    point: 'radial-gradient(closest-side, rgba(245,230,66,0.45), rgba(245,230,66,0))',
    around: 'conic-gradient(rgba(245,230,66,0.45), rgba(245,230,66,0), rgba(245,230,66,0.45))',
  },
  ring: {
    straight: 'linear-gradient(to right, #F5E642 70%, #333333 70%)',
    point: 'radial-gradient(circle, #F5E642 40%, #333333 70%)',
    around: 'conic-gradient(#F5E642 0 70%, #333333 0)',
  },
};

function Preview({ item, kind }: { item: Item; kind: Kind | null }) {
  const paint = kind ? PAINT[item][kind] : 'none';
  if (item === 'fade') {
    return (
      <span aria-hidden="true" className="relative block w-[88px] h-14 overflow-hidden" style={{ background: 'repeating-linear-gradient(120deg,#A5A59D 0 10px,#E8E8E2 10px 20px)' }}>
        <span className="absolute inset-0" style={{ background: paint }} />
        <span className="absolute left-1.5 top-1 text-[10px] font-bold text-[#F7F7F2]">Title</span>
      </span>
    );
  }
  if (item === 'glow') {
    return (
      <span aria-hidden="true" className="relative flex w-[88px] h-14 items-center justify-center">
        <span className="absolute -inset-1" style={{ background: paint }} />
        <span className="relative px-2 py-1 bg-[#F5E642] text-[#101010] text-[11px] font-semibold">Buy</span>
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="flex w-[88px] h-14 items-center justify-center">
      <span className="relative w-12 h-12 rounded-full" style={{ background: kind ? paint : '#333333' }}>
        <span className="absolute inset-[7px] rounded-full bg-[#101010]" />
      </span>
    </span>
  );
}

function GradientStage({ beat, done, showMe }: StageProps) {
  const [angle, setAngle] = useState(225);
  const [kinds, setKinds] = useState<Record<Item, Kind | null>>({ fade: null, glow: null, ring: null });
  const [hint, setHint] = useState('');
  const passed = useRef(false);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'angle') setAngle(LAMP_ANGLE);
    else if (beat === 'kinds') setKinds({ fade: 'straight', glow: 'point', ring: 'around' });
    else return;
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  if (beat === 'look') {
    return (
      <div className="w-full max-w-[520px] grid grid-cols-2 gap-4">
        {[
          { side: 'Left', style: { background: 'linear-gradient(135deg, #F5E642 0%, #A5A59D 50%, #101010 100%)' } },
          { side: 'Right', style: { background: 'radial-gradient(120% 90% at 20% 0%, #4A4A45 0%, #1C1C1A 45%, #101010 75%)' } },
        ].map((c) => (
          <div key={c.side} className="aspect-[4/5] p-4 flex flex-col justify-end border border-[#333333]" style={c.style}>
            <span className="font-display text-lg sm:text-xl font-bold leading-tight text-[#F7F7F2]">Field notes</span>
            <span className="text-[12px] text-[#E8E8E2]">{c.side}</span>
          </div>
        ))}
      </div>
    );
  }

  if (beat === 'kinds') {
    return (
      <div className="w-full max-w-[520px] flex flex-col items-center gap-4">
        <ul className="m-0 p-0 list-none w-full space-y-3">
          {ITEMS.map((it) => (
            <li key={it.id} className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Preview item={it.id} kind={kinds[it.id]} />
              <div className="flex-1 min-w-0">
                <p className="m-0 mb-1.5 text-sm font-semibold text-[#F7F7F2]">{it.label}</p>
                <div role="group" aria-label={it.label} className="inline-flex flex-wrap border-2 border-[#F7F7F2]">
                  {KINDS.map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      aria-pressed={kinds[it.id] === k.id}
                      onClick={() => {
                        const next = { ...kinds, [it.id]: k.id };
                        setKinds(next);
                        if (ITEMS.every((x) => next[x.id] === x.fits)) {
                          setHint('');
                          done('matched');
                        } else setHint(k.id === it.fits ? '' : it.hint);
                      }}
                      className={`px-2.5 min-h-[40px] text-[13px] font-semibold transition-colors ${
                        kinds[it.id] === k.id ? 'bg-[#F5E642] text-[#101010]' : 'text-[#F7F7F2] hover:bg-[#F7F7F2]/10'
                      }`}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Hint>{hint}</Hint>
      </div>
    );
  }

  // angle, and the name steps: the lit card
  const a = beat === 'angle' ? angle : LAMP_ANGLE;
  return (
    <div className="w-full max-w-[440px] flex flex-col items-center gap-6">
      <div className="relative w-full pt-10 pr-10">
        <Sun aria-hidden="true" className="absolute right-0 top-0 w-8 h-8 text-[#F5E642]" />
        <div className="relative aspect-[4/3] p-5 flex flex-col justify-end border border-[#333333] transition-[background] duration-150" style={lit(a)}>
          <span className="font-display text-2xl font-bold text-[#F7F7F2]">Field notes</span>
          <span className="text-[13px] text-[#E8E8E2]">Issue 12 · Winter light</span>
          {named && <Tag className="absolute top-3 left-3">Linear, ink to warm grey</Tag>}
        </div>
      </div>
      {named && (
        <div className="flex flex-wrap justify-center gap-5">
          {ITEMS.map((it) => (
            <span key={it.id} className="flex flex-col items-center gap-1.5">
              <Preview item={it.id} kind={it.fits} />
              <Tag>{it.fits === 'straight' ? 'Linear' : it.fits === 'point' ? 'Radial' : 'Conic'}</Tag>
            </span>
          ))}
        </div>
      )}
      {beat === 'angle' && (
        <>
          <Slider
            label="Light direction"
            value={angle}
            min={0}
            max={360}
            step={5}
            readout={`${angle}°`}
            onChange={(v) => {
              setAngle(v);
              const gap = angleGap(v);
              if (gap <= 25) {
                setHint('');
                if (!passed.current) {
                  passed.current = true;
                  done('lit');
                }
              } else setHint(gap > 90 ? 'The bright side is facing away from the lamp.' : 'Nearly. Turn it a little more toward the lamp.');
            }}
          />
          <Hint>{hint}</Hint>
        </>
      )}
    </div>
  );
}

export const gradientsLesson: Lesson = {
  slug: 'color-gradients',
  Stage: GradientStage,
  beats: [
    {
      id: 'look',
      step: 'Look',
      kind: 'choice',
      say: 'Which cover looks lit, rather than painted?',
      options: [
        {
          label: 'The left',
          reply: 'The left runs through three loud colours from corner to corner. It draws attention to itself, not to the words.',
        },
        {
          label: 'The right',
          reply: 'Most people say so. The right shifts only a little in brightness, from a soft light in one corner to dark, the way a lamp falls on a surface.',
        },
      ],
    },
    {
      id: 'angle',
      step: 'Light',
      kind: 'task',
      say: 'Light this cover from the lamp.',
      detail: 'Turn the light so the brighter side faces the lamp.',
      replies: {
        lit: 'The cover now gets brighter toward the lamp and darker away from it, so the light feels like it comes from somewhere real.',
        shown: 'Turned toward the lamp: the cover gets brighter on that side, so the light feels like it comes from somewhere real.',
      },
    },
    {
      id: 'kinds',
      step: 'Kinds',
      kind: 'task',
      say: 'Three jobs, three kinds of blend.',
      detail: 'Choose the direction each blend should run.',
      replies: {
        matched: 'A blend can run straight across, spread out from a point, or sweep around a point, and each suits a different job.',
        shown: 'Straight down for the photo fade, out from a point for the glow, and around a point for the ring.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are gradients.',
    plain:
      'Smooth blends from one colour or brightness to another, running straight across (linear), out from a point (radial) or around a point (conic). Kept subtle, they read as light falling on a surface rather than paint.',
    alsoCalled: ['Linear gradient', 'Radial gradient', 'Conic gradient', 'Colour fade', 'Vignette'],
    seenIn: 'Hero sections lit from one corner, fades over photo captions, glows behind buttons and progress rings.',
  },
  prompt:
    'Use gradients as light, not decoration: on dark surfaces shift only luminance, e.g. linear-gradient(45deg, #101010 35%, #57574F) aimed from the direction of the implied light source, or a radial-gradient(120% 90% at 20% 0%, #4A4A45, #101010 75%) for a soft top-left glow. Use a linear fade (rgba black 0.9 to 0) to keep text readable over photos, a radial gradient for glows behind focal elements, and a conic gradient for rings and pie progress. Keep stops within the brand palette and add subtle grain if large dark gradients show banding.',
};
