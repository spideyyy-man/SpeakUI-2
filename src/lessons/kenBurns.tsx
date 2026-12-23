import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Move = 'still' | 'drift';

/** A party room: bunting, a cake with candles on a side table, balloons on strings. */
function Party({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 196 q90 30 180 0 M520 196 q90 30 180 0" fill="none" strokeWidth="2" />
          {[20, 60, 100, 140, 540, 580, 620, 660].map((x, i) => (
            <path key={x} d={`M${x} ${200 + (i % 4 === 0 || i % 4 === 3 ? 0 : 8)} l10 22 l10 -22Z`} fill={i % 2 ? '#F5E642' : '#F7F7F2'} strokeWidth="1.5" />
          ))}
          <path d="M40 370 V320 h100 V370" fill="#333333" strokeWidth="3" />
          <path d="M60 320 v-26 h60 v26Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M60 304 h60" fill="none" stroke="#F5E642" strokeWidth="4" />
          {[74, 90, 106].map((x) => (
            <path key={x} d={`M${x} 294 v-12`} fill="none" strokeWidth="2.5" />
          ))}
          {[
            [600, 260, '#F5E642'],
            [636, 276, '#F7F7F2'],
          ].map(([x, y, f]) => (
            <g key={String(x)}>
              <ellipse cx={Number(x)} cy={Number(y)} rx="18" ry="22" fill={String(f)} strokeWidth="2.5" />
              <path d={`M${x} ${Number(y) + 22} q-8 40 6 88`} fill="none" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function Photo() {
  return (
    <svg viewBox="0 0 160 90" className="block h-full w-full" aria-hidden="true">
      <rect width="160" height="90" fill="#C8C8C0" />
      <path d="M0 58 H160 V90 H0Z" fill="#A5A59D" />
      <path d="M0 62 q20 -4 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#F7F7F2" strokeWidth="2" />
      <circle cx="128" cy="20" r="9" fill="#F5E642" />
      <circle cx="70" cy="34" r="7" fill="#333333" />
      <path d="M58 82 l4 -36 q8 -6 16 0 l4 36Z" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" />
      <path d="M62 50 q-12 6 -14 -8" fill="none" stroke="#101010" strokeWidth="2" />
      <path d="M95 82 l8 -22 h14 l8 22Z" fill="#333333" />
    </svg>
  );
}

function KenBurnsStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [move, setMove] = useState<Move>('still');
  const [secs, setSecs] = useState(2);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { move: () => setMove('drift'), speed: () => setSecs(8) });
  const moving = beat === 'move';
  const speeding = beat === 'speed';
  const still = moving && move === 'still';
  const duration = speeding ? secs : 8;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Party>
        <div className="relative mx-auto max-w-[340px] text-[#101010]">
          <div className="border-[8px] border-[#101010] bg-[#101010]">
            <div className="relative aspect-[16/9] overflow-hidden">
              <motion.div
                key={`${still}-${duration}-${reducedMotion}`}
                className="h-full w-full"
                initial={{ scale: 1, x: 0 }}
                animate={still ? { scale: 1, x: 0 } : reducedMotion ? { scale: 1.08, x: -6 } : { scale: [1, 1.18], x: [0, -14] }}
                transition={still || reducedMotion ? { duration: 0 } : { duration, ease: 'linear', repeat: Infinity, repeatType: 'mirror' }}
              >
                <Photo />
              </motion.div>
              <span className="absolute left-2 top-2 bg-[#101010] px-1.5 py-0.5 font-mono text-[9px] text-[#F7F7F2]">Brighton, 1968 · 4 of 60</span>
            </div>
          </div>
          <p className="m-0 mx-auto h-3 w-16 bg-[#333333]" />
          <p className="m-0 mt-2 bg-[#F7F7F2] px-2 py-1 text-center font-mono text-[11px] leading-tight text-[#333333]">
            {still ? 'Cut. Cut. Cut. Sixty still photos, five seconds each.' : `Each photo eases in and across over ${duration} s, then fades to the next`}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Each photo drifts slowly</Tag>}
        </div>
      </Party>
      {moving && (
        <Toggles<Move>
          label="Sixty old photos on the TV"
          options={[
            { id: 'still', label: 'Each one sits still, then cuts' },
            { id: 'drift', label: 'Each one slowly moves closer and across' },
          ]}
          value={move}
          onPick={(next) => {
            setMove(next);
            if (next === 'drift') pass('drift');
            else setHint('Five minutes of still pictures. By photo twenty, the guests have stopped looking at the screen.');
          }}
        />
      )}
      {speeding && (
        <Slider
          label="How long each photo takes to move"
          value={secs}
          min={1}
          max={15}
          step={1}
          readout={`${secs} s`}
          onChange={(v) => {
            setSecs(v);
            if (v >= 6 && v <= 10) pass('gentle');
            else if (v < 6) setHint('That fast, it feels like the camera lurching. Grandad looks away, a bit queasy.');
            else setHint('So slow nobody sees it moving. The photos look still again.');
          }}
        />
      )}
      {(moving || speeding) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const kenBurnsLesson: Lesson = {
  slug: 'ken-burns',
  Stage: KenBurnsStage,
  beats: [
    {
      id: 'move',
      step: 'Move',
      kind: 'task',
      say: 'Bernard is making a slideshow of sixty old family photos for his mum’s 80th. It will play on the TV all evening.',
      detail: 'Decide what each photo does while it’s on screen.',
      replies: {
        drift: 'Each photo eases a little closer and drifts sideways while it’s up. Even a still from 1968 feels alive, and eyes stay on the screen.',
        shown: 'A slow move into and across each still photo gives a slideshow life without any video.',
      },
    },
    {
      id: 'speed',
      step: 'Speed',
      kind: 'task',
      say: 'Now set the pace.',
      detail: 'Noticeable, but calm enough to watch all evening.',
      replies: {
        gentle: 'Six to ten seconds per photo: you can see it moving, but it never feels like the camera is lurching.',
        shown: 'Keep the move slow, about six to ten seconds, and small: a 10–20% zoom at most.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a slow move across still photos work?',
      options: [
        { label: 'Slideshows, hero images, documentaries and story pages', reply: 'Yes. Stills that need to hold attention.' },
        { label: 'Product photos people are inspecting', reply: 'Moving the picture makes detail harder to see.' },
        { label: 'Behind text people are reading', reply: 'Motion behind words pulls the eye away from them.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called the Ken Burns effect.',
    plain: 'A slow zoom and pan across a still photo, named after the documentary maker who made it famous, which brings photos to life in slideshows.',
    alsoCalled: ['Pan and zoom', 'Slow zoom', 'Photo drift'],
    seenIn: 'Apple Photos memories, iMovie, documentary films, and hero images on travel and estate agent sites.',
  },
  prompt:
    'Add a Ken Burns effect to the slideshow: animate each photo with transform: scale(1) → scale(1.15) and a small translate over 8 seconds, linear, varying the direction per slide, then crossfade to the next over 1 second. Use transform only for smooth GPU animation, keep faces inside the end frame, and show photos still when prefers-reduced-motion is set.',
};
