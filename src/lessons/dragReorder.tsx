import { useState, type ReactNode } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Lift = 'follow' | 'room';

const SET = ['Open Road', 'Slow River', 'Paper Moon', 'Last Dance', 'Neon Rain'];
const DONE = ['Open Road', 'Slow River', 'Paper Moon', 'Neon Rain', 'Last Dance'];

/** A rehearsal room: amp and mic stand on the left, the drum kit on the right, the set list taped to the floor between. */
function Rehearsal({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] overflow-hidden">
      <div className="grid sm:grid-cols-[130px_1fr_130px] items-end">
        <svg viewBox="0 0 130 300" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M14 300 V196 h86 v104Z" fill="#101010" stroke="#A5A59D" />
            <circle cx="57" cy="250" r="30" fill="#262623" stroke="#A5A59D" />
            <path d="M24 208 h66" stroke="#F5E642" strokeWidth="4" />
            <path d="M112 300 l6 -18 l6 18 M118 282 V96 l-26 -22" fill="none" stroke="#C8C8C0" strokeWidth="3" />
            <path d="M84 66 h14 v14 h-14Z" fill="#C8C8C0" />
          </g>
        </svg>
        <div className="p-3 sm:px-0 sm:py-6">{children}</div>
        <svg viewBox="0 0 130 300" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <ellipse cx="74" cy="250" rx="44" ry="40" fill="#F7F7F2" stroke="#A5A59D" />
            <ellipse cx="74" cy="250" rx="20" ry="18" fill="#F5E642" />
            <path d="M14 196 l-6 -40 h40 l-6 40Z" fill="#C8C8C0" stroke="#A5A59D" />
            <path d="M28 196 V290 M100 170 V290" fill="none" stroke="#A5A59D" strokeWidth="3" />
            <ellipse cx="100" cy="164" rx="28" ry="6" fill="#F5E642" />
          </g>
        </svg>
      </div>
    </div>
  );
}

const card = 'flex items-center gap-2 h-12 px-2 sm:px-3 border-2 border-[#101010] bg-[#F7F7F2] text-[#101010]';

