import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Big = 'solid' | 'hollow';
type Weight = 'thin' | 'bold';

/** A bouldering wall: an angled panel of holds over a thick crash mat. */
function Wall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M520 340 L560 190 H700 V340Z" fill="#C8C8C0" strokeWidth="3" />
          {[
            [580, 220, '#F5E642'],
            [620, 250, '#101010'],
            [600, 290, '#F7F7F2'],
            [660, 230, '#F5E642'],
            [650, 300, '#333333'],
          ].map(([x, y, f]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y} q8 -10 16 0 q-2 10 -16 0Z`} fill={String(f)} strokeWidth="2" />
          ))}
          <path d="M500 370 v-30 h200 v30" fill="#333333" strokeWidth="3" />
          <path d="M40 370 v-24 h110 v24Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M70 346 q-6 -40 22 -50 q14 30 -2 50" fill="#F5E642" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function OutlineTextStage({ beat, done, showMe }: StageProps) {
  const [big, setBig] = useState<Big>('solid');
  const [weight, setWeight] = useState<Weight>('thin');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { big: () => setBig('hollow'), weight: () => setWeight('bold') });
  const bigging = beat === 'big';
  const weighing = beat === 'weight';
  const solid = bigging && big === 'solid';
  const thin = weighing && weight === 'thin';
  const word: CSSProperties = solid ? { color: '#101010' } : { color: 'transparent', WebkitTextStroke: thin ? '0.5px #101010' : '1.5px #101010' };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Wall>
        <div className="relative mx-auto max-w-[400px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">
            <span>Crux Wall</span>
            <span>Sessions · Prices · Kids</span>
          </p>
          <div className="relative h-[190px] overflow-hidden">
            <p
              className={`pointer-events-none absolute -left-1 top-1 m-0 font-display text-[104px] leading-none tracking-[-0.04em] ${thin ? 'font-normal' : 'font-bold'}`}
              style={word}
              aria-hidden="true"
            >
              CLIMB
            </p>
            <div className="absolute bottom-4 left-4 right-4">
              <p className="m-0 max-w-[230px] font-display text-[22px] font-bold leading-tight">Bouldering for every level</p>
              <p className="m-0 mt-1 text-[10px]">Taster sessions every Saturday, shoes included.</p>
              <span className="mt-2 inline-block bg-[#F5E642] px-3 py-1.5 text-[11px] font-semibold">Book a taster</span>
            </div>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {solid ? 'Two black headlines fight. Which comes first?' : thin ? 'The hairline edge breaks up; on a phone it almost vanishes' : 'Giant edges for texture, solid headline in front'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Edges only, no fill</Tag>}
        </div>
      </Wall>
      {bigging && (
        <Toggles<Big>
          label="The giant word behind the headline is"
          options={[
            { id: 'solid', label: 'Solid black, like the headline' },
            { id: 'hollow', label: 'Hollow: just the edges of the letters' },
          ]}
          value={big}
          onPick={(next) => {
            setBig(next);
            if (next === 'hollow') pass('hollow');
            else setHint('Two huge black things fight for attention. The eye bounces between CLIMB and the headline.');
          }}
        />
      )}
      {weighing && (
        <Toggles<Weight>
          label="The hollow word is drawn with"
          options={[
            { id: 'thin', label: 'A light font and a hairline edge' },
            { id: 'bold', label: 'A heavy font and a thicker edge' },
          ]}
          value={weight}
          onPick={(next) => {
            setWeight(next);
            if (next === 'bold') pass('bold');
            else setHint('Thin letters with a hairline edge break up on a phone. CLIMB turns into scratches.');
          }}
        />
      )}
      {(bigging || weighing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const outlineTextLesson: Lesson = {
  slug: 'outline-text',
  Stage: OutlineTextStage,
  beats: [
    {
      id: 'big',
      step: 'Big word',
      kind: 'task',
      say: 'Saoirse runs a bouldering gym. Her new homepage has a giant word, CLIMB, across the back of the top section, with the real headline in front.',
      detail: 'Decide how the giant word is drawn.',
      replies: {
        hollow: 'Only the edges of CLIMB are drawn. It fills the space with texture without shouting, and the solid headline in front reads first.',
        shown: 'Drawing a huge background word as its edges only gives scale and texture without competing with the real headline.',
      },
    },
    {
      id: 'weight',
      step: 'Weight',
      kind: 'task',
      say: 'Now pick the letters it’s drawn with.',
      detail: 'It has to hold up on a phone too.',
      replies: {
        bold: 'Heavy letters with a 1.5px edge stay crisp from a laptop down to a phone.',
        shown: 'Hollow letters need heavy shapes and a thick enough edge, or they break up at small sizes.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do letters drawn as edges only work?',
      options: [
        { label: 'Huge display words, background type and posters', reply: 'Yes. Big, bold and decorative.' },
        { label: 'Paragraphs and small labels', reply: 'Small hollow letters are very hard to read.' },
        { label: 'The only place an important message appears', reply: 'Decorative type gets missed. Say it in solid text too.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called outline text.',
    plain: 'Letters drawn as their edges only, with a see-through fill, used big and bold for display words and background type, never for reading text.',
    alsoCalled: ['Stroked text', 'Hollow type', 'Text stroke'],
    seenIn: 'Nike and Adidas campaign pages, gym and fashion sites, and award-winning portfolio homepages.',
  },
  prompt:
    'Make the giant background word outline text: color: transparent; -webkit-text-stroke: 1.5px #101010; font-weight: 700; font-size: clamp(4rem, 18vw, 12rem), placed behind the solid headline with aria-hidden="true". Use heavy weights with a stroke of at least 1.5px, and never use it for body text or the only copy of a message.',
};
