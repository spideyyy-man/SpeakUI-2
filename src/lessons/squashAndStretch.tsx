import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Shape = 'rigid' | 'squash';
type Volume = 'flat' | 'wide';

/** A child’s bedroom corner: a toy box with letter blocks, a rocket night light. */
function Bedroom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M40 370 v-60 h130 v60Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M34 310 h142 v-12 h-142Z" fill="#333333" strokeWidth="3" />
          {[
            [60, 266, 'A', '#F5E642'],
            [96, 272, 'B', '#F7F7F2'],
            [130, 262, 'C', '#C8C8C0'],
          ].map(([x, y, l, f]) => (
            <g key={String(l)}>
              <rect x={Number(x)} y={Number(y)} width="30" height="30" fill={String(f)} strokeWidth="2.5" />
              <text x={Number(x) + 15} y={Number(y) + 21} textAnchor="middle" fontSize="16" fontWeight="700" fill="#101010" stroke="none">
                {String(l)}
              </text>
            </g>
          ))}
          <path d="M600 370 v-40 h40 v40 M620 330 V250 q0 -40 0 -50 q14 20 14 50 v30 h-28 v-30 q0 -30 14 -50" fill="#F7F7F2" strokeWidth="3" />
          <circle cx="620" cy="268" r="6" fill="#F5E642" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

