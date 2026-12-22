import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Count = 'none' | 'dots' | 'bars';
type Move = 'arrows' | 'sides';

const TOTAL = 5;
const NOW = 2;

/** City farm: a barn, a fence, two sheep and a goat on the roof of the hutch. */
function Farm({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 Q350 300 700 330 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 330 V200 l70 -60 l70 60 V330Z" fill="#333333" strokeWidth="4" />
          <path d="M70 330 v-60 h40 v60Z M90 270 v60" fill="#101010" stroke="#F7F7F2" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${500 + i * 30} 360 v-40`} fill="none" strokeWidth="4" />
          ))}
          <path d="M490 330 h200 M490 346 h200" fill="none" strokeWidth="3" />
          {[540, 620].map((sx) => (
            <g key={sx}>
              <ellipse cx={sx} cy="380" rx="26" ry="16" fill="#F7F7F2" strokeWidth="3" />
              <circle cx={sx + 26} cy="372" r="8" fill="#101010" />
              <path d={`M${sx - 12} 394 v10 M${sx + 12} 394 v10`} fill="none" strokeWidth="3" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function StoriesStage({ beat, done, showMe }: StageProps) {
  const [count, setCount] = useState<Count>('none');
  const [move, setMove] = useState<Move>('arrows');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { count: () => setCount('bars'), move: () => setMove('sides') });
  const counting = beat === 'count';
  const moving = beat === 'move';
  const shown: Count = counting ? count : 'bars';
  const how: Move = counting ? 'sides' : moving ? move : 'sides';
  const zones = !counting && how === 'sides';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Farm>
        <div className="relative mx-auto w-[230px] h-[380px] rounded-[26px] border-[6px] border-[#101010] bg-[#262623] text-[#F7F7F2] overflow-hidden">
          <svg viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <rect width="100" height="160" fill="#C8C8C0" />
            <path d="M0 110 Q50 96 100 110 V160 H0Z" fill="#A5A59D" />
            <path d="M28 112 q2 -24 26 -24 q20 0 22 20 q-6 8 -24 8 q-18 0 -24 -4Z" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" />
            <circle cx="76" cy="96" r="7" fill="#101010" />
            <path d="M40 116 v10 M62 116 v10" stroke="#101010" strokeWidth="2" />
            <path d="M18 120 q1 -12 13 -12 q10 0 11 10 q-3 4 -12 4 q-9 0 -12 -2Z" fill="#F7F7F2" stroke="#101010" strokeWidth="1.2" />
            <circle cx="42" cy="111" r="4" fill="#101010" />
          </svg>
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[rgba(16,16,16,0.6)] to-transparent px-2.5 pt-2.5 pb-6">
            {shown === 'bars' && (
              <div className="flex gap-1">
                {Array.from({ length: TOTAL }, (_, i) => (
                  <span key={i} className="h-[3px] flex-1 bg-[rgba(247,247,242,0.35)]">
                    <span className="block h-full bg-[#F7F7F2]" style={{ width: i < NOW ? '100%' : i === NOW ? '40%' : '0%' }} />
                  </span>
                ))}
              </div>
            )}
            <p className="m-0 mt-2 text-[11px] font-semibold">Hollow Lane City Farm · 2h</p>
          </div>
          <p className="absolute inset-x-3 bottom-16 m-0 bg-[#101010] px-2 py-1.5 text-xs font-semibold">Twins! Born at 6 this morning. Say hello to Pip and Moss.</p>
          {shown === 'dots' && (
            <div className="absolute inset-x-0 bottom-10 flex justify-center gap-1">
              {Array.from({ length: TOTAL }, (_, i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === NOW ? 'bg-[#F7F7F2]' : 'bg-[rgba(247,247,242,0.4)]'}`} />
              ))}
            </div>
          )}
          {how === 'arrows' && (
            <>
              <span className="absolute bottom-3 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(16,16,16,0.6)]">
                <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
              <span className="absolute bottom-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(16,16,16,0.6)]">
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </>
          )}
          {zones && (
            <>
              <span aria-hidden="true" className="absolute left-0 top-12 bottom-24 w-[30%] border-r border-dashed border-[rgba(247,247,242,0.6)]" />
              <span className="absolute left-1 top-[46%] text-[10px] font-semibold">‹ back</span>
              <span className="absolute right-1 top-[46%] text-[10px] font-semibold">next ›</span>
              <span className="absolute inset-x-0 bottom-3 text-center text-[10px]">hold to pause</span>
            </>
          )}
          {named && <Tag className="absolute right-2 top-12">Bars on top, tap either side</Tag>}
        </div>
      </Farm>
      {counting && (
        <Toggles<Count>
          label="Showing how many there are"
          options={[
            { id: 'none', label: 'Not at all' },
            { id: 'dots', label: 'Dots at the bottom' },
            { id: 'bars', label: 'Short bars across the top' },
          ]}
          value={count}
          onPick={(next) => {
            setCount(next);
            if (next === 'bars') pass('bars');
            else if (next === 'dots') setHint('Dots say there are five. They don’t say this one moves on in four seconds.');
            else setHint('Is this the last one, or the first of twenty? Tom can’t tell whether to keep watching.');
          }}
        />
      )}
      {moving && (
        <Toggles<Move>
          label="Moving between them"
          options={[
            { id: 'arrows', label: 'Small arrow buttons in the corners' },
            { id: 'sides', label: 'Tap the left or right side, hold to pause' },
          ]}
          value={move}
          onPick={(next) => {
            setMove(next);
            if (next === 'sides') pass('sides');
            else setHint('Two little circles to aim for, with a thumb, on a bus. The rest of the screen does nothing.');
          }}
        />
      )}
      {(counting || moving) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const storiesLesson: Lesson = {
  slug: 'stories',
  Stage: StoriesStage,
  beats: [
    {
      id: 'count',
      step: 'Count',
      kind: 'task',
      say: 'The city farm posts five full-screen photos of its day: twin lambs, the eggs, the escaped goat. Each one moves on by itself after a few seconds.',
      detail: 'Show Tom how many there are, and how long this one has left.',
      replies: {
        bars: 'Five short bars across the top. Two are full, this one is filling. Tom knows where he is and when it moves on.',
        shown: 'One bar per photo across the top, filling as it plays, shows how many there are and how long each lasts.',
      },
    },
    {
      id: 'move',
      step: 'Move',
      kind: 'task',
      say: 'Tom wants to skip the eggs and go back to the lambs.',
      detail: 'Decide how he moves between them.',
      replies: {
        sides: 'Tap the right side for next, the left for back, and hold anywhere to pause. The whole screen is the button.',
        shown: 'Making the left and right sides of the screen the back and next buttons, with hold to pause, fits a thumb anywhere.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When do full-screen photos that move on by themselves work?',
      options: [
        { label: 'Short, casual updates people watch on a phone', reply: 'Yes. Today at the farm, behind the scenes, a quick “what’s new”.' },
        { label: 'Instructions people need to follow', reply: 'Steps that disappear by themselves are hard to follow. Use a page people can scroll.' },
        { label: 'Prices and terms', reply: 'Anything people must read carefully shouldn’t race away on a timer.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are stories.',
    plain: 'Full-screen photos or clips that play one after another, with a bar for each across the top. Tap the right side for next, the left for back, and hold to pause.',
    alsoCalled: ['Story viewer', 'Story rings', 'Status updates'],
    seenIn: 'Instagram and Facebook, WhatsApp Status, and the “what’s new” screens in apps like Spotify Wrapped.',
  },
  prompt:
    'Build a stories viewer: full-screen slides that advance every 5 seconds, with one thin progress bar per slide across the top (past full, current filling, future empty). Tap the right 70% for next and the left 30% for back, press and hold to pause, swipe down to close. Pause when the tab is hidden, support arrow keys, and give each slide its text as an accessible label.',
};
