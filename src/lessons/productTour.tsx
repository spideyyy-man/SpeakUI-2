import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type How = 'manual' | 'labels' | 'steps';

const DIALS = [
  { id: 'speed', label: 'Speed', value: '95 kn', turn: 0.15, note: 'Airspeed in knots. Keep it between 60 and 120 near the field, and watch it on every turn.' },
  { id: 'height', label: 'Height', value: '600 m', turn: 0.55, note: 'Height above the sea. Stay above 300 m over town, and check it against the radio.' },
  { id: 'heading', label: 'Heading', value: '270°', turn: 0.75, note: 'Which way the nose points. Set the bug, then turn until the needle meets it.' },
  { id: 'fuel', label: 'Fuel', value: '¾', turn: 0.35, note: 'Fuel left in both tanks. Land with at least a quarter, and switch tanks every hour.' },
];

function Dial({ turn }: { turn: number }) {
  const a = (turn * 1.5 + 0.75) * Math.PI;
  return (
    <svg viewBox="0 0 60 60" className="w-12 h-12 sm:w-16 sm:h-16" aria-hidden="true">
      <circle cx="30" cy="30" r="27" fill="#101010" stroke="#A5A59D" strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => {
        const t = (i / 8) * 1.5 + 0.75;
        const c = Math.cos(t * Math.PI);
        const s = Math.sin(t * Math.PI);
        return <path key={i} d={`M${30 + c * 19} ${30 + s * 19} L${30 + c * 24} ${30 + s * 24}`} stroke="#E8E8E2" strokeWidth="2" />;
      })}
      <path d={`M30 30 L${30 + Math.cos(a) * 20} ${30 + Math.sin(a) * 20}`} stroke="#F5E642" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="30" r="3" fill="#F7F7F2" />
    </svg>
  );
}

/** A small plane on the ground: the windscreen onto the runway, the yoke, and the instrument panel. */
function Cockpit({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMin slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <rect width="700" height="150" fill="#E8E8E2" />
        <path d="M0 150 H700 V200 H0Z" fill="#A5A59D" />
        <path d="M300 200 L340 150 h20 L400 200Z" fill="#333333" />
        <path d="M348 156 v8 M350 172 v10 M350 188 v10" stroke="#F7F7F2" strokeWidth="2" />
        <g {...ink}>
          <path d="M80 60 q20 -14 40 0 q16 -10 30 4 h-70Z M500 40 q20 -14 40 0 q16 -10 30 4 h-70Z" fill="#F7F7F2" strokeWidth="2" />
          <path d="M0 0 L120 200 H0Z M700 0 L580 200 H700Z" fill="#333333" />
          <path d="M0 200 Q350 150 700 200 V440 H0Z" fill="#262623" stroke="#101010" />
          <path d="M310 440 V400 M390 440 V400 M280 400 h140" fill="none" stroke="#A5A59D" strokeWidth="10" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-14 sm:pt-[170px] sm:pb-[70px]">{children}</div>
    </div>
  );
}