/** Five frames of one bounce, drawn side by side. */
function Frames({ rigid, flat }: { rigid: boolean; flat: boolean }) {
  const shapes = [
    { x: 22, y: 16, rx: 11, ry: 11 },
    { x: 62, y: 36, rx: rigid ? 11 : 9, ry: rigid ? 11 : 13.5 },
    { x: 102, y: 56, rx: rigid ? 11 : flat ? 11 : 16, ry: rigid ? 11 : 7.5 },
    { x: 142, y: 36, rx: rigid ? 11 : 9, ry: rigid ? 11 : 13.5 },
    { x: 182, y: 16, rx: 11, ry: 11 },
  ];
  return (
    <svg viewBox="0 0 204 70" className="block h-[60px] w-full" aria-hidden="true">
      <path d="M4 64 H200" fill="none" stroke="#101010" strokeWidth="1.5" />
      {shapes.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={64 - s.ry - (i === 2 ? 0 : 64 - s.y - 11)} rx={s.rx} ry={s.ry} fill={i === 2 ? '#F5E642' : '#F7F7F2'} stroke="#101010" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function SquashAndStretchStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [shape, setShape] = useState<Shape>('rigid');
  const [volume, setVolume] = useState<Volume>('flat');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { land: () => setShape('squash'), volume: () => setVolume('wide') });
  const landing = beat === 'land';
  const volumes = beat === 'volume';
  const rigid = landing && shape === 'rigid';
  const flat = volumes && volume === 'flat';
  const sy = rigid ? [1, 1, 1, 1, 1] : [1, 1.15, 0.65, 1.15, 1];
  const sx = rigid || flat ? [1, 1, 1, 1, 1] : [1, 0.87, 1.45, 0.87, 1];

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bedroom>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Bookworm · My shelf</p>
          <p className="m-0 mt-2 text-center font-display text-[14px] font-bold leading-tight">
            You finished
            <br />
            Moon Pie Mountain!
          </p>
          <div className="relative mx-3 mt-1 h-[150px] border-b-[6px] border-[#333333]">
            <motion.div
              key={`${rigid}-${flat}-${reducedMotion}`}
              className="absolute bottom-0 left-1/2 -ml-[22px] flex h-[44px] w-[44px] items-center justify-center rounded-full border-2 border-[#101010] bg-[#F5E642]"
              style={{ originY: 1 }}
              initial={false}
              animate={reducedMotion ? { y: 0, scaleX: 1, scaleY: 1 } : { y: [-100, -8, 0, -8, -100], scaleX: sx, scaleY: sy }}
              transition={reducedMotion ? { duration: 0 } : { duration: 1.3, times: [0, 0.45, 0.5, 0.55, 1], ease: ['easeIn', 'linear', 'linear', 'easeOut'], repeat: Infinity }}
            >
              <Star aria-hidden="true" className="h-5 w-5 fill-[#101010]" />
            </motion.div>
          </div>
          <div className="px-3 pt-2">
            <p className="m-0 font-mono text-[11px] leading-tight uppercase tracking-[0.08em] text-[#333333]">One bounce, frame by frame</p>
            <Frames rigid={rigid} flat={flat} />
          </div>
          <p className="m-0 mt-auto border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {rigid ? 'A hard circle. It looks like a diagram.' : flat ? 'Flatter but not wider: it seems to shrink.' : 'Long as it falls, wide as it lands'}
          </p>
          {named && <Tag className="absolute right-2 top-[42px]">Stretches, squashes, same size</Tag>}
        </div>
      </Bedroom>
      {landing && (
        <Toggles<Shape>
          label="As the star falls and lands, its shape"
          options={[
            { id: 'rigid', label: 'Stays a perfect hard circle' },
            { id: 'squash', label: 'Grows long as it falls, flattens as it lands' },
          ]}
          value={shape}
          onPick={(next) => {
            setShape(next);
            if (next === 'squash') pass('squash');
            else setHint('A rigid circle bobbing up and down. It looks like a physics diagram, not a reward. Nobody giggles.');
          }}
        />
      )}
      {volumes && (
        <Toggles<Volume>
          label="As it flattens, its width"
          options={[
            { id: 'flat', label: 'Stays the same' },
            { id: 'wide', label: 'Grows by the same amount' },
          ]}
          value={volume}
          onPick={(next) => {
            setVolume(next);
            if (next === 'wide') pass('wide');
            else setHint('It gets flatter but no wider, so it seems to shrink and swell like a balloon losing air.');
          }}
        />
      )}
      {(landing || volumes) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const squashAndStretchLesson: Lesson = {
  slug: 'squash-and-stretch',
  Stage: SquashAndStretchStage,
  beats: [
    {
      id: 'land',
      step: 'Land',
      kind: 'task',
      say: 'Thandi is making a reading app for six-year-olds. When a child finishes a book, a gold star drops onto their shelf and bounces.',
      detail: 'Decide what the star’s shape does as it moves.',
      replies: {
        squash: 'It grows long as it falls and flattens as it hits the shelf, then springs back up. It feels soft, bouncy and alive.',
        shown: 'Letting a shape grow long when it moves fast and flatten when it lands gives it weight and bounce.',
      },
    },
    {
      id: 'volume',
      step: 'Volume',
      kind: 'task',
      say: 'Now look closely at the moment it lands.',
      detail: 'Decide what happens to its width as it flattens.',
      replies: {
        wide: 'As it gets shorter, it gets wider to match. It looks like the same star, squished, not a smaller one.',
        shown: 'Keep the overall size the same: whatever it loses in height, it gains in width.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a shape that flattens and stretches fit?',
      options: [
        { label: 'Playful moments: rewards, likes, bouncing badges, mascots', reply: 'Yes. It adds life and a bit of fun.' },
        { label: 'A banking app’s balance', reply: 'Rubbery money feels wrong. Save it for playful moments.' },
        { label: 'Text people are reading', reply: 'Squishing letters makes them hard to read.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called squash and stretch.',
    plain: 'Letting a moving shape stretch when it speeds up and squash when it lands, while keeping its overall size the same, so it feels soft and full of life.',
    alsoCalled: ['Squash & stretch', 'Elastic deformation', 'Rubbery bounce'],
    seenIn: 'Duolingo’s rewards, Headspace, game interfaces and Pixar films; the first of Disney’s 12 principles of animation.',
  },
  prompt:
    'Animate the reward star with squash and stretch: while falling, scaleY 1.15 and scaleX 0.87; on impact, scaleY 0.65 and scaleX 1.45 for about 80ms with transform-origin at the bottom; then stretch upward and settle back to 1. Keep scaleX × scaleY close to 1 so the size looks constant, use it only for playful moments, and show a still star when prefers-reduced-motion is set.',
};
