import { useState, type ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Lay = 'prose' | 'rows';
type Mark = 'none' | 'cheap' | 'middle';

const FEATURES = ['Soap', 'Rinse', 'Wheels', 'Wax', 'Vacuum'];
const WASHES = [
  { id: 'basic', name: 'Basic', price: 6, has: 2, says: 'Soap, a rinse and a quick blow dry.' },
  { id: 'shine', name: 'Shine', price: 10, has: 4, says: 'All of Basic, then the wheels get scrubbed and the paint gets a coat of wax.' },
  { id: 'full', name: 'Full', price: 16, has: 5, says: 'The lot. Shine, and we vacuum inside.' },
];

/** Splash Lane at dusk: the wash tunnel with its yellow brushes, a car waiting its turn, water in the air. */
function CarWash({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 400" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V400 H0Z" fill="#333333" />
        <path d="M0 366 H700" stroke="#A5A59D" strokeWidth="3" strokeDasharray="26 20" />
        <g {...ink} stroke="#101010">
          <path d="M572 340 V150 q64 -56 128 0 V340Z" fill="#1C1C1A" stroke="#A5A59D" />
          <rect x="594" y="176" width="28" height="164" rx="14" fill="#F5E642" />
          <rect x="652" y="176" width="28" height="164" rx="14" fill="#F5E642" />
          <path d="M600 200 h16 M600 226 h16 M600 252 h16 M600 278 h16 M600 304 h16 M658 200 h16 M658 226 h16 M658 252 h16 M658 278 h16 M658 304 h16" strokeWidth="2" />
          <path d="M18 330 v-28 l30 -6 l24 -26 h66 l28 28 l20 4 v28Z" fill="#C8C8C0" />
          <path d="M80 276 h24 v20 h-42Z M112 276 h22 l18 20 h-40Z" fill="#E8E8E2" />
          <circle cx="58" cy="332" r="14" fill="#101010" stroke="#A5A59D" />
          <circle cx="150" cy="332" r="14" fill="#101010" stroke="#A5A59D" />
        </g>
        {[
          [600, 120],
          [630, 104],
          [664, 122],
          [612, 92],
          [648, 84],
        ].map(([dx, dy]) => (
          <path key={`${dx}-${dy}`} d={`M${dx} ${dy} q5 8 0 12 q-5 -4 0 -12Z`} fill="#C8C8C0" />
        ))}
      </svg>
      <div className="relative p-3 sm:pl-[190px] sm:pr-[150px] sm:pt-9 sm:pb-[80px]">{children}</div>
    </div>
  );
}

function PricingTableStage({ beat, done, showMe }: StageProps) {
  const [lay, setLay] = useState<Lay>('prose');
  const [mark, setMark] = useState<Mark>('none');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { rows: () => setLay('rows'), mark: () => setMark('middle') });
  const laying = beat === 'rows';
  const marking = beat === 'mark';
  const shownLay: Lay = laying ? lay : 'rows';
  const shownMark: Mark = laying ? 'none' : marking ? mark : 'middle';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <CarWash>
        <div className="relative border-[5px] border-[#101010] bg-[#E8E8E2] text-[#101010] px-2 pt-2.5 pb-3 sm:px-3">
          <p className="m-0 mb-5 text-center font-display font-bold text-base sm:text-lg">Splash Lane · pick a wash</p>
          <ul className="m-0 p-0 list-none grid grid-cols-3 gap-1.5 sm:gap-2">
            {WASHES.map((w) => {
              const lit = (shownMark === 'middle' && w.id === 'shine') || (shownMark === 'cheap' && w.id === 'basic');
              return (
                <li
                  key={w.id}
                  className={`relative flex flex-col border-2 border-[#101010] px-1.5 py-2 sm:px-2.5 ${lit ? 'bg-[#101010] text-[#F7F7F2] -translate-y-1.5' : 'bg-[#F7F7F2]'}`}
                >
                  {lit && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-[#101010] bg-[#F5E642] text-[#101010] px-1 text-[10px] sm:text-[11px] font-semibold">
                      {w.id === 'shine' ? 'Most chosen' : 'Cheapest'}
                    </span>
                  )}
                  <span className="mt-1 text-[13px] sm:text-sm font-semibold">{w.name}</span>
                  <span className={`font-display font-bold text-2xl sm:text-3xl ${lit ? 'text-[#F5E642]' : ''}`}>€{w.price}</span>
                  {shownLay === 'prose' ? (
                    <p className="m-0 mt-1 text-[11px] sm:text-xs leading-snug">{w.says}</p>
                  ) : (
                    <ul className="m-0 mt-1 p-0 list-none flex flex-col gap-1">
                      {FEATURES.map((f, i) => (
                        <li key={f} className={`flex items-center gap-1 text-[11px] sm:text-xs ${i < w.has ? '' : 'opacity-50'}`}>
                          {i < w.has ? <Check aria-hidden="true" className="w-3.5 h-3.5 shrink-0" /> : <Minus aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />}
                          <span className="sr-only">{i < w.has ? 'Included:' : 'Not included:'}</span>
                          <span className={i < w.has ? '' : 'line-through'}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-auto pt-2">
                    <span className={`block text-center text-[11px] sm:text-xs font-semibold border-2 py-1 ${lit ? 'border-[#F5E642] bg-[#F5E642] text-[#101010]' : 'border-[#101010]'}`}>
                      Wash
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          {named && <Tag className="absolute right-2 -top-3">Same rows, the usual one marked</Tag>}
        </div>
      </CarWash>
      {laying && (
        <Toggles<Lay>
          label="What each board tells drivers"
          options={[
            { id: 'prose', label: 'A sentence each' },
            { id: 'rows', label: 'The same list on each' },
          ]}
          value={lay}
          onPick={(next) => {
            setLay(next);
            if (next === 'rows') pass('rows');
            else setHint('Three sentences of different lengths. To compare, drivers must read all three and remember them.');
          }}
        />
      )}
      {marking && (
        <Toggles<Mark>
          label="Which wash gets marked"
          options={[
            { id: 'none', label: 'None of them' },
            { id: 'cheap', label: 'The cheapest' },
            { id: 'middle', label: 'The one most drivers take' },
          ]}
          value={mark}
          onPick={(next) => {
            setMark(next);
            if (next === 'middle') pass('middle');
            else if (next === 'cheap') setHint('Basic already looks like the cheap one. Marking it pulls drivers away from the wash most of them want.');
            else setHint('Three equal boards. Every driver weighs all three while the queue behind them honks.');
          }}
        />
      )}
      {(laying || marking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const pricingTableLesson: Lesson = {
  slug: 'pricing-table',
  Stage: PricingTableStage,
  beats: [
    {
      id: 'rows',
      step: 'Compare',
      kind: 'task',
      say: 'Drivers at the car wash read three boards and still can’t tell what the extra money buys.',
      detail: 'Lay out the three washes so the differences jump out.',
      replies: {
        rows: 'Same five lines, same order, on every board. The eye runs straight across: Shine adds wheels and wax.',
        shown: 'With the same lines in the same order on all three, the eye runs across and spots what each one adds.',
      },
    },
    {
      id: 'mark',
      step: 'Mark',
      kind: 'task',
      say: 'The queue moves faster now, but every driver still stops to think.',
      detail: 'Decide which wash, if any, gets marked out.',
      replies: {
        middle: 'Most drivers take Shine. Marked, it lets the rest decide in a glance: take it, or step up or down from there.',
        shown: 'Marking Shine, the one most drivers take, lets everyone decide in a glance: take it, or step up or down.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When do plans side by side, one of them marked, help most?',
      options: [
        { label: 'Choosing between a few fixed plans', reply: 'Yes. Two to four plans, the same lines on each, and the usual choice marked.' },
        { label: 'Showing the price of one product', reply: 'With one price there’s nothing to compare. Put it beside the buy button.' },
        { label: 'A menu of forty dishes', reply: 'Too many to sit side by side. A list with sections reads better.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a pricing table.',
    plain: 'A few plans side by side, each with its price and the same list of what’s included, with the usual choice marked so people decide in a glance.',
    alsoCalled: ['Pricing cards', 'Plan comparison', 'Pricing tiers'],
    seenIn: 'The Pricing page of almost every app, from Spotify and Notion to your phone contract.',
  },
  prompt:
    'Build a pricing table with three plans side by side. Each card shows the plan name, monthly price, a one-line summary, a button, and the same feature list in the same order with ticks and greyed dashes, so differences line up across cards. Mark the middle plan with a “Most popular” label, an accent border and the only primary button. Add a monthly/yearly switch that shows the saving, and stack the cards on phones in the same order.',
};
