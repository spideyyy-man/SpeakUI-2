import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Which = 'all' | 'none' | 'one';

const TICKETS = [
  { id: 'single', name: 'One ride', price: '€3', note: 'Any ride, once' },
  { id: 'family', name: 'Family band', price: '€24', note: 'Two adults, three children, all evening' },
  { id: 'night', name: 'Late pass', price: '€12', note: 'Every ride after 9 pm' },
];

/** A spot of light running round the edge of a card. Still under reduced motion. */
function Beam({ lap, still }: { lap: number; still: boolean }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute -inset-[3px] overflow-hidden">
      {still ? (
        <span className="absolute inset-0 border-[3px] border-[#F5E642]" />
      ) : (
        <motion.span
          className="absolute -inset-[60%] bg-[conic-gradient(from_0deg,transparent_0deg_280deg,rgba(245,230,66,0.25)_300deg,#F5E642_350deg,transparent_360deg)]"
          animate={{ rotate: 360 }}
          transition={{ duration: lap, ease: 'linear', repeat: Infinity }}
        />
      )}
    </span>
  );
}

/** A fairground at night: the big wheel and the strings of bulbs behind the ticket booth. */
function Fairground({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#141413] overflow-hidden">
      <svg viewBox="0 0 700 360" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g fill="none" stroke="#333333" strokeWidth="3">
          <circle cx="570" cy="150" r="120" />
          <circle cx="570" cy="150" r="14" fill="#333333" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M570 150 L${570 + Math.cos(a) * 120} ${150 + Math.sin(a) * 120}`} />;
          })}
          <path d="M520 360 L570 150 L620 360" strokeWidth="6" />
        </g>
        <path d="M0 40 Q175 80 350 40 T700 40" fill="none" stroke="#333333" strokeWidth="2" />
        {Array.from({ length: 15 }, (_, i) => (
          <circle key={i} cx={i * 50 + 10} cy={40 + Math.sin(((i * 50 + 10) / 350) * Math.PI) * 20 * (i < 7 ? 1 : -1)} r="5" fill={i % 3 ? '#A5A59D' : '#F5E642'} />
        ))}
      </svg>
      <div className="relative p-3 sm:px-8 sm:pt-[70px] sm:pb-8">{children}</div>
    </div>
  );
}

function BorderBeamStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [which, setWhich] = useState<Which>('all');
  const [lap, setLap] = useState(0.5);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { which: () => setWhich('one'), pace: () => setLap(5) });
  const picking = beat === 'which';
  const lit: Which = picking ? which : 'one';
  const speed = beat === 'pace' ? lap : 5;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Fairground>
        <div className="relative mx-auto max-w-[520px] border-2 border-[#101010] bg-[#E8E8E2] p-2.5 sm:p-4">
          <p className="m-0 mb-2.5 text-center font-display font-bold text-lg text-[#101010]">Tickets</p>
          <ul className="m-0 p-0 list-none grid grid-cols-3 gap-2 sm:gap-3">
            {TICKETS.map((t) => {
              const on = lit === 'all' || (lit === 'one' && t.id === 'family');
              return (
                <li key={t.id} className="relative">
                  {on && <Beam lap={speed} still={reducedMotion} />}
                  <div className="relative h-full flex flex-col bg-[#1C1C1A] text-[#F7F7F2] px-2 py-3 sm:px-3 sm:py-4 text-center">
                    <span className="text-[13px] sm:text-sm font-semibold">{t.name}</span>
                    <span className="mt-1 font-display font-bold text-2xl sm:text-3xl text-[#F5E642]">{t.price}</span>
                    <span className="mt-1 text-[11px] sm:text-xs leading-snug text-[#C8C8C0]">{t.note}</span>
                  </div>
                </li>
              );
            })}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">One card, one slow light</Tag>}
        </div>
      </Fairground>
      {picking && (
        <Toggles<Which>
          label="Which tickets get the running light"
          options={[
            { id: 'all', label: 'All three' },
            { id: 'none', label: 'None' },
            { id: 'one', label: 'Only the best deal' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'one') pass('one');
            else if (next === 'none') setHint('Calm, but the family pass is the deal of the night, and nothing says so.');
            else setHint('Three lights racing at once. Which one is the deal? Everything shouts, so nothing does.');
          }}
        />
      )}
      {beat === 'pace' && (
        <Slider
          label="Seconds for one lap"
          value={lap}
          min={0.5}
          max={12.5}
          step={1}
          readout={`${lap} s`}
          onChange={(next) => {
            setLap(next);
            if (next >= 3 && next <= 8) pass('calm');
            else if (next < 3) setHint('It whips round like a warning light. People look for the alarm, not the deal.');
            else setHint('So slow it looks stuck. Is the light broken?');
          }}
        />
      )}
      {(picking || beat === 'pace') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const borderBeamLesson: Lesson = {
  slug: 'border-beam',
  Stage: BorderBeamStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'Every ticket at the fair has a light racing round it.',
      detail: 'Decide which tickets deserve the light.',
      replies: {
        one: 'One light, and the eye goes straight to the family pass. Attention only works when it’s rare.',
        shown: 'Only the best deal gets the light, so the eye goes straight to it. Attention only works when it’s rare.',
      },
    },
    {
      id: 'pace',
      step: 'Speed',
      kind: 'task',
      say: 'The light whips round the family pass like an alarm.',
      detail: 'Slow it to a pace that invites rather than warns.',
      replies: {
        calm: 'A lap every few seconds. It catches the eye once, then lets you read.',
        shown: 'A lap of around five seconds catches the eye once, then lets you read in peace.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What deserves a light running round its edge?',
      options: [
        { label: 'The one option you recommend', reply: 'Yes. A plan, a new feature, a single call to action: one per screen.' },
        { label: 'A form field with a mistake', reply: 'Problems need a clear, still message. Moving light reads as decoration, not as help.' },
        { label: 'Every card in a list', reply: 'Then nothing stands out, and the page flickers like a fairground.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a border beam.',
    plain: 'A spot of light that travels slowly round the edge of one card to draw the eye to it. One per screen, slow, and still for people who turn motion off.',
    alsoCalled: ['Animated border', 'Shine border', 'Running light border'],
    seenIn: 'The recommended plan on pricing pages, “New” feature cards on product sites, and AI input boxes while they think.',
  },
  prompt:
    'Add a border beam to the recommended pricing card only: a short bright arc in the accent colour travelling round its 1px border once every 5 seconds. Build it with a rotating conic-gradient behind the card, clipped to the border by an inner surface, so it doesn’t change layout. Keep it to one element per screen, decorative only (aria-hidden), and under prefers-reduced-motion show a static accent border instead. Don’t use it for errors or required actions.',
};
