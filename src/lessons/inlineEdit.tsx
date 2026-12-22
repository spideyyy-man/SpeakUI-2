import { useState, type ReactNode } from 'react';
import { Check, Pencil } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type How = 'page' | 'place';
type Leave = 'lost' | 'kept';

const TABLES = [
  { n: 1, name: 'Family', seats: 8 },
  { n: 2, name: 'Table 2', seats: 8 },
  { n: 3, name: 'Uni friends', seats: 10 },
  { n: 4, name: 'Work', seats: 6 },
];

/** A barn wedding venue: fairy lights between the beams, round tables, a cake on a stand. */
function Barn({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 140 L350 20 L700 140" fill="none" stroke="#333333" strokeWidth="10" />
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M0 ${90 + r * 40} Q350 ${150 + r * 40} 700 ${90 + r * 40}`} fill="none" stroke="#333333" strokeWidth="1.5" />
        ))}
        {Array.from({ length: 36 }, (_, i) => {
          const r = i % 3;
          const x = (Math.floor(i / 3) + 0.5) * (700 / 12);
          const t = x / 700;
          const y = (1 - t) * (1 - t) * (90 + r * 40) + 2 * (1 - t) * t * (150 + r * 40) + t * t * (90 + r * 40);
          return <circle key={i} cx={x} cy={y + 3} r="3" fill="#F5E642" />;
        })}
        <path d="M0 370 H700 V440 H0Z" fill="#141413" />
        <g {...ink} stroke="#141413">
          {[70, 630].map((tx) => (
            <g key={tx}>
              <ellipse cx={tx} cy="340" rx="56" ry="14" fill="#F7F7F2" />
              <path d={`M${tx - 50} 342 v28 M${tx + 50} 342 v28`} stroke="#F7F7F2" strokeWidth="4" fill="none" />
            </g>
          ))}
          <path d="M60 326 v-20 h20 v20Z M64 306 v-12 h12 v12Z" fill="#E8E8E2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[140px] sm:pt-[110px] sm:pb-[80px]">{children}</div>
    </div>
  );
}

function InlineEditStage({ beat, done, showMe }: StageProps) {
  const [how, setHow] = useState<How>('page');
  const [leave, setLeave] = useState<Leave>('lost');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { how: () => setHow('place'), leave: () => setLeave('kept') });
  const choosing = beat === 'how';
  const leaving = beat === 'leave';
  const mode: How = choosing ? how : 'place';
  const kept = !choosing && (!leaving || leave === 'kept');
  const editing = choosing && how === 'place';
  const newName = 'Cousins';

  let body: ReactNode;
  if (mode === 'page') {
    body = (
      <div className="px-3 py-3 text-xs">
        <p className="m-0 font-semibold">← Seating plan</p>
        <p className="m-0 mt-2 font-display font-bold text-base">Edit table 2</p>
        {['Table name', 'Seats', 'Shape', 'Notes for the venue'].map((f) => (
          <label key={f} className="mt-1.5 block">
            <span className="block text-[11px] font-semibold">{f}</span>
            <span className="block h-6 border-2 border-[#101010] px-1.5 leading-5">{f === 'Table name' ? 'Table 2' : f === 'Seats' ? '8' : f === 'Shape' ? 'Round' : ''}</span>
          </label>
        ))}
        <span className="mt-2 inline-block bg-[#101010] text-[#F7F7F2] px-3 py-1 text-[11px] font-semibold">Save and go back</span>
      </div>
    );
  } else {
    body = (
      <ul className="m-0 p-2 list-none grid grid-cols-2 gap-2">
        {TABLES.map((t) => {
          const isTwo = t.n === 2;
          return (
            <li key={t.n} className={`border-2 border-[#101010] px-2 py-1.5 ${isTwo ? 'bg-[#E8E8E2]' : ''}`}>
              <span className="block font-mono text-[10px]">Table {t.n}</span>
              {isTwo && editing ? (
                <span className="mt-0.5 flex h-6 items-center border-2 border-[#101010] bg-[#F7F7F2] px-1 text-xs font-semibold">
                  {newName}
                  <span className="ml-px inline-block h-4 w-0.5 bg-[#101010]" />
                </span>
              ) : (
                <span className="mt-0.5 flex h-6 items-center gap-1 text-xs font-semibold">
                  {isTwo && !choosing ? (kept ? newName : 'Table 2') : t.name}
                  {isTwo && choosing && <Pencil aria-hidden="true" className="h-3 w-3" />}
                  {isTwo && kept && <Check aria-hidden="true" className="h-3 w-3" />}
                </span>
              )}
              <span className="block text-[10px]">{t.seats} seats</span>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Barn>
        <div className="relative mx-auto max-w-[340px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Jess &amp; Arun · seating plan</span>
            {kept && <span className="font-normal text-[11px]">Saved</span>}
          </p>
          {body}
          {named && <Tag className="absolute right-3 -top-3">Click, type, done</Tag>}
        </div>
      </Barn>
      {choosing && (
        <Toggles<How>
          label="Renaming a table"
          options={[
            { id: 'page', label: 'An Edit button opens a form' },
            { id: 'place', label: 'Click the name and type over it' },
          ]}
          value={how}
          onPick={(next) => {
            setHow(next);
            if (next === 'place') pass('place');
            else setHint('Four boxes and a Save button to change one word. Then back to the plan, which has lost its scroll.');
          }}
        />
      )}
      {leaving && (
        <Toggles<Leave>
          label="Clicking somewhere else"
          options={[
            { id: 'lost', label: 'Throws the new name away' },
            { id: 'kept', label: 'Keeps it, with a small tick' },
          ]}
          value={leave}
          onPick={(next) => {
            setLeave(next);
            if (next === 'kept') pass('kept');
            else setHint('Jess typed “Cousins”, clicked the next table, and it went back to “Table 2”.');
          }}
        />
      )}
      {(choosing || leaving) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const inlineEditLesson: Lesson = {
  slug: 'inline-edit',
  Stage: InlineEditStage,
  beats: [
    {
      id: 'how',
      step: 'Rename',
      kind: 'task',
      say: 'Jess is planning the wedding seating. Table 2 needs a real name, and so do eleven others.',
      detail: 'Choose how she renames a table.',
      replies: {
        place: 'She clicks “Table 2”, it turns into a box with the text ready, and she types “Cousins”. The plan never moves.',
        shown: 'Clicking the name to turn it into a box right there lets people rename without leaving the page.',
      },
    },
    {
      id: 'leave',
      step: 'Leave',
      kind: 'task',
      say: 'Jess types “Cousins” and clicks straight on the next table.',
      detail: 'Decide what happens to the name she typed.',
      replies: {
        kept: 'It saves as she moves on, with a tick and “Saved”. Enter saves too, and Esc puts the old name back.',
        shown: 'Saving when people click away (and on Enter), with Esc to cancel, matches what they expect.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does changing text right where it sits work best?',
      options: [
        { label: 'Short names and titles people change often', reply: 'Yes. Table names, file names, list titles, column headings.' },
        { label: 'A long form with many fields', reply: 'Many fields at once need a proper form with one clear Save.' },
        { label: 'Text that must be checked before it changes', reply: 'A contract or a price needs a review step, not a quick click.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called inline editing.',
    plain: 'Changing text right where it’s shown: click it, it becomes a box, type, and it saves when you press Enter or click away. Esc puts it back.',
    alsoCalled: ['Edit in place', 'Click to edit', 'Editable label'],
    seenIn: 'Renaming files in Google Drive and Figma layers, Trello card titles, and Notion page names.',
  },
  prompt:
    'Make the table names editable inline: show the name as a button with a pencil on hover; clicking (or Enter) swaps it for a text input of the same size with the text selected. Save on Enter or blur, cancel on Escape, trim and reject empty names, show a brief “Saved” tick, keep focus in place, and roll back with a message if the save fails.',
};
