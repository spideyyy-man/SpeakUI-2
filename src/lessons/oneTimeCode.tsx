import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Field = 'plain' | 'tap' | 'auto';
type Paste = 'first' | 'refuse' | 'spread';

const CODE = ['4', '8', '2', '9', '1', '3'];

/** A wall of parcel lockers with its screen. The middle door opens when the number is in. */
function Lockers({ open, still, children }: { open: boolean; still: boolean; children: React.ReactNode }) {
  const door = (no: number, tall: string) => (
    <span key={no} className={`relative block ${tall} border-2 border-[#101010] bg-[#C8C8C0]`}>
      <span className="absolute left-2 top-1.5 font-mono text-xs">{no}</span>
      <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-5 bg-[#101010]" />
    </span>
  );
  return (
    <div className="w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] p-2 sm:p-3 text-[#101010]">
      <div className="grid sm:grid-cols-[112px_1fr_112px] gap-2">
        <div aria-hidden="true" className="hidden sm:grid gap-2 content-stretch grid-rows-[1fr_1fr_1.6fr]">
          {door(11, '')}
          {door(12, '')}
          {door(13, '')}
        </div>
        <div className="min-w-0">
          <div className="border-2 border-[#101010] bg-[#141413] text-[#F7F7F2] p-3 sm:p-5 min-h-[190px] flex flex-col items-center justify-center">{children}</div>
          <div aria-hidden="true" className="relative mt-2 h-[92px] sm:h-[120px] border-2 border-[#101010] bg-[#101010] overflow-hidden">
            <svg viewBox="0 0 400 120" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMax meet">
              <g {...ink}>
                <path d="M148 40 h104 v72 h-104Z" fill="#A5A59D" />
                <path d="M190 40 h20 v72 h-20Z" fill="#F5E642" />
                <path d="M158 92 h20" stroke="#333333" />
              </g>
            </svg>
            <motion.span
              className="absolute inset-0 block border-r-4 border-[#101010] bg-[#C8C8C0]"
              initial={false}
              animate={{ x: open ? '-86%' : '0%' }}
              transition={{ duration: still ? 0 : 0.45, ease: [0.32, 0.72, 0, 1] }}
            >
              <span className="absolute left-2 top-1.5 font-mono text-xs">14</span>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-8 bg-[#101010]" />
            </motion.span>
          </div>
        </div>
        <div aria-hidden="true" className="hidden sm:grid gap-2 grid-rows-[1.6fr_1fr_1fr]">
          {door(15, '')}
          {door(16, '')}
          {door(17, '')}
        </div>
      </div>
    </div>
  );
}

function OneTimeCodeStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [field, setField] = useState<Field>('plain');
  const [paste, setPaste] = useState<Paste>('first');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { type: () => setField('auto'), paste: () => setPaste('spread') });
  const first = beat === 'type';
  const kind: Field = first ? field : 'auto';
  const landed: Paste = beat === 'paste' ? paste : 'spread';
  const filled = first ? (kind === 'auto' ? 6 : 5) : landed === 'spread' ? 6 : landed === 'first' ? 1 : 0;
  const open = filled === 6;
  const taps = kind === 'tap' ? 12 : 6;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Lockers open={open} still={reducedMotion}>
        <p className="m-0 mb-4 text-center text-sm">
          Text message: <span className="font-mono font-semibold text-[#F5E642]">482 913</span>
        </p>
        {kind === 'plain' ? (
          <span role="img" aria-label="One box with five digits in it" className="block w-[220px] border-2 border-[#F7F7F2] px-4 py-2.5 font-mono text-2xl">
            48213<span className="text-[#F5E642]">|</span>
          </span>
        ) : (
          <span role="img" aria-label={`Six boxes, ${filled} filled`} className="relative flex gap-1.5 sm:gap-2.5">
            {CODE.map((digit, i) => {
              const on = i < filled;
              return (
                <span
                  key={i}
                  className={`flex items-center justify-center w-10 h-12 sm:w-12 sm:h-14 border-2 font-mono text-2xl ${
                    on ? 'border-[#F7F7F2]' : i === filled ? 'border-[#F5E642]' : 'border-[#A5A59D]'
                  } ${i === 3 ? 'ml-2 sm:ml-3' : ''}`}
                >
                  {on ? digit : ''}
                </span>
              );
            })}
            {named && <Tag className="absolute right-0 -bottom-9">Paste fills them all</Tag>}
          </span>
        )}
        <p className={`m-0 mt-4 font-mono text-sm ${named ? 'invisible' : ''}`}>{first ? `Taps needed: ${taps}` : open ? 'Door 14 is open' : landed === 'refuse' ? 'Pasting is not allowed' : 'Five digits missing'}</p>
      </Lockers>
      {first && (
        <Toggles<Field>
          label="Where the number goes"
          options={[
            { id: 'plain', label: 'One plain box' },
            { id: 'tap', label: 'Six boxes, tap each one' },
            { id: 'auto', label: 'Six boxes that move on' },
          ]}
          value={field}
          onPick={(next) => {
            setField(next);
            if (next === 'auto') pass('auto');
            else if (next === 'tap') setHint('You can see a digit is missing now, but every one takes a second tap.');
            else setHint('Something is wrong in there. Can you spot which digit you missed?');
          }}
        />
      )}
      {beat === 'paste' && (
        <Toggles<Paste>
          label="What pasting does"
          options={[
            { id: 'first', label: 'Fills the first box' },
            { id: 'refuse', label: 'Is blocked' },
            { id: 'spread', label: 'Fills all six' },
          ]}
          value={paste}
          onPick={(next) => {
            setPaste(next);
            if (next === 'spread') pass('spread');
            else if (next === 'refuse') setHint('That keeps nobody safe. It just makes people retype it and slip up.');
            else setHint('One digit in, five lost. You’d have to type the rest by hand.');
          }}
        />
      )}
      {(first || beat === 'paste') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const oneTimeCodeLesson: Lesson = {
  slug: 'one-time-code',
  Stage: OneTimeCodeStage,
  beats: [
    {
      id: 'type',
      step: 'Type',
      kind: 'task',
      say: 'Your parcel is behind door 14. Six digits open it.',
      detail: 'Find the boxes that make it quick to type and easy to check.',
      replies: {
        auto: 'Each digit has its place and the next box is always ready. Six digits, six taps, door open.',
        shown: 'With boxes that move on by themselves, six digits take six taps, and a gap is easy to spot.',
      },
    },
    {
      id: 'paste',
      step: 'Paste',
      kind: 'task',
      say: 'This time you copied the number. Paste it in.',
      detail: 'Decide what should happen to the six digits.',
      replies: {
        spread: 'One paste, six digits, done. Phones can even offer it above the keyboard for you.',
        shown: 'Spreading the digits over all six boxes makes one paste enough. No retyping.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which of these should use separate boxes?',
      options: [
        { label: 'A short number sent to your phone', reply: 'Yes. The length is known, it’s used once, and you’re copying it digit by digit.' },
        { label: 'A password', reply: 'Separate boxes would show how long it is, and password managers couldn’t fill it.' },
        { label: 'A phone number', reply: 'Lengths differ from country to country. One box that accepts spaces is kinder.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a one-time code input.',
    plain: 'A row of small boxes for a short number you were just sent. It moves to the next box by itself, and one paste fills them all.',
    alsoCalled: ['OTP input', 'Verification code field', 'PIN input'],
    seenIn: 'Signing in to your bank, confirming a number in WhatsApp, and the two-step check on a Google account.',
  },
  prompt:
    'Build a six-digit one-time code input. Use one real input with autocomplete="one-time-code" and inputmode="numeric", drawn as six boxes of at least 44px, so phones can suggest the code and screen readers meet a single field with one label. Move on after each digit, go back on Backspace, and spread a pasted code over all six boxes, ignoring spaces and dashes. Submit by itself when the last digit is in. On a wrong code, keep the digits, say so in words, and select them all. Show “Send a new code” with a countdown, and never block pasting.',
};
