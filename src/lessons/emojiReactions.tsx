import { useState, type ReactNode } from 'react';
import { Heart, Laugh, PartyPopper, ThumbsUp } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Answer = 'replies' | 'tap';
type Group = 'each' | 'count';

const REPLIES = ['aww', 'SO cute', 'what’s his name??', 'aww', 'omg', 'lovely boy x (Gran)', 'adorable', 'aww'];
const COUNTS = [
  { Icon: Heart, n: 9, mine: true },
  { Icon: Laugh, n: 3, mine: false },
  { Icon: PartyPopper, n: 2, mine: false },
];

/** A living room: a sofa, a dog bed with a sleeping puppy, a window. */
function LivingRoom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M560 60 h110 v130 h-110Z M615 60 v130 M560 125 h110" fill="#F7F7F2" strokeWidth="5" />
          <path d="M20 360 v-60 q0 -20 20 -20 h100 q20 0 20 20 v60Z M10 360 v-40 h20 v40 M150 360 v-40 h20 v40" fill="#333333" strokeWidth="4" />
          <ellipse cx="610" cy="360" rx="70" ry="22" fill="#A5A59D" strokeWidth="4" />
          <path d="M570 354 q10 -34 50 -30 q30 4 30 24 q-10 12 -40 12 q-30 0 -40 -6Z" fill="#F5E642" strokeWidth="3" />
          <path d="M630 330 q10 -12 18 -2 l-6 10Z" fill="#101010" strokeWidth="2" />
          <path d="M604 344 q4 3 8 0" fill="none" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-8 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function EmojiReactionsStage({ beat, done, showMe }: StageProps) {
  const [answer, setAnswer] = useState<Answer>('replies');
  const [group, setGroup] = useState<Group>('each');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { answer: () => setAnswer('tap'), group: () => setGroup('count') });
  const answering = beat === 'answer';
  const grouping = beat === 'group';
  const how: Answer = answering ? answer : 'tap';
  const shape: Group = answering ? 'count' : grouping ? group : 'count';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <LivingRoom>
        <div className="relative mx-auto w-[250px] h-[360px] rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010] overflow-hidden flex flex-col">
          <p className="m-0 border-b-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold">The Okafors · 14 people</p>
          <div className={`flex min-h-0 flex-1 flex-col overflow-hidden px-2 pt-2 ${how === 'replies' ? 'justify-end pb-2' : ''}`}>
            <div className="ml-auto w-[80%] border-2 border-[#101010] bg-[#F7F7F2] p-1">
              <svg viewBox="0 0 100 60" className="block w-full" aria-hidden="true">
                <rect width="100" height="60" fill="#C8C8C0" />
                <path d="M30 52 q6 -26 34 -24 q20 2 22 20 q-8 8 -30 8 q-22 0 -26 -4Z" fill="#F5E642" stroke="#101010" strokeWidth="2" />
                <path d="M74 30 q8 -10 14 0 l-6 8Z" fill="#101010" />
                <circle cx="78" cy="38" r="1.5" fill="#101010" />
              </svg>
              <p className="m-0 mt-1 text-[11px]">Meet Biscuit! Home since this morning.</p>
            </div>
            {how === 'tap' && (
              <div className="ml-auto mt-1 flex w-[80%] flex-wrap justify-end gap-1">
                {shape === 'count'
                  ? COUNTS.map(({ Icon, n, mine }, i) => (
                      <span key={i} className={`inline-flex items-center gap-0.5 rounded-full border-2 border-[#101010] px-1.5 py-px text-[11px] font-semibold ${mine ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'}`}>
                        <Icon aria-hidden="true" className="h-3 w-3" /> {n}
                      </span>
                    ))
                  : Array.from({ length: 14 }, (_, i) => {
                      const Icon = i < 9 ? Heart : i < 12 ? Laugh : PartyPopper;
                      return (
                        <span key={i} className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#101010] bg-[#F7F7F2]">
                          <Icon aria-hidden="true" className="h-3 w-3" />
                        </span>
                      );
                    })}
              </div>
            )}
            {how === 'replies' && (
              <ul className="m-0 mt-1.5 p-0 list-none">
                {REPLIES.map((r, i) => (
                  <li key={i} className="mt-1 w-fit max-w-[70%] border border-[#101010] bg-[#F7F7F2] px-1.5 py-0.5 text-[11px]">
                    {r}
                  </li>
                ))}
              </ul>
            )}
            {how === 'tap' && (
              <div className="mt-2 w-[70%] border border-[#101010] bg-[#F7F7F2] px-1.5 py-1 text-[11px]">
                <span className="block font-semibold">Dad</span>
                Are we still on for Sunday lunch?
              </div>
            )}
          </div>
          {named && <Tag className="absolute right-2 top-8">One tap, grouped and counted</Tag>}
          {answering && how === 'tap' && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex gap-1.5 rounded-full border-2 border-[#101010] bg-[#F7F7F2] px-2 py-1">
              {[Heart, Laugh, ThumbsUp, PartyPopper].map((Icon, i) => (
                <Icon key={i} aria-hidden="true" className="h-4 w-4" />
              ))}
            </span>
          )}
        </div>
      </LivingRoom>
      {answering && (
        <Toggles<Answer>
          label="To say “aww”, the family"
          options={[
            { id: 'replies', label: 'Each sends a message' },
            { id: 'tap', label: 'Taps a small icon on the photo' },
          ]}
          value={answer}
          onPick={(next) => {
            setAnswer(next);
            if (next === 'replies') setHint('Eight “aww”s, and counting. Dad’s question about Sunday lunch is buried somewhere above.');
            else pass('tap');
          }}
        />
      )}
      {grouping && (
        <Toggles<Group>
          label="Under the photo"
          options={[
            { id: 'each', label: 'One icon per person' },
            { id: 'count', label: 'Each icon once, with a count' },
          ]}
          value={group}
          onPick={(next) => {
            setGroup(next);
            if (next === 'count') pass('count');
            else setHint('Fourteen little circles in a row. How many hearts was that? Count them.');
          }}
        />
      )}
      {(answering || grouping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const emojiReactionsLesson: Lesson = {
  slug: 'emoji-reactions',
  Stage: EmojiReactionsStage,
  beats: [
    {
      id: 'answer',
      step: 'Answer',
      kind: 'task',
      say: 'Ade posts the first photo of the new puppy in the family chat. Fourteen people want to say “aww”.',
      detail: 'Decide how they respond.',
      replies: {
        tap: 'A long press, a tap on the heart, done. The love lands on the photo, and the chat stays clear for Dad’s question.',
        shown: 'A quick tap on an icon attached to the message says “aww” without pushing everything else up the chat.',
      },
    },
    {
      id: 'group',
      step: 'Group',
      kind: 'task',
      say: 'Hearts, laughs and party poppers pile up under the photo.',
      detail: 'Decide how they’re shown.',
      replies: {
        count: 'Heart 9, laugh 3, party 2. Ade’s own heart is filled in, so she can tap it again to take it back.',
        shown: 'Each icon once with a count, and your own marked, shows the mood at a glance and can be undone.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is a tap on an icon better than a message?',
      options: [
        { label: 'Quick feelings: seen it, love it, agree', reply: 'Yes. Agreement and applause without a dozen tiny messages.' },
        { label: 'A question that needs an answer', reply: '“Sunday lunch?” needs words. A thumbs up hides who can actually come.' },
        { label: 'Rating a product out of five', reply: 'That’s a rating. Icons for feelings don’t add up to a score.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are emoji reactions.',
    plain: 'Small icons people tap onto a message instead of replying. Each one shows once with a count, and your own is marked so you can take it back.',
    alsoCalled: ['Message reactions', 'Reaction bar', 'Tapbacks'],
    seenIn: 'Slack, WhatsApp and iMessage (where they’re called Tapbacks), and comments on GitHub.',
  },
  prompt:
    'Add emoji reactions to messages: a long press or hover shows a small bar of 6 common emoji plus a “more” button. Show reactions under the message as pills, one per emoji with its count, the current user’s own highlighted with aria-pressed so tapping it again removes it. Show who reacted in a tooltip, keep reactions in a list for screen readers, and update counts optimistically.',
};
