import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, ink, useBeats } from './kit';

const CARDS = [
  { id: 'chalk', name: 'Chalk', hex: '#F7F7F2' },
  { id: 'mist', name: 'Mist', hex: '#E8E8E2' },
  { id: 'lemon', name: 'Lemon', hex: '#F5E642' },
  { id: 'pebble', name: 'Pebble', hex: '#A5A59D' },
  { id: 'slate', name: 'Slate', hex: '#333333' },
  { id: 'coal', name: 'Coal', hex: '#101010' },
];

/** From coal to chalk, as the mixing machine would pour it. */
const grey = (pct: number) => {
  const v = Math.round(16 + (pct / 100) * 231);
  return `rgb(${v} ${v} ${Math.round(v * 0.98)})`;
};
/** How far apart white letters and this wall are, as a contrast ratio. */
const ratio = (pct: number) => {
  const v = (16 + (pct / 100) * 231) / 255;
  const lum = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  return 1.05 / (lum + 0.05);
};

/** A paint shop: tins on the shelf, the café front that’s being painted, and the counter. */
function PaintShop({ wall, letters, sample, children }: { wall: string; letters: string; sample?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] text-[#101010] overflow-hidden">
      <div className="grid sm:grid-cols-[170px_1fr]">
        <svg viewBox="0 0 170 250" className="hidden sm:block w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g {...ink}>
            {[10, 92, 174].map((ty, row) => (
              <g key={ty}>
                {[14, 66, 118].map((tx, i) => (
                  <g key={tx}>
                    <path d={`M${tx} ${ty + 14} h40 v42 h-40Z`} fill="#F7F7F2" />
                    <ellipse cx={tx + 20} cy={ty + 14} rx="20" ry="6" fill={CARDS[(row * 3 + i) % 6]!.hex} />
                    <path d={`M${tx} ${ty + 30} h40 v14 h-40Z`} fill={CARDS[(row * 3 + i) % 6]!.hex} />
                  </g>
                ))}
                <path d={`M0 ${ty + 56} h170 v8 h-170Z`} fill="#A5A59D" />
              </g>
            ))}
          </g>
        </svg>
        <div className="relative sm:border-l-2 border-[#101010] p-3 sm:p-5">
          <div className="relative h-[138px] sm:h-[190px] border-2 border-[#101010] flex flex-col" style={{ background: wall }}>
            <span className="flex-1 flex items-center justify-center font-display font-bold text-3xl sm:text-5xl" style={{ color: letters }}>
              Café Nord
            </span>
            <span aria-hidden="true" className="flex items-end justify-center gap-3 h-[52px] sm:h-[78px]">
              <span className="w-16 sm:w-28 h-[36px] sm:h-[54px] mb-3 border-2 border-[#101010] bg-[#E8E8E2]" />
              <span className="w-9 sm:w-14 h-full border-2 border-b-0 border-[#101010] bg-[#A5A59D]" />
              <span className="w-16 sm:w-28 h-[36px] sm:h-[54px] mb-3 border-2 border-[#101010] bg-[#E8E8E2]" />
            </span>
            {sample}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function ColorPickerStage({ beat, done, showMe }: StageProps) {
  const [card, setCard] = useState<string | null>(null);
  const [mix, setMix] = useState(80);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { match: () => setCard('lemon'), read: () => setMix(30) });
  const matching = beat === 'match';
  const reading = beat === 'read';
  const chosen = matching ? card : 'lemon';
  const wall = reading ? grey(mix) : chosen ? CARDS.find((c) => c.id === chosen)!.hex : '#E8E8E2';
  const score = ratio(mix);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <PaintShop
        wall={wall}
        letters={reading ? '#F7F7F2' : chosen === 'coal' || chosen === 'slate' ? '#F7F7F2' : '#101010'}
        sample={
          matching ? (
            <span aria-hidden="true" className="absolute right-2 top-2 w-9 h-9 sm:w-12 sm:h-12 rotate-6 border-2 border-[#101010] bg-[#F5E642]" />
          ) : named ? (
            <Tag className="absolute right-2 -top-3">See it on the real thing</Tag>
          ) : null
        }
      >
        {reading ? (
          <div className="mt-3 flex items-center justify-between border-2 border-[#101010] bg-[#F7F7F2] px-3 py-2.5 text-sm font-semibold">
            <span>White letters on this wall</span>
            <span className="font-mono">
              {score.toFixed(1)} : 1 {score >= 4.5 ? '✓' : '✗'}
            </span>
          </div>
        ) : (
          <div role="group" aria-label="Paint cards" className="mt-3 grid grid-cols-6 border-2 border-[#101010] bg-[#F7F7F2]">
            {CARDS.map((c) => {
              const inside = (
                <>
                  <span className="block h-9 sm:h-11 border-b-2 border-[#101010]" style={{ background: c.hex }} />
                  <span className={`block py-1.5 text-center text-[12px] sm:text-sm font-semibold ${chosen === c.id ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>{c.name}</span>
                </>
              );
              return matching ? (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={chosen === c.id}
                  onClick={() => {
                    setCard(c.id);
                    if (c.id === 'lemon') pass('lemon');
                    else setHint(`${c.name} is up on the wall. Compare it with the cup in the corner.`);
                  }}
                  className="p-0 text-left border-r-2 last:border-r-0 border-[#101010]"
                >
                  {inside}
                </button>
              ) : (
                <span key={c.id} className="border-r-2 last:border-r-0 border-[#101010]">
                  {inside}
                </span>
              );
            })}
          </div>
        )}
      </PaintShop>
      {reading && (
        <Slider
          label="How light the wall is"
          value={mix}
          min={0}
          max={100}
          step={2}
          readout={`${mix}%`}
          onChange={(next) => {
            setMix(next);
            const r = ratio(next);
            if (r >= 4.5 && next >= 20) pass('clear');
            else if (next < 20) setHint('Easy to read, but that’s nearly black. The owner asked for grey.');
            else setHint('The name melts into the wall. Darker.');
          }}
        />
      )}
      {(matching || reading) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const colorPickerLesson: Lesson = {
  slug: 'color-picker',
  Stage: ColorPickerStage,
  beats: [
    {
      id: 'match',
      step: 'Match',
      kind: 'task',
      say: 'Café Nord wants its wall to match its cups.',
      detail: 'Try the paint cards on the wall until one matches the square in the corner.',
      replies: {
        lemon: 'You tried it on the wall, not on a number. Six good paints beat sixteen million.',
        shown: 'Lemon matches the cups. Seeing it on the wall settles it faster than any number could.',
      },
    },
    {
      id: 'read',
      step: 'Read',
      kind: 'task',
      say: 'Next door wants grey, with white letters. This one is too pale.',
      detail: 'Darken the wall until the name is easy to read, but keep it grey.',
      replies: {
        clear: 'Above 4.5 to 1, the name reads from across the street. The machine checked it while you mixed.',
        shown: 'At 4.5 to 1 or more, white letters read easily. Showing the score while mixing saves a repaint.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Who needs every colour there is?',
      options: [
        { label: 'Someone matching their company’s logo', reply: 'Yes. One exact colour matters, so give them the full range and a box for its code.' },
        { label: 'Someone colouring a calendar entry', reply: 'They only want entries to look different. Eight good colours are quicker and never clash.' },
        { label: 'Someone switching to a dark screen', reply: 'That’s one choice between light and dark. A switch is enough.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a colour picker.',
    plain: 'A way to choose a colour by looking at it. Most people need a handful of ready-made ones, and a few need the full range and a box for the exact code.',
    alsoCalled: ['Color picker', 'Colour swatches', 'Swatch palette'],
    seenIn: 'Canva, the highlighter in Google Docs, and choosing a phone case in an online shop.',
  },
  prompt:
    'Build a color picker for brand settings: first a row of eight named swatches of at least 44px, then “More colours” opening a full picker with a saturation area, a hue slider, and a field that accepts HEX, RGB and names. Apply the colour live to a small preview of the real page. Show the contrast with the text on it and suggest the nearest passing shade when it’s under 4.5:1. Arrow keys work in every part, each swatch has its name as label, and the chosen one is marked with a tick, not only a border. Remember the last five colours and add an eyedropper where the browser supports it.',
};
