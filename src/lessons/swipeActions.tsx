import { useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Reveal = 'nothing' | 'label';
type Cancel = 'instant' | 'undo';

const WALKS = [
  ['09:00', 'Biscuit', 'Riverside, 1 hour'],
  ['10:30', 'Pepper', 'Park loop, 45 min'],
  ['12:00', 'Mochi & Kiwi', 'Woods, 1 hour'],
  ['14:00', 'Fudge', 'Beach, 1 hour'],
  ['16:00', 'Bear', 'Park loop, 30 min'],
] as const;

/** A park path: trees, a bench, a lead hanging on a post, paw prints on the path. */
function Park({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M280 440 Q330 380 350 340 Q370 380 420 440Z" fill="#C8C8C0" />
        <g {...ink}>
          {[60, 620].map((tx, i) => (
            <g key={tx}>
              <path d={`M${tx} 340 v-90`} fill="none" strokeWidth="8" />
              <circle cx={tx} cy={210 - i * 10} r={60 + i * 10} fill={i ? '#333333' : '#C8C8C0'} strokeWidth="4" />
            </g>
          ))}
          <path d="M128 340 v-24 h70 v24 M124 316 h78 M128 300 h70" fill="none" strokeWidth="4" />
          <path d="M520 340 v-80 M520 268 q14 10 6 30" fill="none" strokeWidth="4" />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={340 + (i % 2) * 18} cy={420 - i * 22} r="4" fill="#333333" />
        ))}
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SwipeActionsStage({ beat, done, showMe }: StageProps) {
  const [reveal, setReveal] = useState<Reveal>('nothing');
  const [cancel, setCancel] = useState<Cancel>('instant');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { reveal: () => setReveal('label'), cancel: () => setCancel('undo') });
  const revealing = beat === 'reveal';
  const cancelling = beat === 'cancel';
  const labelled = revealing ? reveal === 'label' : true;
  const gone = cancelling && cancel === 'instant';
  const undo = !revealing && (!cancelling || cancel === 'undo');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Park>
        <div className="relative mx-auto w-[260px] h-[360px] rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Today’s walks · Sat</p>
          <ul className="m-0 p-0 list-none">
            {WALKS.map(([time, dog, where], i) => {
              const sliding = i === 0;
              const cancelled = !revealing && i === 3;
              if (cancelled && gone) return null;
              return (
                <li key={dog} className="relative h-[50px] overflow-hidden border-b border-[#C8C8C0]">
                  {sliding && (
                    <span className="absolute inset-y-0 left-0 flex w-[44%] items-center gap-1 bg-[#F5E642] pl-3 text-xs font-semibold">
                      {labelled && (
                        <>
                          <Check aria-hidden="true" className="h-4 w-4" /> Done
                        </>
                      )}
                    </span>
                  )}
                  {cancelled && undo ? (
                    <span className="absolute inset-0 flex items-center justify-between bg-[#333333] px-3 text-xs text-[#F7F7F2]">
                      <span className="inline-flex items-center gap-1">
                        <X aria-hidden="true" className="h-3.5 w-3.5" /> Fudge’s walk cancelled
                      </span>
                      <span className="font-semibold underline">Undo</span>
                    </span>
                  ) : (
                    <span className={`absolute inset-0 flex items-center gap-2 bg-[#F7F7F2] px-3 ${sliding ? 'translate-x-[44%] shadow-[-4px_0_8px_rgba(16,16,16,0.2)]' : ''}`}>
                      <span className="font-mono text-[11px]">{time}</span>
                      <span className="min-w-0 text-[11px] leading-tight">
                        <span className="block font-semibold">{dog}</span>
                        <span className="block truncate">{where}</span>
                      </span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {gone && <p className="m-0 px-3 py-2 font-mono text-[10px] text-[#333333]">4 walks left. Wait, wasn’t that Fudge?</p>}
          {named && <Tag className="absolute right-2 top-9">Says what it does, can be undone</Tag>}
        </div>
      </Park>
      {revealing && (
        <Toggles<Reveal>
          label="As Bo slides a walk to the right"
          options={[
            { id: 'nothing', label: 'Plain yellow behind it' },
            { id: 'label', label: 'A tick and the word “Done”' },
          ]}
          value={reveal}
          onPick={(next) => {
            setReveal(next);
            if (next === 'label') pass('label');
            else setHint('Yellow, but yellow for what? Done? Delete? Bo lets go and hopes.');
          }}
        />
      )}
      {cancelling && (
        <Toggles<Cancel>
          label="Sliding left cancels a walk. Then"
          options={[
            { id: 'instant', label: 'The walk vanishes' },
            { id: 'undo', label: 'It says so, with Undo' },
          ]}
          value={cancel}
          onPick={(next) => {
            setCancel(next);
            if (next === 'undo') pass('undo');
            else setHint('A thumb slipped on a bumpy path, and Fudge’s walk is gone. Which one was it?');
          }}
        />
      )}
      {(revealing || cancelling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const swipeActionsLesson: Lesson = {
  slug: 'swipe-actions',
  Stage: SwipeActionsStage,
  beats: [
    {
      id: 'reveal',
      step: 'Reveal',
      kind: 'task',
      say: 'Bo walks dogs all day, phone in one hand, leads in the other. After each walk, she slides it to the right to mark it done.',
      detail: 'Decide what shows behind the walk as it slides.',
      replies: {
        label: 'A tick and “Done” appear as the row moves. Bo knows what will happen before she lets go.',
        shown: 'Showing the action’s icon and name behind the row tells people what will happen before they let go.',
      },
    },
    {
      id: 'cancel',
      step: 'Cancel',
      kind: 'task',
      say: 'Sliding the other way cancels a walk. On a bumpy path, a thumb can slip.',
      detail: 'Decide what happens after a cancel.',
      replies: {
        undo: '“Fudge’s walk cancelled · Undo” stays for a few seconds. A slip costs one tap.',
        shown: 'Saying what was cancelled, with Undo, makes a slipped swipe cost one tap.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do sliding actions on list rows belong?',
      options: [
        { label: 'Quick, frequent actions on a phone list', reply: 'Yes. Done, archive, snooze: one flick per item.' },
        { label: 'As the only way to do something', reply: 'Nobody can see a swipe. Always offer the same action in a menu or button too.' },
        { label: 'A table on a desktop screen', reply: 'Mice don’t swipe. Use buttons or a menu on each row.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are swipe actions.',
    plain: 'Actions you trigger by sliding a list row sideways on a phone. The action’s icon and name appear behind the row, and anything risky can be undone.',
    alsoCalled: ['Swipe to archive', 'Swipe gestures', 'Leading and trailing actions'],
    seenIn: 'Gmail and Apple Mail (archive and delete), Things and Todoist, and the iPhone’s Messages list.',
  },
  prompt:
    'Add swipe actions to the list rows on touch devices: swiping right reveals a “Done” action (icon plus label, accent background), swiping left a “Cancel” action. Rows follow the finger, commit past 40% of the width, and snap back otherwise. After cancelling, replace the row with “Walk cancelled · Undo” for 5 seconds. Offer the same actions in a row menu for mouse, keyboard and screen reader users.',
};
