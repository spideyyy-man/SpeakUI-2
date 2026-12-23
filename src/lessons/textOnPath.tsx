import { useId, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Lay = 'straight' | 'curve';
type Fit = 'gap' | 'fit';

const RING = 'M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0';
const AROUND = 2 * Math.PI * 38;

/** A roastery: sacks of beans, a drum roaster with a chimney. */
function Roastery({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[
            [36, 300, '#C8C8C0'],
            [96, 310, '#F7F7F2'],
            [60, 250, '#C8C8C0'],
          ].map(([x, y, f]) => (
            <path key={`${x}-${y}`} d={`M${x} 370 q-6 -30 4 ${Number(y) - 340} h52 q10 ${340 - Number(y)} 4 ${370 - Number(y)}Z`} fill={String(f)} strokeWidth="2.5" />
          ))}
          <path d="M540 370 v-50 h130 v50Z" fill="#333333" strokeWidth="3" />
          <circle cx="595" cy="290" r="40" fill="#F7F7F2" strokeWidth="3" />
          <circle cx="595" cy="290" r="14" fill="#F5E642" strokeWidth="2.5" />
          <path d="M640 260 V196 h16 V250" fill="none" strokeWidth="4" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[160px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function Stamp({ lay, fit, id }: { lay: Lay; fit: Fit; id: string }) {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#F5E642" stroke="#101010" strokeWidth="2" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="#101010" strokeWidth="1" />
      <ellipse cx="50" cy="50" rx="8" ry="11" fill="#101010" transform="rotate(25 50 50)" />
      <path d="M46 41 q8 9 0 18" fill="none" stroke="#F5E642" strokeWidth="1.5" transform="rotate(25 50 50)" />
      {lay === 'straight' ? (
        <text x="50" y="22" textAnchor="middle" fontSize="5" fontFamily="IBM Plex Mono, monospace" fill="#101010">
          <tspan x="50">ROASTED IN BRISTOL</tspan>
          <tspan x="50" y="82">SINCE 2019</tspan>
        </text>
      ) : (
        <>
          <path id={id} d={RING} fill="none" />
          <text fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600" letterSpacing="1" fill="#101010">
            <textPath href={`#${id}`} {...(fit === 'fit' ? { textLength: AROUND - 2, lengthAdjust: 'spacing' } : {})}>
              {fit === 'fit' ? 'ROASTED IN BRISTOL · SINCE 2019 ·' : 'ROASTED IN BRISTOL · SINCE 2019'}
            </textPath>
          </text>
        </>
      )}
    </svg>
  );
}

function TextOnPathStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [lay, setLay] = useState<Lay>('straight');
  const [fit, setFit] = useState<Fit>('gap');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { lay: () => setLay('curve'), fit: () => setFit('fit') });
  const id = `ring${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const laying = beat === 'lay';
  const fitting = beat === 'fit';
  const straight = laying && lay === 'straight';
  const gap = laying || (fitting && fit === 'gap');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Roastery>
        <div className="relative mx-auto max-w-[380px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">
            <span>brambleroasters.example</span>
            <span>Shop · Subscribe · Visit</span>
          </p>
          <div className="relative flex min-h-[190px] items-center gap-3 px-4 py-4">
            <div className="flex-1">
              <p className="m-0 font-display text-[20px] font-bold leading-tight">Small-batch coffee, roasted every Tuesday</p>
              <p className="m-0 mt-1.5 text-[10px] text-[#333333]">Whole bean or ground, posted the day it’s roasted.</p>
              <span className="mt-2.5 inline-block bg-[#101010] px-3 py-1.5 text-[11px] font-semibold text-[#F7F7F2]">Shop coffee</span>
            </div>
            <div className="relative h-[130px] w-[100px] shrink-0 border-2 border-[#101010] bg-[#C8C8C0]">
              <span className="absolute inset-x-3 top-2 h-1.5 bg-[#101010]" />
              <motion.div
                className="absolute -bottom-5 -left-10 h-[96px] w-[96px]"
                animate={reducedMotion || straight ? { rotate: 0 } : { rotate: 360 }}
                transition={reducedMotion || straight ? { duration: 0 } : { duration: 24, ease: 'linear', repeat: Infinity }}
              >
                <Stamp lay={straight ? 'straight' : 'curve'} fit={gap ? 'gap' : 'fit'} id={id} />
              </motion.div>
            </div>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {straight ? 'Two tiny lines rattling round a circle' : gap ? 'The words stop short, leaving a lopsided gap' : 'Exactly once round, closed with a dot'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Words along a curve</Tag>}
        </div>
      </Roastery>
      {laying && (
        <Toggles<Lay>
          label="The words on the round stamp"
          options={[
            { id: 'straight', label: 'Sit in straight lines inside it' },
            { id: 'curve', label: 'Run round the edge of the circle' },
          ]}
          value={lay}
          onPick={(next) => {
            setLay(next);
            if (next === 'curve') pass('curve');
            else setHint('Two tiny straight lines rattling around inside a circle. It looks like a price sticker, not a stamp.');
          }}
        />
      )}
      {fitting && (
        <Toggles<Fit>
          label="Going round, the words"
          options={[
            { id: 'gap', label: 'Keep natural spacing, wherever they end' },
            { id: 'fit', label: 'Spread to go exactly once round, with a dot at the join' },
          ]}
          value={fit}
          onPick={(next) => {
            setFit(next);
            if (next === 'fit') pass('fit');
            else setHint('The words stop most of the way round, leaving a lopsided gap that spins past every few seconds.');
          }}
        />
      )}
      {(laying || fitting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const textOnPathLesson: Lesson = {
  slug: 'text-on-path',
  Stage: TextOnPathStage,
  beats: [
    {
      id: 'lay',
      step: 'Lay',
      kind: 'task',
      say: 'Zainab roasts coffee in Bristol. Her homepage has a round stamp on the coffee bag photo, like the rubber stamp on her real bags.',
      detail: 'Decide how the words sit in the circle.',
      replies: {
        curve: 'The words run round the edge like a real rubber stamp, and the middle is free for the coffee bean. It turns slowly, like a record.',
        shown: 'Setting words along a curve lets them follow a round shape, like a stamp or a badge.',
      },
    },
    {
      id: 'fit',
      step: 'Fit',
      kind: 'task',
      say: 'Now make the ends meet.',
      detail: 'The circle should close neatly.',
      replies: {
        fit: 'The letters spread just enough to go exactly once round, and a dot closes the loop. A perfect stamp.',
        shown: 'Size or space the words so they fill the curve exactly, with a separator where the ends meet.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do words that follow a curve work?',
      options: [
        { label: 'Badges, stamps, seals, logos and playful rotating labels', reply: 'Yes. Short words that decorate a shape.' },
        { label: 'Paragraphs or instructions', reply: 'Reading round a curve is slow. Keep real text straight.' },
        { label: 'Menu links', reply: 'People scan menus in straight lines.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called text on a path.',
    plain: 'Words set along a curve or shape instead of a straight line, often round a circle for badges and stamps, made with SVG’s textPath.',
    alsoCalled: ['Curved text', 'Circular text', 'Text path'],
    seenIn: 'Coffee and craft beer brands, rotating “Scroll down” badges on portfolio sites, and wax-seal style stamps.',
  },
  prompt:
    'Make the stamp with text on a path: an SVG <path id="ring"> circle of radius 38 and <text><textPath href="#ring" textLength="237" lengthAdjust="spacing">ROASTED IN BRISTOL · SINCE 2019 ·</textPath></text>, uppercase with letter-spacing. Rotate it slowly (24s linear, infinite) with CSS, stop the rotation for prefers-reduced-motion, and give the SVG a <title> with the same words.',
};
