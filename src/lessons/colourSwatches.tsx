import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'menu' | 'chips';
type Out = 'hide' | 'cross';

const COLOURS = [
  { id: 'lemon', name: 'Lemon', hex: '#F5E642' },
  { id: 'ink', name: 'Ink', hex: '#101010' },
  { id: 'charcoal', name: 'Charcoal', hex: '#333333' },
  { id: 'stone', name: 'Stone', hex: '#A5A59D' },
  { id: 'chalk', name: 'Chalk', hex: '#F7F7F2' },
] as const;

function Coat({ hex }: { hex: string }) {
  const line = hex === '#101010' || hex === '#333333' ? '#F7F7F2' : '#101010';
  return (
    <svg viewBox="0 0 120 110" className="block h-[112px] w-full" aria-hidden="true">
      <rect width="120" height="110" fill="#E8E8E2" />
      <path d="M44 18 q16 -14 32 0 l18 10 l14 50 l-12 4 l-8 -30 v52 h-56 v-52 l-8 30 l-12 -4 l14 -50Z" fill={hex} stroke="#101010" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 24 v78 M46 20 q14 12 28 0" fill="none" stroke={line} strokeWidth="1.5" />
      <path d="M40 70 h12 M68 70 h12" stroke={line} strokeWidth="1.5" />
    </svg>
  );
}

