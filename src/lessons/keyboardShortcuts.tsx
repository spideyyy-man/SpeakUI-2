import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Which = 'every' | 'rare' | 'often';
type Learn = 'nowhere' | 'card' | 'button';

const ACTIONS = [
  { id: 'in', label: 'Check in', key: 'C' },
  { id: 'renew', label: 'Renew', key: 'N' },
  { id: 'damage', label: 'Report damage', key: 'R' },
  { id: 'delete', label: 'Delete member', key: 'D' },
];

/** The library’s returns desk: shelves of spines, the returns trolley, the scanner by the screen. */
function Library({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 400" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g {...ink}>
          {[40, 120, 200].map((sy) => (
            <g key={sy}>
              <path d={`M0 ${sy + 64} H120`} strokeWidth="5" />
              {Array.from({ length: 9 }, (_, i) => (
                <rect key={i} x={4 + i * 12.5} y={sy + 64 - (44 + ((i * 7 + sy) % 18))} width="11" height={44 + ((i * 7 + sy) % 18)} fill={['#F7F7F2', '#A5A59D', '#333333', '#F5E642', '#C8C8C0'][(i + sy) % 5]} strokeWidth="1.5" />
              ))}
            </g>
          ))}
          <path d="M590 330 V240 h100 V330 M590 285 h100" fill="none" strokeWidth="4" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={596 + i * 13} y={204 + ((i * 5) % 12)} width="11" height={36 - ((i * 5) % 12)} fill={i % 3 ? '#F7F7F2' : '#A5A59D'} strokeWidth="1.5" />
          ))}
          <circle cx="600" cy="342" r="10" fill="#333333" />
          <circle cx="680" cy="342" r="10" fill="#333333" />
        </g>
        <path d="M0 352 H700 V400 H0Z" fill="#333333" />
      </svg>
      <div className="relative p-3 sm:px-[140px] sm:pt-9 sm:pb-[70px]">{children}</div>
    </div>
  );
}

const Key = ({ k }: { k: string }) => (
  <kbd className="ml-1 rounded-[3px] border border-current px-1 font-mono text-[10px] leading-4">{k}</kbd>
);

