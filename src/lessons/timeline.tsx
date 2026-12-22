import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Form = 'paragraph' | 'codes' | 'line';
type Now = 'same' | 'now';

const STOPS = [
  { what: 'Checked in, Lisbon', when: '06:10', code: 'LIS CHK 0610' },
  { what: 'Loaded onto TP752', when: '07:05', code: 'LIS LDD TP752 0705' },
  { what: 'Missed the connection in Frankfurt', when: '11:40', code: 'FRA MCX 1140' },
  { what: 'On the next flight, LH860', when: '15:20', code: 'FRA LDD LH860 1520' },
  { what: 'Delivered to your hotel', when: 'about 21:00', code: 'OSL DLV EST 2100' },
];
const NOW = 3;

/** The baggage hall: the carousel belt going round with other people’s cases, and the number sign above. */
function BaggageHall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 400 h660 q16 0 16 -16 v-20 q0 -16 -16 -16 h-660" fill="#333333" />
          {[60, 150, 560, 640].map((cx, i) => (
            <g key={cx}>
              <rect x={cx} y={312 - i * 4} width={40 + i * 4} height={34 + i * 4} rx="4" fill={['#F5E642', '#F7F7F2', '#E8E8E2', '#101010'][i]} stroke={i === 3 ? '#A5A59D' : '#101010'} />
              <path d={`M${cx + 14} ${312 - i * 4} v-6 h${12 + i * 4} v6`} fill="none" strokeWidth="2" />
            </g>
          ))}
          <path d="M600 40 h80 v50 h-80Z" fill="#101010" />
        </g>
        <text x="640" y="74" textAnchor="middle" className="font-display" fontSize="28" fontWeight="700" fill="#F5E642">
          4
        </text>
      </svg>
      <div className="relative p-3 sm:px-[120px] sm:pt-8 sm:pb-[90px]">{children}</div>
    </div>
  );
}

function TimelineStage({ beat, done, showMe }: StageProps) {
  const [form, setForm] = useState<Form>('paragraph');
  const [now, setNow] = useState<Now>('same');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { form: () => setForm('line'), now: () => setNow('now') });
  const forming = beat === 'form';
  const marking = beat === 'now';
  const shape: Form = forming ? form : 'line';
  const marked = !forming && (!marking || now === 'now');

  let body: ReactNode;
  if (shape === 'paragraph') {
    body = (
      <p className="m-0 text-xs leading-relaxed">
        Your bag was checked in at Lisbon at 06:10 and loaded onto TP752 at 07:05. It missed its connection in Frankfurt at 11:40 and was put on LH860 at 15:20.
        Delivery to your hotel is expected at about 21:00.
      </p>
    );
  } else if (shape === 'codes') {
    body = (
      <ul className="m-0 p-0 list-none font-mono text-[11px]">
        {STOPS.map((s) => (
          <li key={s.code} className="border-b border-[#C8C8C0] py-1">
            {s.code}
          </li>
        ))}
      </ul>
    );
  } else {
    body = (
      <ol className="relative m-0 p-0 list-none">
        <span aria-hidden="true" className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-[#101010]" />
        {STOPS.map((s, i) => {
          const past = marked && i < NOW;
          const here = marked && i === NOW;
          const next = marked && i > NOW;
          return (
            <li key={s.code} className={`relative flex items-start gap-2.5 pb-2.5 last:pb-0 ${next ? 'opacity-50' : ''}`}>
              <span
                className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#101010] ${past ? 'bg-[#101010] text-[#F7F7F2]' : here ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'}`}
              >
                {past && <Check aria-hidden="true" className="h-3 w-3" />}
                {here && <span className="h-2 w-2 rounded-full bg-[#101010]" />}
              </span>
              <span className="min-w-0">
                <span className={`block text-xs leading-tight ${here ? 'font-bold' : 'font-semibold'}`}>
                  {s.what}
                  {here && <span className="ml-1.5 bg-[#101010] text-[#F7F7F2] px-1 text-[10px]">Now</span>}
                </span>
                <span className="block font-mono text-[11px]">{s.when}</span>
              </span>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <BaggageHall>
        <div className="relative mx-auto max-w-[400px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between gap-2 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Where is my bag?</span>
            <span className="font-mono font-normal">Tag 0047 318</span>
          </p>
          <div className="px-3 py-3">{body}</div>
          {named && <Tag className="absolute right-3 -top-3">Done, now, next, in order</Tag>}
        </div>
      </BaggageHall>
      {forming && (
        <Toggles<Form>
          label="The bag’s journey is shown as"
          options={[
            { id: 'paragraph', label: 'One paragraph' },
            { id: 'codes', label: 'The airline’s codes' },
            { id: 'line', label: 'A line of dated stops' },
          ]}
          value={form}
          onPick={(next) => {
            setForm(next);
            if (next === 'line') pass('line');
            else if (next === 'codes') setHint('FRA MCX 1140. Is that bad? The codes mean something to the airline, not to Mira.');
            else setHint('Five updates in one block of text. Where is the bag right now?');
          }}
        />
      )}
      {marking && (
        <Toggles<Now>
          label="Along the line"
          options={[
            { id: 'same', label: 'Every stop looks the same' },
            { id: 'now', label: 'Done ticked, now marked, next faded' },
          ]}
          value={now}
          onPick={(next) => {
            setNow(next);
            if (next === 'now') pass('now');
            else setHint('Five equal dots. Mira still has to read every line to work out where the bag is now.');
          }}
        />
      )}
      {(forming || marking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const timelineLesson: Lesson = {
  slug: 'timeline',
  Stage: TimelineStage,
  beats: [
    {
      id: 'form',
      step: 'Shape',
      kind: 'task',
      say: 'Mira landed in Oslo. Her suitcase didn’t. The airline app has five updates about it.',
      detail: 'Choose how the updates are shown so the journey reads at a glance.',
      replies: {
        line: 'Five stops down one line, each with its time. The bag’s journey reads like a route on a map.',
        shown: 'A line of stops, each with its time, turns five updates into one journey you can follow.',
      },
    },
    {
      id: 'now',
      step: 'Now',
      kind: 'task',
      say: 'Mira glances at the line again from the taxi. Where is the bag right now?',
      detail: 'Make the current stop stand out from the past and the future.',
      replies: {
        now: 'Ticked behind, marked now, faded ahead. One glance: it’s on LH860, and the hotel is next.',
        shown: 'Ticking what’s done, marking the current stop and fading what’s next answers “where is it now?” in a glance.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a line of dated stops help?',
      options: [
        { label: 'Following something through steps over time', reply: 'Yes. Parcels, orders, repairs, account history: what happened, and what’s next.' },
        { label: 'Comparing prices', reply: 'Prices sit side by side in a table. Time isn’t the point.' },
        { label: 'A single status', reply: 'One status is one line of text. A line of stops would be all decoration.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a timeline.',
    plain: 'Events in time order down a line, each with its date or time. The ones already done are ticked, the current one is marked, and the ones to come are faded.',
    alsoCalled: ['Activity feed', 'Order tracking', 'Event log'],
    seenIn: 'Parcel tracking from DHL or Amazon, order history in shops, and the activity list on a GitHub issue.',
  },
  prompt:
    'Build a vertical timeline for the order’s journey: a line down the left with a marker per event, each event showing a plain-language title and its time. Mark completed events with a filled tick, the current one with an accent ring and a “Now” label, and upcoming ones faded with expected times. Use an ordered list for screen readers, put the newest event at the bottom, and keep it readable on narrow screens.',
};