function Song({ song, at, onMove, still }: { song: string; at: number; onMove: (song: string, by: -1 | 1) => void; still: boolean }) {
  const controls = useDragControls();
  const arrow = (by: -1 | 1) => {
    const blocked = by === -1 ? at === 0 : at === SET.length - 1;
    return (
      <button
        type="button"
        aria-label={`Move ${song} ${by === -1 ? 'up' : 'down'}`}
        aria-disabled={blocked}
        onClick={() => !blocked && onMove(song, by)}
        className={`flex items-center justify-center w-11 h-11 -my-1.5 ${blocked ? 'opacity-25 cursor-default' : 'hover:bg-[#101010] hover:text-[#F5E642]'}`}
      >
        {by === -1 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>
    );
  };
  return (
    <Reorder.Item value={song} dragListener={false} dragControls={controls} transition={still ? { duration: 0 } : undefined} className={`${card} mb-2 last:mb-0 ${song === 'Last Dance' ? 'bg-[#F5E642]!' : ''}`}>
      <span aria-hidden="true" onPointerDown={(e) => controls.start(e)} className="touch-none cursor-grab flex items-center justify-center w-8 h-11 -my-1.5">
        <GripVertical className="w-5 h-5" />
      </span>
      <span className="font-mono text-xs w-4">{at + 1}</span>
      <span className="flex-1 font-semibold text-[15px]">{song}</span>
      {arrow(-1)}
      {arrow(1)}
    </Reorder.Item>
  );
}

function DragReorderStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [lift, setLift] = useState<Lift>('follow');
  const [order, setOrder] = useState(SET);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { lift: () => setLift('room'), keys: () => setOrder(DONE) });
  const lifting = beat === 'lift';
  const keys = beat === 'keys';
  const list = keys ? order : DONE;

  const settle = (next: string[], moved: string) => {
    setOrder(next);
    if (next[next.length - 1] === 'Last Dance') pass('moved');
    else setHint(moved === 'Last Dance' ? 'Wrong way. Last Dance closes the show.' : `That moved ${moved}. The band wants Last Dance to close the show.`);
  };
  const move = (song: string, by: -1 | 1) => {
    const from = order.indexOf(song);
    const next = [...order];
    next.splice(from, 1);
    next.splice(from + by, 0, song);
    settle(next, song);
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Rehearsal>
        <div className="relative mx-auto w-full max-w-[380px] border-2 border-[#101010] bg-[#E8E8E2] p-3 shadow-[0_0_0_6px_#A5A59D]">
          <p className="m-0 mb-2.5 font-display font-bold text-lg text-[#101010]">Tonight’s set</p>
          {lifting ? (
            <div className="relative">
              {(lift === 'room' ? ['Open Road', '', 'Slow River', 'Last Dance', 'Neon Rain'] : ['Open Road', 'Slow River', 'Last Dance', 'Neon Rain']).map((song, i) =>
                song ? (
                  <div key={song} className={`${card} mb-2 last:mb-0`}>
                    <GripVertical aria-hidden="true" className="w-5 h-5 mx-1.5" />
                    <span className="font-semibold text-[15px]">{song}</span>
                  </div>
                ) : (
                  <div key={`gap${i}`} className="h-12 mb-2 border-2 border-dashed border-[#101010]" />
                )
              )}
              <div
                className={`${card} absolute inset-x-0 bg-[#F5E642]! shadow-[0_10px_18px_rgba(16,16,16,0.35)] ${lift === 'room' ? 'top-[50px] -rotate-2 scale-[1.03]' : 'top-[70px] translate-x-3'}`}
              >
                <GripVertical aria-hidden="true" className="w-5 h-5 mx-1.5" />
                <span className="font-semibold text-[15px]">Paper Moon</span>
                <span className="ml-auto font-mono text-xs">{lift === 'room' ? 'lands here' : '…where?'}</span>
              </div>
            </div>
          ) : (
            <Reorder.Group
              axis="y"
              values={list}
              onReorder={(next: string[]) => keys && settle(next, 'Last Dance')}
              className="m-0 p-0 list-none"
            >
              {list.map((song, i) => (
                <Song key={song} song={song} at={i} onMove={keys ? move : () => undefined} still={reducedMotion} />
              ))}
            </Reorder.Group>
          )}
          {named && <Tag className="absolute right-3 -top-3">Room opens where it will land</Tag>}
        </div>
      </Rehearsal>
      {lifting && (
        <Toggles<Lift>
          label="While Paper Moon is carried"
          options={[
            { id: 'follow', label: 'The others stay put' },
            { id: 'room', label: 'The others make room' },
          ]}
          value={lift}
          onPick={(next) => {
            setLift(next);
            if (next === 'room') pass('room');
            else setHint('It floats over Last Dance. Will it land above it, below it, or swap?');
          }}
        />
      )}
      {(lifting || keys) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const dragReorderLesson: Lesson = {
  slug: 'drag-reorder',
  Stage: DragReorderStage,
  beats: [
    {
      id: 'lift',
      step: 'Carry',
      kind: 'task',
      say: 'The singer is moving Paper Moon up the set. Where will it land?',
      detail: 'Choose what the other songs do while it’s carried.',
      replies: {
        room: 'The gap shows exactly where it will land before you let go. No surprises.',
        shown: 'When the others slide apart, the gap shows where the song will land before anyone lets go.',
      },
    },
    {
      id: 'keys',
      step: 'Without dragging',
      kind: 'task',
      say: 'The drummer has sticks in both hands. Dragging is out.',
      detail: 'Make Last Dance the final song using the arrows.',
      replies: {
        moved: 'One press, same result as a drag. Arrows work for keyboards, screen readers and full hands.',
        shown: 'Pressing down on Last Dance makes it the closer. Arrows do what a drag does, for everyone.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should people put things in their own order?',
      options: [
        { label: 'A list whose order they decide', reply: 'Yes. Playlists, priorities, menu items: the order is theirs to set.' },
        { label: 'Search results', reply: 'Their order comes from relevance. Offer sorting options, not dragging.' },
        { label: 'Messages in a chat', reply: 'Time decides that order. Moving a message would rewrite the conversation.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called drag to reorder.',
    plain: 'Picking an item up and dropping it in a new place in a list. The others move aside to show where it will land, and arrows do the same without dragging.',
    alsoCalled: ['Sortable list', 'Reorderable list', 'Drag and drop sorting'],
    seenIn: 'Songs in a Spotify playlist, tasks in Todoist, and the order of pages in Notion.',
  },
  prompt:
    'Make this list reorderable by drag: a grip handle on each row starts the drag, the lifted row scales to 1.03 with a shadow, and the other rows slide aside with a 200ms ease to open a gap where it will land. Auto-scroll near the edges and cancel on Escape. Give every row “Move up” and “Move down” buttons (and Space to pick up, arrows to move, Space to drop), announce each move (“Last Dance, position 5 of 5”), save the order at once, and put it back with a message if saving fails. Under prefers-reduced-motion, move rows without sliding.',
};