/** A clothes shop: a rail of coats, a tall mirror, a stool. */
function Shop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 210 H180 M30 210 V370 M170 210 V370" fill="none" strokeWidth="4" />
          {[[45, '#F5E642'], [80, '#333333'], [115, '#C8C8C0'], [150, '#101010']].map(([x, c]) => (
            <g key={x}>
              <path d={`M${x} 210 v10`} fill="none" strokeWidth="2" />
              <path d={`M${(x as number) - 14} 222 h28 l4 74 h-36Z`} fill={c as string} strokeWidth="2" />
            </g>
          ))}
          <path d="M590 370 V230 q0 -36 45 -36 q45 0 45 36 V370Z" fill="#F5E642" strokeWidth="3" />
          <path d="M602 362 V234 q0 -28 33 -28 q33 0 33 28 V362Z" fill="#C8C8C0" strokeWidth="2" />
          <path d="M616 250 l26 -26 M616 276 l40 -40" fill="none" stroke="#F7F7F2" strokeWidth="3" />
          <path d="M500 330 h50 M508 330 l-6 40 M542 330 l6 40" fill="none" strokeWidth="4" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function ColourSwatchesStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('menu');
  const [out, setOut] = useState<Out>('hide');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('chips'), out: () => setOut('cross') });
  const showing = beat === 'show';
  const outing = beat === 'out';
  const menu = showing && show === 'menu';
  const soldOut = !showing;
  const hidden = outing && out === 'hide';
  const picked = menu ? 'charcoal' : soldOut ? 'charcoal' : 'stone';
  const list = hidden ? COLOURS.filter((c) => c.id !== 'stone') : COLOURS;
  const current = COLOURS.find((c) => c.id === picked)!;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Shop>
        <div className="relative mx-auto h-[360px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <Coat hex={current.hex} />
          <div className="px-3 pt-2 text-[11px]">
            <p className="m-0 font-semibold">Northcote commuter raincoat</p>
            <p className="m-0 font-mono text-[10px]">£85</p>
            {menu ? (
              <div className="mt-1.5">
                <p className="m-0 text-[10px] font-semibold">Colour</p>
                <p className="m-0 mt-0.5 flex items-center justify-between border-2 border-[#101010] px-2 py-0.5">
                  {current.name}
                  <ChevronDown aria-hidden="true" className="h-3 w-3" />
                </p>
                <ul className="m-0 list-none border-2 border-t-0 border-[#101010] p-0 text-[10px]">
                  {COLOURS.map((c) => (
                    <li key={c.id} className={`px-2 py-px ${c.id === picked ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-1.5">
                <p className="m-0 text-[10px]">
                  <span className="font-semibold">Colour:</span> {current.name}
                </p>
                <div className="mt-1.5 flex gap-2.5 pl-0.5">
                  {list.map((c) => (
                    <span
                      key={c.id}
                      className={`relative h-6 w-6 rounded-full border-2 border-[#101010] ${c.id === picked ? 'shadow-[0_0_0_2px_#F7F7F2,0_0_0_4px_#101010]' : ''} ${soldOut && c.id === 'stone' ? 'opacity-50' : ''}`}
                      style={{ background: c.hex }}
                    >
                      {soldOut && c.id === 'stone' && <span className="absolute left-1/2 top-[-4px] h-[28px] w-[2px] -translate-x-1/2 rotate-45 bg-[#101010]" />}
                    </span>
                  ))}
                </div>
                {soldOut && !hidden && (
                  <p className="m-0 mt-1.5 text-[10px] leading-snug">
                    Stone · sold out in M · <span className="font-semibold underline">Email me when it’s back</span>
                  </p>
                )}
              </div>
            )}
            <p className="m-0 mt-2 flex items-center gap-1 text-[10px]">
              <span className="font-semibold">Size</span>
              {['S', 'M', 'L', 'XL'].map((s) => (
                <span key={s} className={`border-2 border-[#101010] px-1.5 ${s === 'M' ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                  {s}
                </span>
              ))}
            </p>
          </div>
          {named && <Tag className="absolute right-2 top-[118px]">The real colours, tap to try</Tag>}
        </div>
      </Shop>
      {showing && (
        <Toggles<Show>
          label="The five colours are offered as"
          options={[
            { id: 'menu', label: 'A drop-down list of names' },
            { id: 'chips', label: 'Round chips of each colour' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'chips') pass('chips');
            else setHint('“Ink” or “Charcoal”? “Stone” or “Chalk”? Bilal picks each in turn and scrolls up to the photo to find out.');
          }}
        />
      )}
      {outing && (
        <Toggles<Out>
          label="Stone is sold out in Bilal’s size"
          options={[
            { id: 'hide', label: 'Stone disappears' },
            { id: 'cross', label: 'Stone stays, crossed out, with “Email me”' },
          ]}
          value={out}
          onPick={(next) => {
            setOut(next);
            if (next === 'cross') pass('cross');
            else setHint('Stone has vanished. Bilal saw it yesterday, decides the page is broken, and shops elsewhere.');
          }}
        />
      )}
      {(showing || outing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const colourSwatchesLesson: Lesson = {
  slug: 'colour-swatches',
  Stage: ColourSwatchesStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Bilal needs a raincoat for cycling to work. This one comes in five colours.',
      detail: 'Decide how the colours are offered.',
      replies: {
        chips: 'A row of round chips in the real colours. He taps Stone, the photo turns stone, and the name appears above.',
        shown: 'Small chips in the actual colours, changing the photo when tapped, let people see a colour instead of guessing from a name.',
      },
    },
    {
      id: 'out',
      step: 'Out',
      kind: 'task',
      say: 'Stone, the one he wants, is sold out in his size.',
      detail: 'Decide what happens to it.',
      replies: {
        cross: 'Stone stays in the row, faded and crossed out, with “Email me when it’s back”. Bilal signs up instead of leaving.',
        shown: 'Keeping a sold-out colour visible, crossed out, with a way to hear when it returns, explains the gap and keeps the sale alive.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When do chips in the real colours beat a list of names?',
      options: [
        { label: 'Products where colour is part of the choice: clothes, paint, phones', reply: 'Yes. Seeing the colour is the decision.' },
        { label: 'Choosing between 60 shades of white paint', reply: 'Too many to tell apart at that size. Group them, and show big samples.' },
        { label: 'Options that aren’t colours, like sizes', reply: 'Use clear buttons with labels for those.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are colour swatches.',
    plain: 'Small chips filled with each colour a product comes in. Tapping one picks it and updates the photo; sold-out colours stay visible but crossed out.',
    alsoCalled: ['Color swatches', 'Variant picker', 'Swatch selector'],
    seenIn: 'Product pages at Uniqlo, Apple, Nike and most clothing and paint shops.',
  },
  prompt:
    'Replace the colour drop-down with colour swatches: a row of 24px round buttons filled with each colour, a 2px ring on the selected one, the colour name beside the label, and the product photo switching on select. Use a radiogroup with each swatch labelled by name, add a thin outline so pale colours show on white, and keep sold-out colours visible, faded and crossed out, with an “Email me when it’s back” link.',
};
