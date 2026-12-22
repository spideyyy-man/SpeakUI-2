import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Sides = 'names' | 'colour' | 'sides';

/** m: from me. start: the first of a run by the same person. */
const TALK = [
  { m: false, text: 'Are you still up?', start: true },
  { m: true, text: 'Yes. Can’t sleep.', start: true },
  { m: true, text: 'It’s too warm.', start: false },
  { m: false, text: 'Look at the moon', start: true },
  { m: false, text: 'over the bakery.', start: false },
  { m: true, text: 'Oh, wow.', start: true },
];

/** Two lit windows across a street at night, with the conversation hanging between them. */
function Street({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#141413] overflow-hidden">
      <svg viewBox="0 0 700 380" preserveAspectRatio="xMidYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <circle cx="350" cy="34" r="17" fill="#F5E642" />
        {[206, 250, 300, 420, 470, 500].map((sx, i) => (
          <circle key={sx} cx={sx} cy={16 + (i % 3) * 17} r="1.6" fill="#F7F7F2" />
        ))}
        <path d="M0 36 H150 V380 H0Z M550 20 H700 V380 H550Z" fill="#333333" />
        <path d="M0 36 H150 V48 H0Z M550 20 H700 V32 H550Z" fill="#A5A59D" />
        {[
          [26, 78, true],
          [88, 78, false],
          [26, 250, false],
          [88, 250, false],
          [572, 62, false],
          [634, 62, false],
          [572, 250, true],
          [634, 250, false],
        ].map(([wx, wy, lit]) => (
          <rect key={`${wx}-${wy}`} x={wx as number} y={wy as number} width="40" height="62" fill={lit ? '#F5E642' : '#1C1C1A'} {...ink} />
        ))}
        <g fill="#101010">
          <circle cx="46" cy="108" r="9" />
          <path d="M32 140 q0 -20 14 -20 q14 0 14 20Z" />
          <circle cx="592" cy="280" r="9" />
          <path d="M578 312 q0 -20 14 -20 q14 0 14 20Z" />
        </g>
        <path d="M18 142 h56 v8 h-56Z M564 314 h56 v8 h-56Z" fill="#A5A59D" />
      </svg>
      <div className="relative mx-auto w-full sm:w-[360px] p-3 sm:pt-[68px] sm:pb-7">{children}</div>
    </div>
  );
}

function ChatBubblesStage({ beat, done, showMe }: StageProps) {
  const [sides, setSides] = useState<Sides>('names');
  const [gap, setGap] = useState(12);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { who: () => setSides('sides'), runs: () => setGap(3) });
  const first = beat === 'who';
  const look: Sides = first ? sides : 'sides';
  const inner = beat === 'runs' ? gap : first ? 10 : 3;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Street>
        <ul className={`relative m-0 list-none flex flex-col min-h-[290px] justify-center ${look === 'names' ? 'bg-[#F7F7F2] text-[#101010] border-2 border-[#101010] px-4 py-3' : 'p-0'}`}>
          {TALK.map((t, i) =>
            look === 'names' ? (
              <li key={t.text} className="py-1.5 text-[15px]">
                <span className="font-semibold">{t.m ? 'You' : 'Ida'}:</span> {t.text}
              </li>
            ) : (
              <li
                key={t.text}
                className={`max-w-[80%] px-3.5 py-2 text-[15px] border-2 border-[#101010] text-[#101010] rounded-2xl ${t.m ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'} ${
                  look === 'sides' && t.m ? 'self-end' : 'self-start'
                } ${look === 'sides' && TALK[i + 1]?.start !== false ? (t.m ? 'rounded-br-none' : 'rounded-bl-none') : ''}`}
                style={{ marginTop: i === 0 ? 0 : t.start ? 12 : inner }}
              >
                <span className="sr-only">{t.m ? 'You: ' : 'Ida: '}</span>
                {t.text}
              </li>
            )
          )}
          {named && (
            <li className="absolute right-0 top-0">
              <Tag>You, on the right</Tag>
            </li>
          )}
        </ul>
      </Street>
      {first && (
        <Toggles<Sides>
          label="How the messages sit"
          options={[
            { id: 'names', label: 'A name before each' },
            { id: 'colour', label: 'Two colours' },
            { id: 'sides', label: 'Two colours, two sides' },
          ]}
          value={sides}
          onPick={(next) => {
            setSides(next);
            if (next === 'sides') pass('sides');
            else if (next === 'colour') setHint('Better, but which colour was you? And in grey light they look alike.');
            else setHint('You read six names to follow six short lines.');
          }}
        />
      )}
      {beat === 'runs' && (
        <Slider
          label="Space inside one person’s turn"
          value={gap}
          min={0}
          max={16}
          step={1}
          readout={`${gap} px`}
          onChange={(next) => {
            setGap(next);
            if (next >= 2 && next <= 4) pass('close');
            else if (next < 2) setHint('Now they touch, and two messages look like one.');
            else if (next < 9) setHint('Getting there. Closer still.');
            else setHint('Every line floats on its own. Who’s still talking?');
          }}
        />
      )}
      {(first || beat === 'runs') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const chatBubblesLesson: Lesson = {
  slug: 'chat-bubbles',
  Stage: ChatBubblesStage,
  beats: [
    {
      id: 'who',
      step: 'Who',
      kind: 'task',
      say: 'Two friends write across the street at night. Who said what?',
      detail: 'Arrange the messages so you never have to read a name.',
      replies: {
        sides: 'Yours on the right, Ida’s on the left. You follow it like a conversation, not a script.',
        shown: 'Two sides make it read like a conversation: yours on the right, Ida’s on the left.',
      },
    },
    {
      id: 'runs',
      step: 'Turns',
      kind: 'task',
      say: 'Ida wrote two lines in one breath. They look like separate thoughts.',
      detail: 'Pull one person’s lines together until they read as one turn.',
      replies: {
        close: 'Close together means still talking. A wider gap means it’s the other person’s turn.',
        shown: 'Lines in one turn sit 3 px apart, and a new turn gets 12. The space does the punctuation.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What should not look like this?',
      options: [
        { label: 'Long answers with headings and lists', reply: 'Right. A page of text squeezed into a rounded box is hard to read. Let it use the full width.' },
        { label: 'Quick messages between two friends', reply: 'This is what it’s best at: short lines, two people, taking turns.' },
        { label: 'A question to customer support', reply: 'That’s a conversation too, so it fits. Just say whether a person or a machine is answering.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are chat bubbles.',
    plain: 'Rounded shapes that hold short messages. Yours sit on one side and the other person’s on the other, and lines sent together stay close.',
    alsoCalled: ['Message bubbles', 'Speech bubbles', 'Chat thread'],
    seenIn: 'WhatsApp, Messages on your phone, and the support window in the corner of many websites.',
  },
  prompt:
    'Build a chat thread with message bubbles: mine right-aligned in the accent colour, theirs left-aligned in a neutral one, each at most 75% wide with 16px rounded corners. Group consecutive messages from one sender with 3px between them and 12px between turns, and square off the corner nearest the sender only on the last of a group. Show the time once per group and the sender’s name only in group chats. Keep the list scrolled to the newest message unless the reader has scrolled up; then show “New messages”. Announce new messages politely, put the sender’s name in the accessible text, and let long replies with lists use the full width instead of a bubble.',
};
