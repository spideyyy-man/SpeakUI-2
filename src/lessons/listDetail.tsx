import { useState, type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Open = 'page' | 'popup' | 'beside';
type Small = 'squeeze' | 'swap';

const PETS = [
  { name: 'Biscuit', kind: 'Dog · 7 years', why: 'Limping, front left paw', weight: '24.6 kg', next: 'X-ray at 11:30' },
  { name: 'Pepper', kind: 'Cat · 3 years', why: 'Not eating since Sunday', weight: '4.1 kg', next: 'Blood test, then fluids' },
  { name: 'Mochi', kind: 'Rabbit · 2 years', why: 'Teeth check', weight: '1.9 kg', next: 'Trim the front teeth' },
  { name: 'Kiwi', kind: 'Parrot · 31 years', why: 'Pulling out feathers', weight: '0.4 kg', next: 'Talk about diet and boredom' },
];
const PICKED = PETS[1]!;

function List({ tight = false }: { tight?: boolean }) {
  return (
    <ul className="m-0 p-0 list-none">
      {PETS.map((p) => (
        <li key={p.name} className={`border-b border-[#C8C8C0] ${tight ? 'px-1.5 py-1.5' : 'px-2.5 py-2'} ${p === PICKED ? 'bg-[#F5E642]' : ''}`}>
          <span className="block text-xs font-semibold">{p.name}</span>
          <span className="block text-[11px]">{p.kind}</span>
        </li>
      ))}
    </ul>
  );
}

function Detail({ tight = false }: { tight?: boolean }) {
  return (
    <div className={tight ? 'px-1.5 py-1.5' : 'px-3 py-2.5'}>
      <p className={`m-0 font-display font-bold leading-tight ${tight ? 'text-sm' : 'text-lg'}`}>{PICKED.name}</p>
      <p className="m-0 text-[11px]">{PICKED.kind}</p>
      <dl className="m-0 mt-2 grid gap-1 text-[11px]">
        {[
          ['Here for', PICKED.why],
          ['Weight', PICKED.weight],
          ['Next', PICKED.next],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="font-semibold">{k}</dt>
            <dd className="m-0">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The vet’s waiting room: a patient dog, a cat carrier, the weighing scale and a paw-print poster. */
function WaitingRoom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M40 370 v-40 q0 -30 30 -36 l6 -34 l14 10 l10 -10 l2 40 q24 20 24 70Z" fill="#F7F7F2" />
          <circle cx="86" cy="276" r="3" fill="#101010" />
          <path d="M570 370 v-60 h90 v60Z" fill="#F5E642" />
          <path d="M582 322 h66 v36 h-66Z" fill="#333333" />
          {[594, 606, 618, 630].map((bx) => (
            <path key={bx} d={`M${bx} 322 v36`} fill="none" stroke="#C8C8C0" strokeWidth="2" />
          ))}
          <path d="M150 370 v-10 h90 v10Z M180 360 v-14 h30 v14Z" fill="#E8E8E2" />
          <path d="M590 80 h80 v100 h-80Z" fill="#F7F7F2" strokeWidth="4" />
          <circle cx="630" cy="138" r="14" fill="#333333" stroke="none" />
          {[
            [612, 112],
            [626, 104],
            [642, 106],
            [654, 118],
          ].map(([tx, ty]) => (
            <circle key={tx} cx={tx} cy={ty} r="6" fill="#333333" stroke="none" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[110px] sm:pt-8 sm:pb-[80px]">{children}</div>
    </div>
  );
}

function ListDetailStage({ beat, done, showMe }: StageProps) {
  const [open, setOpen] = useState<Open>('page');
  const [small, setSmall] = useState<Small>('squeeze');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { open: () => setOpen('beside'), phone: () => setSmall('swap') });
  const opening = beat === 'open';
  const narrow = beat === 'phone';
  const how: Open = opening ? open : 'beside';

  let screen: ReactNode;
  if (narrow) {
    screen = (
      <div className="relative mx-auto w-[220px] h-[300px] rounded-[24px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
        <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Waiting room · phone</p>
        {small === 'squeeze' ? (
          <div className="grid grid-cols-2 divide-x-2 divide-[#101010]">
            <List tight />
            <Detail tight />
          </div>
        ) : (
          <>
            <p className="m-0 flex items-center gap-0.5 border-b border-[#C8C8C0] px-2 py-1.5 text-xs font-semibold">
              <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Waiting room
            </p>
            <Detail />
          </>
        )}
      </div>
    );
  } else {
    screen = (
      <div className="relative border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
        <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Waiting room · 4 patients</p>
        {how === 'page' && (
          <div className="min-h-[210px]">
            <p className="m-0 flex items-center gap-0.5 border-b border-[#C8C8C0] px-2 py-1.5 text-xs font-semibold">
              <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Back to the waiting room
            </p>
            <Detail />
          </div>
        )}
        {how === 'popup' && (
          <div className="relative min-h-[210px]">
            <List />
            <span aria-hidden="true" className="absolute inset-0 bg-[rgba(16,16,16,0.5)]" />
            <div className="absolute left-1/2 top-4 w-[70%] -translate-x-1/2 border-2 border-[#101010] bg-[#F7F7F2]">
              <Detail />
            </div>
          </div>
        )}
        {how === 'beside' && (
          <div className="grid min-h-[210px] grid-cols-[38%_1fr] divide-x-2 divide-[#101010]">
            <List />
            <Detail />
          </div>
        )}
        {named && <Tag className="absolute right-3 -top-3">The list stays, the details change</Tag>}
      </div>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <WaitingRoom>{screen}</WaitingRoom>
      {opening && (
        <Toggles<Open>
          label="Picking a patient"
          options={[
            { id: 'page', label: 'Opens a new page' },
            { id: 'popup', label: 'Opens a box over the list' },
            { id: 'beside', label: 'Shows beside the list' },
          ]}
          value={open}
          onPick={(next) => {
            setOpen(next);
            if (next === 'beside') pass('beside');
            else if (next === 'popup') setHint('The box hides the list. To go from Pepper to Mochi, close it and start again.');
            else setHint('Back, next patient, back, next patient. Thirty times a morning, and the list loses its place each time.');
          }}
        />
      )}
      {narrow && (
        <Toggles<Small>
          label="On a phone"
          options={[
            { id: 'squeeze', label: 'Both, squeezed side by side' },
            { id: 'swap', label: 'The list, then the details with a Back arrow' },
          ]}
          value={small}
          onPick={(next) => {
            setSmall(next);
            if (next === 'swap') pass('swap');
            else setHint('Two strips of words, two at a line. Nobody can read Pepper’s notes.');
          }}
        />
      )}
      {(opening || narrow) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const listDetailLesson: Lesson = {
  slug: 'list-detail',
  Stage: ListDetailStage,
  beats: [
    {
      id: 'open',
      step: 'Open',
      kind: 'task',
      say: 'The vet nurse goes through thirty patients a morning, one after another.',
      detail: 'Choose what happens when she picks a patient from the waiting list.',
      replies: {
        beside: 'Pepper’s notes appear on the right, and the list stays put on the left. One click to the next patient.',
        shown: 'Showing the notes beside the list keeps her place, so the next patient is one click away.',
      },
    },
    {
      id: 'phone',
      step: 'Phone',
      kind: 'task',
      say: 'On a home visit, the vet opens the same waiting list on a phone.',
      detail: 'Decide how the list and the notes share the small screen.',
      replies: {
        swap: 'The list fills the screen; a tap shows the notes, with a Back arrow to the list. One thing at a time, both readable.',
        shown: 'On a phone, the list comes first and the notes replace it, with a Back arrow to return.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a list with the details beside it work best?',
      options: [
        { label: 'Going through many similar items, one by one', reply: 'Yes. Email, patients, files, orders: pick one, read it, pick the next.' },
        { label: 'A single article', reply: 'There’s nothing to pick from. Give the article the whole width.' },
        { label: 'A landing page', reply: 'Visitors read it from top to bottom. There’s no list to work through.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a list-detail layout.',
    plain: 'A list on one side and the chosen item’s details on the other, so people can work through items without losing their place. On a phone the two take turns.',
    alsoCalled: ['Master-detail', 'Two-pane layout', 'Inbox layout'],
    seenIn: 'Gmail and Outlook, the Files app, and the settings on a Mac or an iPad.',
  },
  prompt:
    'Build a list-detail layout: a scrollable list on the left (about 320px) and the selected item’s details on the right. Selecting an item highlights it, updates the details and the URL (/patients/pepper) without reloading, and keeps the list’s scroll position. Support arrow keys to move through the list. Under 768px show only the list, and open the details as their own view with a Back button that returns to the same spot.',
};
