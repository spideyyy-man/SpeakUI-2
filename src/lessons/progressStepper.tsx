import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Sign = 'none' | 'number' | 'named';

const STOPS = ['Route', 'Huts', 'Gear', 'Pay'];
const SPOTS = [
  [78, 170],
  [248, 128],
  [430, 86],
  [612, 40],
] as const;

/** A mountain with a trail: every stop of the booking is a post along the path. */
function Mountain({ at, sign, children }: { at: number; sign: Sign; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 216" className="block w-full" role="img" aria-label={sign === 'named' ? `Stop ${at + 1} of 4: ${STOPS[at]}` : sign === 'number' ? `Stop ${at + 1}` : 'A trail up a mountain'}>
        <circle cx="90" cy="50" r="20" fill="#F5E642" {...ink} />
        <path d="M0 216 V180 L180 120 L330 96 L470 54 L622 8 L700 60 V216Z" fill="#A5A59D" {...ink} />
        <path d="M622 8 l-46 14 l22 6 l18 12 l22 -10 l30 6Z" fill="#F7F7F2" {...ink} />
        <path d="M0 216 V206 L210 170 L420 178 L700 130 V216Z" fill="#333333" />
        <path d={`M${SPOTS.map(([px, py]) => `${px} ${py}`).join(' L')}`} fill="none" stroke="#101010" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
        {sign === 'named' &&
          SPOTS.map(([px, py], i) => (
            <g key={STOPS[i]}>
              <circle cx={px} cy={py} r="17" fill={i < at ? '#101010' : i === at ? '#F5E642' : '#F7F7F2'} {...ink} strokeWidth="3" />
              {i < at ? (
                <path d={`M${px - 7} ${py} l5 6 l9 -11`} fill="none" stroke="#F7F7F2" strokeWidth="3" />
              ) : (
                <text x={px} y={py + 6} textAnchor="middle" fontSize="17" fontWeight="700">
                  {i + 1}
                </text>
              )}
              <text x={px} y={py - 26} textAnchor="middle" fontSize="21" fontWeight="700" stroke="#F7F7F2" strokeWidth="5" paintOrder="stroke">
                {STOPS[i]}
              </text>
            </g>
          ))}
        {sign !== 'named' && <circle cx={SPOTS[at]![0]} cy={SPOTS[at]![1]} r="10" fill="#F5E642" {...ink} strokeWidth="3" />}
        {sign === 'number' && (
          <g>
            <path d="M430 76 V60" {...ink} />
            <rect x="386" y="26" width="88" height="34" fill="#F7F7F2" {...ink} />
            <text x="430" y="50" textAnchor="middle" fontSize="20" fontWeight="700">
              Stop 3
            </text>
          </g>
        )}
      </svg>
      <div className="border-t-2 border-[#101010] bg-[#F7F7F2] p-3 sm:px-6 sm:py-4">{children}</div>
    </div>
  );
}

function ProgressStepperStage({ beat, done, showMe }: StageProps) {
  const [sign, setSign] = useState<Sign>('none');
  const [at, setAt] = useState(3);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { far: () => setSign('named'), back: () => setAt(1) });
  const going = beat === 'back';
  const here = beat === 'far' ? 2 : going ? at : 2;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Mountain at={here} sign={beat === 'far' ? sign : 'named'}>
        {going ? (
          <div>
            <p className="m-0 mb-2 text-sm font-semibold">{at === 3 ? 'Pay for two nights at Ridge Hut' : `${STOPS[at]}: your answers are still here`}</p>
            <div role="group" aria-label="Stops on this trip" className="grid grid-cols-4 gap-1.5 sm:gap-3">
              {STOPS.map((stop, i) => (
                <button
                  key={stop}
                  type="button"
                  aria-current={at === i ? 'step' : undefined}
                  onClick={() => {
                    setAt(i);
                    if (i === 1) pass('back');
                    else if (i === 3) setHint('You’re already here. The wrong nights are two stops back.');
                    else setHint(i === 0 ? 'That’s the route. The nights are one stop further on.' : 'That’s your gear. The nights are one stop before it.');
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 min-h-[52px] border-2 border-[#101010] text-sm font-semibold hover:bg-[#E8E8E2] ${at === i ? 'bg-[#F5E642]' : ''}`}
                >
                  {i < 3 ? <Check aria-hidden="true" className="w-4 h-4" /> : <span aria-hidden="true">4</span>}
                  {stop}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative flex items-center justify-between gap-3">
            <div className="text-sm">
              <p className="m-0 font-display font-bold text-base">Do you need boots?</p>
              <p className="m-0">You’ve answered eleven questions so far.</p>
            </div>
            <span aria-hidden="true" className="shrink-0 bg-[#101010] text-[#F7F7F2] px-4 py-2.5 text-sm font-semibold">
              Go on
            </span>
            {named && <Tag className="absolute right-0 -top-7 sm:-top-8">Done, here, still to come</Tag>}
          </div>
        )}
      </Mountain>
      {beat === 'far' && (
        <Toggles<Sign>
          label="What the trail tells you"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'number', label: 'Which stop this is' },
            { id: 'named', label: 'Every stop, by name' },
          ]}
          value={sign}
          onPick={(next) => {
            setSign(next);
            if (next === 'named') pass('named');
            else if (next === 'number') setHint('Stop 3 of how many? It could be 4, or 40.');
            else setHint('This is where people give up: they can’t see the end.');
          }}
        />
      )}
      {(beat === 'far' || going) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const progressStepperLesson: Lesson = {
  slug: 'progress-stepper',
  Stage: ProgressStepperStage,
  beats: [
    {
      id: 'far',
      step: 'How far',
      kind: 'task',
      say: 'You’re booking a trek, and the questions keep coming.',
      detail: 'Choose what the trail should tell a tired walker.',
      replies: {
        named: 'Two behind you, one ahead, and you know its name. That’s worth finishing.',
        shown: 'With every stop named, you see two behind you and one ahead. That’s worth finishing.',
      },
    },
    {
      id: 'back',
      step: 'Go back',
      kind: 'task',
      say: 'You’re about to pay, and the nights are wrong.',
      detail: 'Go straight back to the stop where you chose the huts.',
      replies: {
        back: 'Straight to Huts, with everything you filled in still there. Nobody has to start again.',
        shown: 'Press Huts and you’re there, with everything still filled in. Nobody has to start again.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which of these deserves a trail with stops?',
      options: [
        { label: 'A purchase with four screens, in order', reply: 'Yes. It’s long enough to wonder how far it goes, and the order is fixed.' },
        { label: 'Signing in with a name and a password', reply: 'That’s one small screen. Signposting it makes it feel longer than it is.' },
        { label: 'Settings you can change in any order', reply: 'Numbers would promise an order that isn’t there. Use plain sections.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a stepper.',
    plain: 'A short row of named steps at the top of a long task. It shows what’s done, where you are and what’s left, and lets you go back.',
    alsoCalled: ['Progress stepper', 'Step indicator', 'Wizard steps'],
    seenIn: 'The checkout in online shops, booking a flight, and the first setup of a new phone.',
  },
  prompt:
    'Add a stepper to this four-step checkout: an ordered list of named steps with a number, a tick for finished ones, and a clear highlight plus aria-current="step" on the current one. Finished steps are buttons that go back without losing anything; later steps are not clickable yet. Validate one step at a time, and keep the answers if the page reloads. Under 640px, collapse it to “Step 3 of 4: Gear” with a thin bar. Move focus to the new step’s heading when it changes, and don’t use a stepper for fewer than three steps.',
};
