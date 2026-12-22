import { useState, type ReactNode } from 'react';
import { Wrench } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type While = 'nothing' | 'dots';
type Pause = 'stays' | 'fades';

function Dots({ still }: { still: boolean }) {
  return (
    <span className="mt-1 inline-flex self-start items-center gap-1 rounded-[12px] rounded-bl-[3px] border border-[#101010] bg-[#F7F7F2] px-2.5 py-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full bg-[#333333] ${still ? '' : 'animate-bounce'}`}
          style={still ? undefined : { animationDelay: `${i * 160}ms`, animationDuration: '1s' }}
        />
      ))}
    </span>
  );
}

/** Under a kitchen sink: the cupboard doors open, a pipe dripping into a bucket, a towel. */
function UnderSink({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 0 H700 V40 H0Z" fill="#A5A59D" />
        <path d="M0 390 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M10 40 h90 v350 h-90Z M600 40 h90 v350 h-90Z" fill="#E8E8E2" strokeWidth="4" />
          <circle cx="90" cy="210" r="6" fill="#101010" />
          <circle cx="610" cy="210" r="6" fill="#101010" />
          <path d="M140 40 v60 q0 30 30 30 h20 v40" fill="none" strokeWidth="10" stroke="#333333" />
          <path d="M178 170 h24" strokeWidth="6" />
          <path d="M190 186 q4 8 0 12 q-4 -4 0 -12Z" fill="#F7F7F2" strokeWidth="2" />
          <path d="M150 390 l8 -70 h64 l8 70Z" fill="#F5E642" strokeWidth="4" />
          <path d="M160 330 q30 8 60 0" fill="none" strokeWidth="2" />
          <path d="M520 390 v-60 q10 -10 20 0 v60Z" fill="#F7F7F2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function TypingIndicatorStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [shown, setShown] = useState<While>('nothing');
  const [pause, setPause] = useState<Pause>('stays');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { while: () => setShown('dots'), pause: () => setPause('fades') });
  const typing = beat === 'while';
  const pausing = beat === 'pause';
  const dots = typing ? shown === 'dots' : !pausing || pause === 'stays';
  const faded = pausing && pause === 'fades';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <UnderSink>
        <div className="relative mx-auto w-[240px] h-[360px] rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010] overflow-hidden">
          <p className="m-0 flex items-center gap-1.5 border-b-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold">
            <Wrench aria-hidden="true" className="h-3.5 w-3.5" /> Dev · FlowRight Plumbing
          </p>
          <div className="flex flex-col gap-1.5 px-2.5 py-2.5 text-[11px] leading-snug">
            <span className="ml-auto max-w-[80%] rounded-[12px] rounded-br-[3px] bg-[#101010] px-2 py-1.5 text-[#F7F7F2]">Water is dripping from the pipe under my sink. Should I turn the tap off?</span>
            <span className="max-w-[80%] rounded-[12px] rounded-bl-[3px] border border-[#101010] bg-[#F7F7F2] px-2 py-1.5">Yes, turn the small valve under the sink clockwise. Give me a sec.</span>
            <span className="ml-auto max-w-[80%] rounded-[12px] rounded-br-[3px] bg-[#101010] px-2 py-1.5 text-[#F7F7F2]">Done. Can you come today?</span>
            {dots && <Dots still={reducedMotion} />}
            {pausing && <span className="font-mono text-[10px] text-[#333333]">{faded ? 'Dev stopped typing 20 s ago' : 'Dots for 2 minutes now…'}</span>}
          </div>
          {named && <Tag className="absolute right-2 top-9">Dots while typing, gone when not</Tag>}
        </div>
      </UnderSink>
      {typing && (
        <Toggles<While>
          label="While Dev writes his answer"
          options={[
            { id: 'nothing', label: 'Nothing shows' },
            { id: 'dots', label: 'Three moving dots where it will appear' },
          ]}
          value={shown}
          onPick={(next) => {
            setShown(next);
            if (next === 'dots') pass('dots');
            else setHint('Silence. Did he see the message? Priya starts ringing other plumbers.');
          }}
        />
      )}
      {pausing && (
        <Toggles<Pause>
          label="When Dev stops typing to check his diary"
          options={[
            { id: 'stays', label: 'The dots keep going' },
            { id: 'fades', label: 'The dots go after a few seconds' },
          ]}
          value={pause}
          onPick={(next) => {
            setPause(next);
            if (next === 'fades') pass('fades');
            else setHint('Two minutes of dots. Priya waits for an essay that was never being written.');
          }}
        />
      )}
      {(typing || pausing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const typingIndicatorLesson: Lesson = {
  slug: 'typing-indicator',
  Stage: TypingIndicatorStage,
  beats: [
    {
      id: 'while',
      step: 'While',
      kind: 'task',
      say: 'Priya’s sink is leaking. She’s chatting with Dev, a plumber, and asks if he can come today.',
      detail: 'Decide what she sees while he writes back.',
      replies: {
        dots: 'Three dots bob in a bubble where his answer will land. Priya knows a reply is coming and waits.',
        shown: 'Moving dots in a bubble, where the answer will appear, show that a reply is on its way.',
      },
    },
    {
      id: 'pause',
      step: 'Pause',
      kind: 'task',
      say: 'Dev stops typing to check his diary, and doesn’t type anything for a while.',
      detail: 'Decide what the dots do.',
      replies: {
        fades: 'A few seconds after he stops, the dots go. What Priya sees matches what Dev is doing.',
        shown: 'Removing the dots a few seconds after typing stops keeps them honest.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do these dots help?',
      options: [
        { label: 'Live chats between a few people', reply: 'Yes. Support chats, messages with friends: the dots make waiting feel shorter.' },
        { label: 'Email', reply: 'Email isn’t live. Nobody waits for a reply while it’s written.' },
        { label: 'A chat room with 500 people', reply: '“Twelve people are typing…” is noise, not news.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a typing indicator.',
    plain: 'Three moving dots in a bubble that show the other person is writing a reply right now. They disappear a few seconds after the typing stops.',
    alsoCalled: ['Typing dots', 'Typing bubble', 'Activity status'],
    seenIn: 'iMessage, WhatsApp, Slack and Messenger, and live support chats like Intercom.',
  },
  prompt:
    'Add a typing indicator to the chat: when the other person types, show a message bubble with three dots that bounce in sequence (1s loop, 160ms stagger) where their next message will appear. Send typing events at most every 3 seconds, hide the indicator 5 seconds after the last one or when their message arrives, announce it politely once for screen readers, and show static dots for reduced motion.',
};
