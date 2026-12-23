import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Pick = 'list' | 'map';
type Price = 'later' | 'zones';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const BOOKED = new Set(['A3', 'A4', 'A7', 'B5', 'B6', 'B8', 'C1', 'C2', 'C9', 'D4', 'D5', 'E7', 'E8', 'E9', 'F2']);
const CHOSEN = new Set(['C5', 'C6']);
const ZONE = { A: '£38', B: '£38', C: '£28', D: '£28', E: '£18', F: '£18' } as const;

/** A theatre foyer: red-rope posts, a framed poster, a ticket booth window. */
function Foyer({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M40 190 h100 v130 h-100Z" fill="#F7F7F2" strokeWidth="4" />
          <path d="M54 206 h72 v60 h-72Z" fill="#101010" strokeWidth="2" />
          <circle cx="90" cy="236" r="16" fill="#F5E642" stroke="none" />
          <path d="M54 280 h72 M54 292 h50 M54 304 h60" fill="none" strokeWidth="3" />
          {[560, 640].map((x) => (
            <g key={x}>
              <path d={`M${x} 370 v-70`} fill="none" strokeWidth="5" />
              <circle cx={x} cy="296" r="7" fill="#F5E642" strokeWidth="2" />
            </g>
          ))}
          <path d="M560 304 q40 28 80 0" fill="none" strokeWidth="6" />
          <path d="M560 304 q40 28 80 0" fill="none" stroke="#333333" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-5 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function SeatMapStage({ beat, done, showMe }: StageProps) {
  const [pick, setPick] = useState<Pick>('list');
  const [price, setPrice] = useState<Price>('later');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { pick: () => setPick('map'), price: () => setPrice('zones') });
  const picking = beat === 'pick';
  const pricing = beat === 'price';
  const list = picking && pick === 'list';
  const zones = !picking && !(pricing && price === 'later');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Foyer>
        <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-[11px]">
            <span className="font-semibold">The Lyric · Blithe Spirit</span>
            <span className="font-mono text-[9px]">Sat 7:30pm</span>
          </p>
          {list ? (
            <div className="px-3 py-3 text-[10px]">
              <p className="m-0 font-semibold">Choose 2 seats</p>
              {['First seat', 'Second seat'].map((s, i) => (
                <div key={s} className="mt-2 flex items-center gap-2">
                  <span className="w-[66px]">{s}</span>
                  {[['Row', 'C'], ['Seat', i ? '6' : '5']].map(([k, v]) => (
                    <span key={k} className="flex items-center gap-1 border-2 border-[#101010] px-1.5 py-0.5">
                      {k} {v}
                      <ChevronDown aria-hidden="true" className="h-3 w-3" />
                    </span>
                  ))}
                </div>
              ))}
              <p className="m-0 mt-3 font-mono text-[11px] leading-tight text-[#333333]">Row C, seats 5 and 6. Near the front? On the aisle? Behind a pillar?</p>
            </div>
          ) : (
            <div className="px-3 py-2.5">
              <p className="m-0 mx-auto w-[70%] bg-[#101010] py-0.5 text-center font-mono text-[9px] tracking-[0.2em] text-[#F7F7F2]">STAGE</p>
              <div className="mt-2.5 flex flex-col gap-1">
                {ROWS.map((r) => (
                  <div key={r} className={`flex items-center gap-1 px-1 ${zones ? (r === 'A' || r === 'B' ? 'bg-[rgba(245,230,66,0.55)]' : r === 'C' || r === 'D' ? 'bg-[rgba(245,230,66,0.25)]' : '') : ''}`}>
                    <span className="w-3 font-mono text-[9px]">{r}</span>
                    {Array.from({ length: 10 }, (_, i) => {
                      const id = `${r}${i + 1}`;
                      const booked = BOOKED.has(id);
                      const chosen = CHOSEN.has(id);
                      return (
                        <span
                          key={id}
                          className={`h-3.5 w-3.5 shrink-0 rounded-t-[5px] border-2 ${i === 5 ? 'ml-3' : ''} ${
                            chosen ? 'border-[#101010] bg-[#F5E642]' : booked ? 'border-[#A5A59D] bg-[#A5A59D]' : 'border-[#101010] bg-[#F7F7F2]'
                          }`}
                        />
                      );
                    })}
                    {zones && <span className="ml-auto font-mono text-[9px]">{r === 'A' || r === 'C' || r === 'E' ? ZONE[r] : ''}</span>}
                  </div>
                ))}
              </div>
              <p className="m-0 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px]">
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-t-[4px] border-2 border-[#101010] bg-[#F5E642]" />Yours</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-t-[4px] bg-[#A5A59D]" />Taken</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-t-[4px] border-2 border-[#101010]" />Free</span>
              </p>
              <p className="m-0 mt-1.5 font-mono text-[11px] leading-tight text-[#333333]">{zones ? 'C5, C6 · £28 each · £56' : 'C5, C6 · price shown at checkout'}</p>
            </div>
          )}
          {named && <Tag className="absolute right-2 -top-3">The room, seat by seat</Tag>}
        </div>
      </Foyer>
      {picking && (
        <Toggles<Pick>
          label="Tomasz chooses seats"
          options={[
            { id: 'list', label: 'With row and seat drop-downs' },
            { id: 'map', label: 'On a plan of the room, facing the stage' },
          ]}
          value={pick}
          onPick={(next) => {
            setPick(next);
            if (next === 'map') pass('map');
            else setHint('Row C, seats 5 and 6. He has no idea if they’re central, on an aisle, or next to each other.');
          }}
        />
      )}
      {pricing && (
        <Toggles<Price>
          label="The price of each seat"
          options={[
            { id: 'later', label: 'Shown at checkout' },
            { id: 'zones', label: 'Shown on the plan, by zone' },
          ]}
          value={price}
          onPick={(next) => {
            setPrice(next);
            if (next === 'zones') pass('zones');
            else setHint('He picks the front row, reaches checkout, and it’s £38 each. Back to the plan to start again.');
          }}
        />
      )}
      {(picking || pricing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const seatMapLesson: Lesson = {
  slug: 'seat-map',
  Stage: SeatMapStage,
  beats: [
    {
      id: 'pick',
      step: 'Pick',
      kind: 'task',
      say: 'Tomasz is booking two seats at the Lyric for his parents’ anniversary. He wants them together, near the middle.',
      detail: 'Decide how he chooses them.',
      replies: {
        map: 'A plan of the room, stage at the top, every seat drawn where it really is. Taken ones are grey. He taps two free seats side by side in row C.',
        shown: 'Drawing the room seat by seat lets people judge view, distance and togetherness at a glance.',
      },
    },
    {
      id: 'price',
      step: 'Price',
      kind: 'task',
      say: 'Rows near the stage cost more.',
      detail: 'Decide when he sees what each seat costs.',
      replies: {
        zones: 'The rows are shaded in price bands, darkest nearest the stage, with £38, £28 and £18 beside them. He sees what he’s paying while he chooses.',
        shown: 'Shading price zones on the plan, with prices beside them, lets people trade view against cost while they pick.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does picking from a drawing of the room help?',
      options: [
        { label: 'Theatres, flights, trains, stadiums and restaurant tables', reply: 'Yes. Anywhere the position itself matters.' },
        { label: 'General admission, where any spot is the same', reply: 'Just ask how many tickets.' },
        { label: 'A cinema with 400 identical screens', reply: 'If every seat is the same, a best-available button is quicker.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a seat map.',
    plain: 'A plan of the venue that shows every seat where it really is, taken seats greyed out and prices by zone, so people pick exactly where they’ll sit.',
    alsoCalled: ['Seat picker', 'Seating chart', 'Seat selection'],
    seenIn: 'Ticketmaster, the National Theatre, airline check-in, Trainline and Odeon.',
  },
  prompt:
    'Add a seat map to booking: draw rows and seats in their real layout with the stage at the top and aisles as gaps. Free seats are outlined, taken seats filled grey and not focusable, chosen seats yellow. Shade price zones and print the price beside them, with a key. Each seat is a button labelled “Row C, seat 5, £28”, arrow keys move between seats, and a summary shows the total.',
};
