import { useState, type ReactNode, type PointerEvent } from 'react';
import { Mountain } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Move = 'flat' | 'tilt';

/** A climbing gym: a wall of holds, a crash mat, a chalk bucket and a rope. */
function ClimbingGym({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 0 L180 0 L220 380 L0 380Z M700 0 L520 0 L480 380 L700 380Z" fill="#E8E8E2" />
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[
            [40, 60], [110, 40], [80, 130], [150, 110], [60, 210], [130, 230], [170, 300], [40, 300],
            [560, 50], [640, 90], [600, 160], [670, 200], [540, 250], [620, 290], [580, 340],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q8 -10 16 0 q4 10 -8 12 q-12 -2 -8 -12Z`} fill={i % 3 ? '#333333' : '#F5E642'} strokeWidth="2" />
          ))}
          <path d="M20 400 h180 v24 h-180Z" fill="#333333" strokeWidth="3" />
          <path d="M520 410 l6 -26 h28 l6 26Z" fill="#F7F7F2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-10 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function TiltCardStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [move, setMove] = useState<Move>('flat');
  const [max, setMax] = useState(36);
  const [at, setAt] = useState({ x: 0.7, y: -0.6 });
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { move: () => setMove('tilt'), angle: () => setMax(8) });
  const moving = beat === 'move';
  const angling = beat === 'angle';
  const tilts = !moving || move === 'tilt';
  const deg = tilts ? (angling ? max : 8) : 0;

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    setAt({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 });
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <ClimbingGym>
        <div className="relative mx-auto w-[260px] py-6 [perspective:700px]" onPointerMove={follow}>
          <div
            className="relative h-[164px] w-[260px] overflow-hidden rounded-[14px] border-2 border-[#101010] bg-[#101010] px-4 py-3 text-[#F7F7F2] shadow-[0_18px_30px_rgba(16,16,16,0.35)] transition-transform duration-150"
            style={{ transform: `rotateX(${-at.y * deg}deg) rotateY(${at.x * deg}deg)` }}
          >
            <p className="m-0 flex items-center gap-1.5 text-xs font-semibold">
              <Mountain aria-hidden="true" className="h-4 w-4 text-[#F5E642]" /> Boulder Barn
            </p>
            <p className="m-0 mt-5 font-display text-[22px] font-bold leading-none">Wren Ashby</p>
            <p className="m-0 mt-1 text-[11px] text-[#C8C8C0]">Founding member · since 2019</p>
            <p className="m-0 mt-4 flex justify-between font-mono text-[11px]">
              <span>No. 0042</span>
              <span className="bg-[#F5E642] px-1 text-[#101010]">ALL WALLS</span>
            </p>
            {deg > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(circle at ${(at.x + 1) * 50}% ${(at.y + 1) * 50}%, rgba(247,247,242,${Math.min(0.35, deg / 60)}), transparent 55%)` }}
              />
            )}
          </div>
          {named && <Tag className="absolute right-0 top-0">Leans toward the pointer, a little</Tag>}
        </div>
      </ClimbingGym>
      {moving && (
        <Toggles<Move>
          label="As Wren moves the pointer over her card"
          options={[
            { id: 'flat', label: 'It stays flat' },
            { id: 'tilt', label: 'It leans toward the pointer, with a glint' },
          ]}
          value={move}
          onPick={(next) => {
            setMove(next);
            if (next === 'tilt') pass('tilt');
            else setHint('A rectangle with a name on it. It could be a PDF of the card.');
          }}
        />
      )}
      {angling && (
        <Slider
          label="How far it leans at the edge"
          value={max}
          min={0}
          max={40}
          step={2}
          readout={`${max}°`}
          onChange={(next) => {
            setMax(next);
            if (next >= 6 && next <= 12) pass('subtle');
            else if (next > 12) setHint('It swings like a door in the wind. Wren’s name slides out of reading angle.');
            else setHint('So slight nobody notices it moving at all.');
          }}
        />
      )}
      {(moving || angling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const tiltCardLesson: Lesson = {
  slug: 'tilt-card',
  Stage: TiltCardStage,
  beats: [
    {
      id: 'move',
      step: 'Move',
      kind: 'task',
      say: 'Wren is a founding member of a climbing gym. The gym’s site shows her digital member card, and it should feel like a real card in the hand.',
      detail: 'Decide what the card does as the pointer moves over it.',
      replies: {
        tilt: 'The card leans toward the pointer and a soft glint slides across it, like turning a real card under a light.',
        shown: 'Leaning toward the pointer, with a glint that follows, makes a flat card feel like an object you can hold.',
      },
    },
    {
      id: 'angle',
      step: 'Angle',
      kind: 'task',
      say: 'Now set how far it leans at the edge.',
      detail: 'Felt, not seen.',
      replies: {
        subtle: 'Under ten degrees. The card feels solid and the name stays easy to read.',
        shown: 'Somewhere between 6 and 12 degrees gives depth without making the text hard to read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a card that leans with the pointer fit?',
      options: [
        { label: 'One special object: a membership, a ticket, a collectible', reply: 'Yes. It says “this is a thing you own”.' },
        { label: 'Every product in a grid', reply: 'Forty leaning cards make the page feel seasick.' },
        { label: 'A form people fill in', reply: 'Moving text is harder to read and click.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a 3D tilt card.',
    plain: 'A card that leans gently toward the pointer in 3D, often with a glint of light that follows, so it feels like a physical object.',
    alsoCalled: ['Hover tilt', 'Parallax tilt', 'Perspective card'],
    seenIn: 'Apple TV’s posters, digital membership and event cards, and collectible card sites built with vanilla-tilt.js.',
  },
  prompt:
    'Make the member card a 3D tilt card: on pointer move, rotate it toward the pointer with perspective(700px), at most 8° at the edges, with a soft radial glint that follows the pointer. Ease back to flat on leave, ignore touch, keep the text crisp with backface-visibility hidden, and turn the effect off for prefers-reduced-motion.',
};