function KeyboardShortcutsStage({ beat, done, showMe }: StageProps) {
  const [which, setWhich] = useState<Which>('every');
  const [learn, setLearn] = useState<Learn>('nowhere');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { which: () => setWhich('often'), learn: () => setLearn('button') });
  const choosing = beat === 'which';
  const teaching = beat === 'learn';
  const shownLearn: Learn = teaching ? learn : 'button';
  const tip = !choosing && shownLearn === 'button';

  const keyFor = (id: string) => {
    if (choosing) return which === 'every' || (which === 'rare' && id === 'delete') || (which === 'often' && id === 'in');
    return id === 'in' && shownLearn === 'button';
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Library>
        <div className="relative mx-auto max-w-[440px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between gap-2 px-2.5 py-1 border-b-2 border-[#101010] text-[11px] font-semibold">
            <span>Returns · Main desk</span>
            <span className="font-mono">214 today</span>
          </p>
          <div className="p-2.5 sm:p-3">
            <div className="flex gap-2.5 items-start">
              <svg viewBox="0 0 40 56" className="w-9 h-12 shrink-0" aria-hidden="true">
                <rect x="1" y="1" width="38" height="54" fill="#F5E642" stroke="#101010" strokeWidth="2" />
                <path d="M8 40 q12 -14 24 0" fill="none" stroke="#101010" strokeWidth="2" />
                <path d="M8 12 h24 M8 18 h16" stroke="#101010" strokeWidth="2" />
              </svg>
              <div className="min-w-0">
                <p className="m-0 font-display font-bold text-base sm:text-lg leading-tight">The Salt Road</p>
                <p className="m-0 text-xs">Due back 3 May · J. Moss</p>
              </div>
            </div>
            <div className={`mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5 ${tip ? 'gap-y-8' : ''}`}>
              {ACTIONS.map((a) => (
                <span
                  key={a.id}
                  className={`relative flex items-center justify-center border-2 border-[#101010] px-1 py-1.5 text-[11px] sm:text-xs font-semibold text-center ${a.id === 'in' ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}
                >
                  {a.label}
                  {keyFor(a.id) && <Key k={a.key} />}
                  {a.id === 'in' && tip && (
                    <span className="absolute z-10 left-0 top-full mt-1 whitespace-nowrap bg-[#333333] text-[#F7F7F2] px-1.5 py-0.5 text-[11px] font-normal">Check in · press C</span>
                  )}
                </span>
              ))}
            </div>
            <p className={`m-0 ${tip ? 'mt-9' : 'mt-5'} text-[11px] font-mono`}>{!choosing || which === 'often' ? 'C pressed 211 times today' : 'Mouse: about 3 seconds a book'}</p>
          </div>
          {!choosing && shownLearn === 'card' && (
            <span className="absolute -right-1 -bottom-3 rotate-3 border-2 border-[#101010] bg-[#F5E642] px-1.5 py-1 text-[11px] font-semibold">C = Check in</span>
          )}
          {named && <Tag className="absolute right-3 -top-3">One key, shown on its button</Tag>}
        </div>
      </Library>
      {choosing && (
        <Toggles<Which>
          label="Which job gets its own key"
          options={[
            { id: 'every', label: 'Every button' },
            { id: 'rare', label: 'Delete member' },
            { id: 'often', label: 'Check in' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'often') pass('often');
            else if (next === 'rare') setHint('Done twice a year, and now one slip of a finger away. That’s backwards.');
            else setHint('Four keys to learn, and one slip from C onto D deletes a member.');
          }}
        />
      )}
      {teaching && (
        <Toggles<Learn>
          label="Where new staff find out about it"
          options={[
            { id: 'nowhere', label: 'Nowhere, they’ll pick it up' },
            { id: 'card', label: 'On a card by the desk' },
            { id: 'button', label: 'On the button itself' },
          ]}
          value={learn}
          onPick={(next) => {
            setLearn(next);
            if (next === 'button') pass('button');
            else if (next === 'card') setHint('The card is under a coffee cup by Tuesday, and wrong after the next update.');
            else setHint('New staff never find out. A key nobody knows saves nobody time.');
          }}
        />
      )}
      {(choosing || teaching) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const keyboardShortcutsLesson: Lesson = {
  slug: 'keyboard-shortcuts',
  Stage: KeyboardShortcutsStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'The librarian checks in 300 books a day, one mouse click at a time.',
      detail: 'Pick which job deserves a single key.',
      replies: {
        often: 'Check in happens all day. One key, and the librarian’s hand never leaves the keyboard for the mouse.',
        shown: 'Check in is the job done all day, so it gets the single key. Rare and risky jobs don’t.',
      },
    },
    {
      id: 'learn',
      step: 'Learn',
      kind: 'task',
      say: 'A new librarian starts Monday. Nobody tells her about C.',
      detail: 'Decide where people discover the key.',
      replies: {
        button: 'The key sits on the button and in its hover label. Click it a few times, and the key teaches itself.',
        shown: 'Showing C on the button and in its hover label lets the key teach itself to anyone who clicks.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Who gains most from single keys for common jobs?',
      options: [
        { label: 'People doing the same job all day', reply: 'Yes. Librarians, editors, support staff: a few seconds saved hundreds of times.' },
        { label: 'First-time visitors', reply: 'They don’t know the keys and won’t stay to learn them. The buttons must work on their own.' },
        { label: 'People on phones', reply: 'No keyboard, no keys. Phones need big, clear buttons instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are keyboard shortcuts.',
    plain: 'Single keys or key combinations that do a common job without the mouse. They belong on frequent jobs, and the app shows them right where you’d click.',
    alsoCalled: ['Hotkeys', 'Key bindings', 'Accelerator keys'],
    seenIn: 'Ctrl+C and Ctrl+V everywhere, J and K in Gmail, and the ? key that lists them all in GitHub and Slack.',
  },
  prompt:
    'Add keyboard shortcuts for the three most frequent actions only (for example C to check in, N for next, / to focus search). Show each key in a <kbd> on its button and in its tooltip, and list them all in a dialog opened with ?. Ignore them while the user is typing in a field, never put destructive actions on a single key, avoid clashes with browser and screen reader keys, and set aria-keyshortcuts. Let people turn single-key shortcuts off or change them.',
};
