import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type View = 'name' | 'date' | 'stage';
type Stage = 0 | 1 | 2;

const COLUMNS = ['Waiting', 'On the stand', 'Ready'];
const JOBS: Array<{ who: string; job: string; in: string; at: Stage }> = [
  { who: 'Ana', job: 'Brakes', in: 'Mon', at: 1 },
  { who: 'Ben', job: 'Chain', in: 'Tue', at: 0 },
  { who: 'Femi', job: 'Service', in: 'Wed', at: 0 },
  { who: 'Kit', job: 'Lights', in: 'Fri', at: 2 },
  { who: 'Ola', job: 'New tyre', in: 'Thu', at: 1 },
];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** A bike repair shop: tools on the pegboard above, a bike on the stand below. */
function Workshop({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] text-[#101010] overflow-hidden">
      <div className="bg-[radial-gradient(circle,#333333_1.4px,transparent_1.6px)] bg-[length:18px_18px]">
        <svg viewBox="0 0 700 84" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M70 12 v14 q-12 4 -12 16 q0 14 16 14 q16 0 16 -14 q0 -12 -12 -16 v-14Z" fill="#C8C8C0" />
            <path d="M150 12 h12 v28 h-12Z M146 40 h20 v34 h-20Z" fill="#333333" />
            <path d="M236 14 l8 30 l-14 30 M252 14 l-8 30 l14 30" fill="none" strokeWidth="5" />
            <circle cx="350" cy="44" r="30" fill="none" strokeWidth="6" />
            <circle cx="350" cy="44" r="4" fill="#101010" />
            <path d="M350 14 V74 M320 44 H380 M329 23 L371 65 M371 23 L329 65" fill="none" strokeWidth="1.5" />
            <path d="M450 22 h62 v12 h-22 v36 h-14 V34 h-26Z" fill="#F5E642" />
            <path d="M580 16 h56 l-6 54 h-44Z" fill="#F7F7F2" />
            <path d="M590 34 h36" fill="none" />
          </g>
        </svg>
        <div className="p-2 sm:px-6 sm:pb-6 sm:pt-1">{children}</div>
      </div>
    </div>
  );
}

function KanbanBoardStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [view, setView] = useState<View>('name');
  const [moved, setMoved] = useState(false);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { see: () => setView('stage'), move: () => setMoved(true) });
  const look: View = beat === 'see' ? view : 'stage';
  const moving = beat === 'move';
  const ready = moved || (beat !== 'see' && !moving);
  const at = (j: (typeof JOBS)[number]): Stage => (j.who === 'Ola' && ready ? 2 : j.at);

  const card = (j: (typeof JOBS)[number]) => (
    <motion.li
      key={j.who}
      layout={!reducedMotion}
      layoutId={reducedMotion ? undefined : `job-${j.who}`}
      transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
      className={`border-2 border-[#101010] px-2 py-1.5 sm:px-3 sm:py-2 ${j.who === 'Ola' ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'}`}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="font-display font-bold text-[15px] sm:text-base">{j.who}</span>
        {moving && at(j) < 2 && (
          <button
            type="button"
            aria-label={`Move ${j.who}’s bike on`}
            onClick={() => {
              if (j.who === 'Ola') {
                setMoved(true);
                pass('moved');
              } else setHint(`${j.who}’s bike still needs its ${j.job.toLowerCase()} done. Ola’s is the finished one.`);
            }}
            className="shrink-0 flex items-center justify-center w-11 h-11 -my-1.5 -mr-2 sm:-my-2 sm:-mr-3 hover:bg-[#101010] hover:text-[#F5E642]"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </span>
      <span className="block text-[13px] sm:text-sm">{j.job}</span>
    </motion.li>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Workshop>
        {look === 'stage' ? (
          <div className="relative grid grid-cols-3 gap-1.5 sm:gap-4">
            {COLUMNS.map((title, i) => {
              const jobs = JOBS.filter((j) => at(j) === i);
              return (
                <div key={title} className="min-w-0 border-2 border-[#101010] bg-[#E8E8E2] min-h-[244px]">
                  <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-1 px-2 sm:px-3 py-2 min-h-[42px] bg-[#101010] text-[#F7F7F2] text-[13px] sm:text-sm font-semibold">
                    {title} <span className="font-mono text-[#F5E642]">{jobs.length}</span>
                  </p>
                  <ul className="m-0 p-1.5 sm:p-2.5 list-none space-y-1.5 sm:space-y-2.5">{jobs.map(card)}</ul>
                </div>
              );
            })}
            {named && <Tag className="absolute right-2 bottom-2">Left to right: done</Tag>}
          </div>
        ) : (
          <ul className="mx-auto my-0 p-0 list-none max-w-[460px] border-2 border-[#101010] bg-[#F7F7F2] min-h-[244px]">
            {[...JOBS]
              .sort((a, b) => (look === 'name' ? a.who.localeCompare(b.who) : WEEK.indexOf(a.in) - WEEK.indexOf(b.in)))
              .map((j) => (
                <li key={j.who} className="flex items-center justify-between px-4 h-12 border-b border-[#C8C8C0] last:border-b-0">
                  <span className="font-display font-bold w-16">{j.who}</span>
                  <span className="flex-1 text-sm">{j.job}</span>
                  <span className="font-mono text-sm">{j.in}</span>
                </li>
              ))}
          </ul>
        )}
      </Workshop>
      {beat === 'see' && (
        <Toggles<View>
          label="How the jobs hang on the wall"
          options={[
            { id: 'name', label: 'By name' },
            { id: 'date', label: 'By day' },
            { id: 'stage', label: 'By how far along' },
          ]}
          value={view}
          onPick={(next) => {
            setView(next);
            if (next === 'stage') pass('stage');
            else if (next === 'date') setHint('Ola’s came in on Thursday. Is it done? The wall can’t say.');
            else setHint('You found Ola. But is the bike ready?');
          }}
        />
      )}
      {(beat === 'see' || moving) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const kanbanBoardLesson: Lesson = {
  slug: 'kanban-board',
  Stage: KanbanBoardStage,
  beats: [
    {
      id: 'see',
      step: 'See',
      kind: 'task',
      say: 'Ola calls the shop: is my bike ready?',
      detail: 'Rearrange the jobs on the wall until you can answer at a glance.',
      replies: {
        stage: 'Not yet: it’s on the stand. And you can see at once what’s waiting behind it.',
        shown: 'In columns by progress, the answer is simply where the card hangs: on the stand, not ready yet.',
      },
    },
    {
      id: 'move',
      step: 'Move',
      kind: 'task',
      say: 'Ola’s new tyre is on. Tell the wall.',
      detail: 'Use the arrow on the right card to move it along.',
      replies: {
        moved: 'One move and everyone in the shop knows. Nobody had to ask, and nobody had to write it down.',
        shown: 'Moving the card is the update. Everyone in the shop sees it without asking.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What works well on a wall like this?',
      options: [
        { label: 'Work that passes through the same few steps', reply: 'Yes. Repairs, orders, articles: each one moves the same way, so position says everything.' },
        { label: 'A shopping list', reply: 'It only has “to buy” and “bought”. A simple list you can tick is quicker.' },
        { label: 'A party planned for the 12th', reply: 'There the date matters most. Put it on a calendar, where time is visible.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a kanban board.',
    plain: 'Columns for the steps of a job, and a card for each piece of work. You move a card to the right as it gets closer to done.',
    alsoCalled: ['Kanban', 'Task board', 'Card wall'],
    seenIn: 'Trello, the boards in Jira and Notion, and sticky notes on the wall of many offices.',
  },
  prompt:
    'Build a kanban board with three columns (To do, Doing, Done). Each column shows its title and a count; cards show a title, owner and due date. Let people drag cards between and within columns, with a gap that shows where the card will land, and give every card a “Move to…” menu that does the same by keyboard and touch. Announce each move to screen readers (“Moved to Doing, position 2 of 4”). Save at once, and put the card back with a message if saving fails. Warn when Doing holds more than five cards. On phones, show one column at a time with tabs. Animate moves in 200ms, or instantly under prefers-reduced-motion.',
};