function ProductTourStage({ beat, done, showMe }: StageProps) {
  const [how, setHow] = useState<How>('labels');
  const [stops, setStops] = useState(11);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { how: () => setHow('steps'), stops: () => setStops(4) });
  const choosing = beat === 'how';
  const counting = beat === 'stops';
  const way: How = choosing ? how : 'steps';
  const total = counting ? stops : 4;
  const at = Math.min(2, total);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Cockpit>
        <div className="relative mx-auto max-w-[520px]">
          <div className="relative grid grid-cols-4 gap-1.5 sm:gap-3 border-[5px] border-[#101010] bg-[#333333] px-1.5 py-3 text-[#E8E8E2]">
            {DIALS.map((d) => {
              const lit = way === 'steps' && d.id === 'height';
              return (
                <div
                  key={d.id}
                  className={`relative flex flex-col items-center gap-0.5 ${way === 'steps' && !lit ? 'opacity-25' : ''} ${lit ? 'outline outline-2 outline-[#F5E642] outline-offset-2' : ''}`}
                >
                  <Dial turn={d.turn} />
                  <span className="text-[11px] font-semibold">{d.label}</span>
                  <span className="font-mono text-[11px] text-[#C8C8C0]">{d.value}</span>
                  {way === 'labels' && (
                    <span className="absolute inset-x-0 top-0 border border-[#101010] bg-[#F7F7F2] p-1 text-[9px] sm:text-[10px] leading-tight text-[#101010]">{d.note}</span>
                  )}
                </div>
              );
            })}
            {way === 'manual' && (
              <span className="absolute inset-2 -rotate-2 flex flex-col items-center justify-center border-2 border-[#101010] bg-[#E8E8E2] text-[#101010] text-center">
                <span className="font-display font-bold text-base sm:text-lg">Pilot’s handbook</span>
                <span className="font-mono text-[11px]">212 pages · read before touching anything</span>
              </span>
            )}
          </div>
          {way === 'steps' && (
            <div className="relative mt-3 ml-[14%] mr-[6%] sm:ml-[22%] sm:mr-[16%] border-2 border-[#101010] bg-[#F7F7F2] text-[#101010] p-2.5">
              <span aria-hidden="true" className="absolute -top-[9px] left-6 h-4 w-4 rotate-45 border-l-2 border-t-2 border-[#101010] bg-[#F7F7F2]" />
              <p className="relative m-0 text-[13px] leading-snug">This is your height. Stay above 300 m over the town.</p>
              <div className="relative mt-2 flex items-center justify-between gap-2">
                <span className="flex flex-wrap items-center gap-1">
                  {Array.from({ length: total }, (_, i) => (
                    <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === at - 1 ? 'bg-[#101010]' : 'bg-[#C8C8C0]'}`} />
                  ))}
                  <span className="ml-1 font-mono text-[11px]">
                    {at} of {total}
                  </span>
                </span>
                <span className="flex shrink-0 gap-1.5 text-[11px] font-semibold">
                  <span className="underline">Skip</span>
                  <span className="bg-[#101010] text-[#F7F7F2] px-2 py-0.5">Next</span>
                </span>
              </div>
            </div>
          )}
          {named && <Tag className="absolute right-2 -top-4">One stop at a time, skippable</Tag>}
        </div>
      </Cockpit>
      {choosing && (
        <Toggles<How>
          label="How the student meets the panel"
          options={[
            { id: 'manual', label: 'Hand over the handbook' },
            { id: 'labels', label: 'Label every dial at once' },
            { id: 'steps', label: 'Point at one dial at a time' },
          ]}
          value={how}
          onPick={(next) => {
            setHow(next);
            if (next === 'steps') pass('steps');
            else if (next === 'manual') setHint('212 pages before the first flight. The student skims three and forgets them.');
            else setHint('Four notes at once, covering the very dials they explain. Where should the eye start?');
          }}
        />
      )}
      {counting && (
        <Slider
          label="Stops before the first flight"
          value={stops}
          min={1}
          max={12}
          step={1}
          readout={`${stops}`}
          onChange={(next) => {
            setStops(next);
            if (next >= 3 && next <= 5) pass('few');
            else if (next < 3) setHint('One or two stops, and nobody pointed out the fuel.');
            else setHint(`${next} stops before take-off. By the sixth, the student presses Next without reading.`);
          }}
        />
      )}
      {(choosing || counting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const productTourLesson: Lesson = {
  slug: 'product-tour',
  Stage: ProductTourStage,
  beats: [
    {
      id: 'how',
      step: 'How',
      kind: 'task',
      say: 'A student pilot sits in the cockpit for the first time. Every dial is new.',
      detail: 'Choose how they meet the panel.',
      replies: {
        steps: 'The rest goes dim, one dial lights up, and a single sentence explains it. Two of four: the student knows how far there is to go.',
        shown: 'Pointing at one dial at a time, with the rest dimmed and a count, lets the student take in one thing at a time.',
      },
    },
    {
      id: 'stops',
      step: 'Length',
      kind: 'task',
      say: 'The instructor wants to show eleven things before take-off.',
      detail: 'Choose how many stops the first walk round should have.',
      replies: {
        few: 'Speed, height, heading, fuel. Everything else can wait until the moment it’s needed.',
        shown: 'Three to five stops cover what the first flight needs. The rest can wait until it’s needed.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a short guided walk round help?',
      options: [
        { label: 'The first time someone opens something new', reply: 'Yes. A few stops at the start, always skippable, and never again unless asked.' },
        { label: 'Every time the app opens', reply: 'By the third time it’s a wall to click past.' },
        { label: 'To explain a button nobody understands', reply: 'If a button needs a guide, fix the button.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a product tour.',
    plain: 'A few stops shown one at a time the first time someone opens something new: the rest dimmed, one short note, a step count, and a way to skip.',
    alsoCalled: ['Onboarding tour', 'Coach marks', 'Walkthrough'],
    seenIn: 'The first time you open Notion, Figma or a new banking app, and the “What’s new” stops after an update.',
  },
  prompt:
    'Add a product tour for first-time users: 3–4 steps, each highlighting one element with a spotlight (the rest dimmed) and a popover with one sentence, “2 of 4”, Back, Next and Skip. Start it only on the first visit, remember when it was finished or skipped, and let people replay it from the Help menu. Move focus into each popover, close on Escape, keep the highlighted element on screen on small devices, and respect reduced motion.',
};
