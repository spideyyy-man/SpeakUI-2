import { useState, type ReactNode } from 'react';
import { Flame, Leaf, Minus, Plus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Surface = 'stickers' | 'moulded';
type Pressed = 'faint' | 'clear';

const RAISED = 'shadow-[-6px_-6px_12px_#F7F7F2,6px_6px_12px_#A5A59D]';
const RAISED_SM = 'shadow-[-3px_-3px_6px_#F7F7F2,3px_3px_6px_#A5A59D]';
const SUNK = 'shadow-[inset_4px_4px_8px_#A5A59D,inset_-4px_-4px_8px_#F7F7F2]';

/** A hallway: coat hooks with a scarf, a radiator under a wall box. */
function Hallway({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M30 210 h140" fill="none" strokeWidth="6" />
          {[56, 100, 144].map((x) => (
            <path key={x} d={`M${x} 210 v14 q0 6 6 6`} fill="none" strokeWidth="3" />
          ))}
          <path d="M92 226 q-10 40 -4 90 h20 q-6 -50 4 -90Z" fill="#F5E642" strokeWidth="2.5" />
          <path d="M520 370 v-80 h150 v80" fill="none" strokeWidth="3" />
          <path d="M520 300 h150 v54 h-150Z" fill="#F7F7F2" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${534 + i * 20} 304 v46`} fill="none" strokeWidth="2" />
          ))}
          <rect x="574" y="226" width="40" height="40" rx="8" fill="#F7F7F2" strokeWidth="2.5" />
          <circle cx="594" cy="246" r="10" fill="none" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function NeumorphismStage({ beat, done, showMe }: StageProps) {
  const [surface, setSurface] = useState<Surface>('stickers');
  const [pressed, setPressed] = useState<Pressed>('faint');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { surface: () => setSurface('moulded'), pressed: () => setPressed('clear') });
  const surfacing = beat === 'surface';
  const pressing = beat === 'pressed';
  const stickers = surfacing && surface === 'stickers';
  const faint = surfacing || (pressing && pressed === 'faint');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Hallway>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010]">
          <p className="m-0 flex justify-between px-4 pb-1 pt-3 font-mono text-[9px]">
            <span>Hallway · Heating</span>
            <span>18:40</span>
          </p>
          <div className="mt-3 flex justify-center">
            <div
              className={`flex h-[128px] w-[128px] items-center justify-center rounded-full ${stickers ? 'border-2 border-[#101010] bg-[#F5E642] shadow-[4px_4px_0_#101010]' : `bg-[#E8E8E2] ${RAISED}`}`}
            >
              <div className={`flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full ${stickers ? 'border-2 border-[#101010] bg-[#F7F7F2]' : SUNK}`}>
                <span className="font-display text-[32px] font-bold leading-none">21°</span>
                <span className="mt-1 font-mono text-[8px] text-[#333333]">heating to 21°</span>
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-center gap-6">
            {[Minus, Plus].map((I, i) => (
              <span
                key={i}
                className={`flex h-10 w-10 items-center justify-center rounded-full ${stickers ? `border-2 border-[#101010] shadow-[3px_3px_0_#101010] ${i ? 'bg-[#333333] text-[#F7F7F2]' : 'bg-[#C8C8C0]'}` : RAISED_SM}`}
              >
                <I aria-hidden="true" className="h-4 w-4" />
              </span>
            ))}
          </div>
          <div className="mt-5 flex justify-center gap-3 text-[10px] font-semibold">
            <span
              className={`flex items-center gap-1 rounded-full px-3 py-2 ${stickers ? 'border-2 border-[#101010] bg-[#F5E642] shadow-[3px_3px_0_#101010]' : faint ? SUNK : `${SUNK} bg-[#F5E642]`}`}
            >
              <Flame aria-hidden="true" className="h-3.5 w-3.5" /> {faint || stickers ? 'Boost' : 'Boost on'}
            </span>
            <span className={`flex items-center gap-1 rounded-full px-3 py-2 ${stickers ? 'border-2 border-[#101010] bg-[#F7F7F2] shadow-[3px_3px_0_#101010]' : RAISED_SM}`}>
              <Leaf aria-hidden="true" className="h-3.5 w-3.5" /> Eco
            </span>
          </div>
          <p className="m-0 mt-auto px-4 py-2 font-mono text-[11px] leading-tight text-[#333333]">
            {stickers ? 'Stickers on a toy, not the white box on the wall' : faint ? 'Is Boost on? Only a faint shadow says so.' : 'Soft and moulded, and Boost is clearly on'}
          </p>
          {named && <Tag className="absolute right-2 top-[30px]">Moulded from the surface</Tag>}
        </div>
      </Hallway>
      {surfacing && (
        <Toggles<Surface>
          label="The dial and buttons are drawn"
          options={[
            { id: 'stickers', label: 'In bright colours with hard black shadows' },
            { id: 'moulded', label: 'In the panel’s own colour, lit top-left, shaded bottom-right' },
          ]}
          value={surface}
          onPick={(next) => {
            setSurface(next);
            if (next === 'moulded') pass('moulded');
            else setHint('Yellow, grey and black stickers with hard shadows. It looks like a toy, not the calm white thermostat on the wall.');
          }}
        />
      )}
      {pressing && (
        <Toggles<Pressed>
          label="When Boost is on, it"
          options={[
            { id: 'faint', label: 'Just sinks in, nothing else' },
            { id: 'clear', label: 'Sinks in, turns yellow and says “on”' },
          ]}
          value={pressed}
          onPick={(next) => {
            setPressed(next);
            if (next === 'clear') pass('clear');
            else setHint('The only difference is a faint shadow. Her dad can’t tell Boost is on, and the heating runs all afternoon.');
          }}
        />
      )}
      {(surfacing || pressing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const neumorphismLesson: Lesson = {
  slug: 'neumorphism',
  Stage: NeumorphismStage,
  beats: [
    {
      id: 'surface',
      step: 'Surface',
      kind: 'task',
      say: 'Pilar designs the app for a smart thermostat. She wants it to feel like the device itself: one piece of soft white plastic, with the controls moulded into it.',
      detail: 'Decide how the controls are drawn.',
      replies: {
        moulded: 'Each control is the panel’s own colour, with a pale edge top-left and a soft shadow bottom-right. They look pressed up out of the plastic.',
        shown: 'Giving controls the background’s own colour, a light edge and a soft shadow makes them look moulded from the surface.',
      },
    },
    {
      id: 'pressed',
      step: 'Pressed',
      kind: 'task',
      say: 'Boost is on. Pilar’s dad checks the app without his glasses.',
      detail: 'Decide how a button that’s on looks.',
      replies: {
        clear: 'It sinks in, turns yellow and says “Boost on”. Still soft, but no doubt about what’s running.',
        shown: 'Soft shadows alone are too faint to show what’s on. Add colour, an icon or a label to anything people must read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does this soft, moulded look work?',
      options: [
        { label: 'A few large controls on a calm, single-purpose screen', reply: 'Yes. Big, simple, tactile controls.' },
        { label: 'Dense forms and data tables', reply: 'Low contrast everywhere makes fields and edges hard to find.' },
        { label: 'Buttons that only show state with shadows', reply: 'Faint shadows fail people with low vision. Add colour, borders or labels.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called neumorphism.',
    plain: 'A soft style where controls share the background’s colour and look moulded from it, with a light edge on one side and a soft shadow on the other. It needs extra colour or labels to stay readable.',
    alsoCalled: ['Soft UI', 'New skeuomorphism', 'Extruded UI'],
    seenIn: 'Smart home and music apps, calculator and clock concepts, and a wave of Dribbble designs from 2020.',
  },
  prompt:
    'Style the thermostat in neumorphism: background #E8E8E2 everywhere; raised controls get box-shadow: -6px -6px 12px #F7F7F2, 6px 6px 12px #A5A59D; pressed controls use the same shadows inset. Because contrast is low, give every on state a colour (#F5E642), an icon and a text label, keep text at 4.5:1 contrast, and use the style only for a few large controls.',
};
