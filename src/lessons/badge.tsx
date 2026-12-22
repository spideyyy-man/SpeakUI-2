import { useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Mark = 'none' | 'dot' | 'count';
type Big = 'all' | 'tiny' | 'cap';

const FLATS = [
  { no: 1, name: 'Lind', post: 0 },
  { no: 2, name: 'Okafor', post: 0 },
  { no: 3, name: 'Reyes', post: 1 },
  { no: 4, name: 'Sato', post: 0 },
  { no: 5, name: 'Marsh', post: 3 },
  { no: 6, name: 'Weiss', post: 0 },
];

/** The entrance hall of a block of flats: ceiling lamp, letterboxes, plant and doormat. */
function Lobby({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#F7F7F2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 74" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M350 0 V24" {...ink} />
        <path d="M318 46 q0 -24 32 -24 q32 0 32 24Z" fill="#F5E642" {...ink} />
        <path d="M0 60 H700" stroke="#C8C8C0" strokeWidth="2" />
      </svg>
      <div className="px-3 pt-7 pb-5 sm:px-8 sm:pt-2 sm:pb-7">{children}</div>
      <div aria-hidden="true" className="relative h-9 sm:h-[104px] bg-[#C8C8C0] border-t-2 border-[#101010]">
        <svg viewBox="0 0 700 104" className="hidden sm:block absolute inset-x-0 -top-[42px] w-full">
          <g {...ink}>
            <path d="M74 92 L68 52 h52 l-6 40Z" fill="#333333" />
            <path d="M94 52 q-34 -10 -36 -46 q32 8 36 46 q-2 -38 22 -50 q14 30 -22 50 q6 -22 40 -24 q-6 26 -40 24Z" fill="#A5A59D" />
            <path d="M270 112 h160 l26 24 h-212Z" fill="#333333" />
            <path d="M560 40 h84 v52 h-84Z" fill="#F7F7F2" />
            <path d="M560 40 l42 28 l42 -28" fill="none" />
          </g>
          <path d="M284 120 h132" stroke="#A5A59D" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
      </div>
    </div>
  );
}

function BadgeStage({ beat, done, showMe }: StageProps) {
  const [mark, setMark] = useState<Mark>('none');
  const [big, setBig] = useState<Big>('all');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { who: () => setMark('count'), many: () => setBig('cap') });
  const first = beat === 'who';
  const shown: Mark = first ? mark : 'count';
  const size: Big = beat === 'many' ? big : 'cap';

  const marker = (post: number, no: number) => {
    const away = !first && no === 2;
    if ((post === 0 && !away) || shown === 'none') return null;
    if (shown === 'dot') return <span role="img" aria-label="Something inside" className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#F5E642] border-2 border-[#101010]" />;
    const text = !away ? String(post) : size === 'cap' ? '99+' : '1,284';
    return (
      <span
        className={`absolute -top-3 -right-2 flex items-center justify-center min-w-7 h-7 px-1.5 rounded-full bg-[#F5E642] border-2 border-[#101010] font-mono font-bold ${
          away && size === 'all' ? 'text-[17px] h-9! px-3!' : away && size === 'tiny' ? 'text-[6px]' : 'text-[13px]'
        }`}
      >
        {text}
      </span>
    );
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Lobby>
        <ul className="relative grid grid-cols-3 sm:grid-cols-6 gap-x-3 gap-y-5 m-0 p-0 list-none">
          {FLATS.map((f) => (
            <li key={f.no} className="relative border-2 border-[#101010] bg-[#E8E8E2] px-2 pt-2.5 pb-3 text-center">
              <span className="block text-[13px] font-semibold whitespace-nowrap">{f.name}</span>
              <span aria-hidden="true" className="block mx-auto mt-2 h-2.5 w-full bg-[#101010]" />
              <span className="flex items-center justify-between mt-3 text-xs">
                <span>Flat {f.no}</span>
                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full border-2 border-[#101010]" />
              </span>
              {marker(f.post, f.no)}
            </li>
          ))}
          {named && (
            <li className="absolute z-10 left-0 -bottom-4 sm:-bottom-5">
              <Tag>Nothing inside, no mark</Tag>
            </li>
          )}
        </ul>
      </Lobby>
      {first && (
        <Toggles<Mark>
          label="What each letterbox shows"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'dot', label: 'A dot' },
            { id: 'count', label: 'A number' },
          ]}
          value={mark}
          onPick={(next) => {
            setMark(next);
            if (next === 'count') pass('count');
            else if (next === 'dot') setHint('Now you know who has post, but not whether it’s one letter or ten.');
            else setHint('Everyone has to unlock their box to find out.');
          }}
        />
      )}
      {beat === 'many' && (
        <Toggles<Big>
          label="How a big number is written"
          options={[
            { id: 'all', label: 'In full' },
            { id: 'tiny', label: 'In full, but tiny' },
            { id: 'cap', label: 'Stop at 99+' },
          ]}
          value={big}
          onPick={(next) => {
            setBig(next);
            if (next === 'cap') pass('cap');
            else if (next === 'tiny') setHint('It fits, but nobody can read it from the door.');
            else setHint('It covers the name on the box.');
          }}
        />
      )}
      {(first || beat === 'many') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const badgeLesson: Lesson = {
  slug: 'badge',
  Stage: BadgeStage,
  beats: [
    {
      id: 'who',
      step: 'Who',
      kind: 'task',
      say: 'Four letters came today. Who should open their box?',
      detail: 'Choose a mark that says who has post, and how much.',
      replies: {
        count: 'One look from the door: Reyes has one, Marsh has three, and nobody else needs their key.',
        shown: 'A small number says who has post and how much. Reyes has one, Marsh has three.',
      },
    },
    {
      id: 'many',
      step: 'Too many',
      kind: 'task',
      say: 'Okafor runs a shop. That’s 1,284 letters.',
      detail: 'Make the number fit without hiding the name.',
      replies: {
        cap: 'Past a hundred, the exact figure changes nothing. “99+” says “a lot” and stays small.',
        shown: '“99+” says “a lot” and stays small. The exact figure can wait until the box is open.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a little number earn its place?',
      options: [
        { label: 'On things that pile up while you’re away', reply: 'Yes. Messages, tasks, items in a basket: it tells you whether opening it is worth your time.' },
        { label: 'On every item in the menu', reply: 'If everything asks for attention, nothing gets it. Keep it for what changes and matters.' },
        { label: 'On the button you want people to press', reply: 'It would read as something waiting inside. Make the button itself stronger instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a badge.',
    plain: 'A small mark on the corner of something, with a number or a word that tells you its state. It disappears when there’s nothing to say.',
    alsoCalled: ['Notification count', 'Counter bubble', 'Status pill'],
    seenIn: 'The number on your phone’s Messages icon, the count on a shopping basket, and “New” beside a menu item.',
  },
  prompt:
    'Add a notification badge to the inbox icon: a pill at the top-right corner, 20px high and growing sideways with its text, overlapping the icon by a quarter without covering it. Show the unread count, cap it at “99+”, and remove the badge completely at zero. Use a colour with at least 4.5:1 contrast for the digits and a 2px ring in the page colour. Put the count in the button’s accessible name (“Inbox, 3 unread”) and hide the badge itself from screen readers. When the count changes, scale it from 0.9 to 1 over 150ms, or not at all under prefers-reduced-motion.',
};
