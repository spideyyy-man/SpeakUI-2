import { useEffect, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Press = 'nothing' | 'restart' | 'finish';

const MESSAGE = 'ARRIVING TUESDAY 6 PM STOP BRING THE DOG STOP';

/** A village post office: the wall clock, the window grille, and the telegram slip coming off the machine. */
function PostOffice({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 92" className="hidden sm:block w-full" aria-hidden="true">
        <g {...ink}>
          <circle cx="96" cy="46" r="30" fill="#F7F7F2" />
          <path d="M96 46 V26 M96 46 l14 8" fill="none" strokeWidth="3" />
          <path d="M220 20 h260 v40 h-260Z" fill="#101010" />
          <path d="M560 14 h70 v64 h-70Z" fill="#E8E8E2" />
          <path d="M560 46 h70 M595 14 v64" fill="none" />
        </g>
        <text x="350" y="47" textAnchor="middle" fontSize="20" fontWeight="700" fill="#F5E642" className="font-display">
          Telegrams
        </text>
      </svg>
      <div className="grid sm:grid-cols-[140px_1fr] items-end gap-0">
        <svg viewBox="0 0 140 190" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M20 190 V110 h100 v80Z" fill="#333333" />
            <path d="M34 110 V70 q0 -22 36 -22 q36 0 36 22 V110Z" fill="#A5A59D" />
            <circle cx="70" cy="80" r="16" fill="#F5E642" />
            <path d="M70 80 l10 -8" fill="none" strokeWidth="3" />
            <path d="M106 96 h34 v10 h-34Z" fill="#F7F7F2" />
          </g>
        </svg>
        <div className="px-3 pt-3 pb-4 sm:pl-0 sm:pr-10 sm:pb-7">{children}</div>
      </div>
      <div aria-hidden="true" className="h-6 sm:h-9 border-t-2 border-[#101010] bg-[#333333]" />
    </div>
  );
}

function TypewriterTextStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [speed, setSpeed] = useState(4);
  const [press, setPress] = useState<Press>('nothing');
  const [count, setCount] = useState(0);
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      pace: () => {
        setSpeed(40);
        setCount(0);
      },
      skip: () => {
        setPress('finish');
        setCount(MESSAGE.length);
      },
    }
  );
  const pacing = beat === 'pace';
  const skipping = beat === 'skip';
  const rate = pacing ? speed : skipping ? 5 : 40;
  const later = !pacing && !skipping;
  const shown = reducedMotion || later ? MESSAGE.length : count;

  useEffect(() => {
    if (reducedMotion || later || count >= MESSAGE.length) return;
    const t = setTimeout(() => setCount((n) => n + 1), 1000 / rate);
    return () => clearTimeout(t);
  }, [count, rate, reducedMotion, later]);

  useEffect(() => setCount(0), [beat]);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <PostOffice>
        <div className="relative border-2 border-[#101010] bg-[#F7F7F2] shadow-[6px_6px_0_#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 sm:px-4 py-2 text-[12px] sm:text-sm font-semibold">
            <span className="font-display font-bold">Telegram</span>
            <span>Ridge Post Office, 10:42</span>
          </p>
          <p className="m-0 px-3 sm:px-4 py-4 min-h-[112px] font-mono text-lg sm:text-xl leading-relaxed tracking-wide" aria-label={MESSAGE}>
            <span aria-hidden="true">
              {MESSAGE.slice(0, shown)}
              {shown < MESSAGE.length && <span className="inline-block w-3 h-6 -mb-1 bg-[#101010]" />}
            </span>
          </p>
          <p className="m-0 border-t border-dashed border-[#A5A59D] px-3 sm:px-4 py-1.5 font-mono text-[12px]">
            {pacing ? `Whole message in ${(MESSAGE.length / speed).toFixed(1)} s` : skipping ? 'You pressed the slip.' : 'Delivered.'}
          </p>
          {named && <Tag className="absolute right-3 -top-3">Letter by letter, press to finish</Tag>}
        </div>
      </PostOffice>
      {pacing && (
        <Slider
          label="Letters a second"
          value={speed}
          min={2}
          max={122}
          step={4}
          readout={String(speed)}
          onChange={(next) => {
            setSpeed(next);
            setCount(0);
            if (next >= 20 && next <= 66) pass('pace');
            else if (next < 20) setHint('Grandma is still waiting to hear when you arrive. This is a short message!');
            else setHint('It appears all at once. You could have skipped the effect altogether.');
          }}
        />
      )}
      {skipping && (
        <Toggles<Press>
          label="What a press on the slip does"
          options={[
            { id: 'nothing', label: 'Nothing' },
            { id: 'restart', label: 'Starts it again' },
            { id: 'finish', label: 'Shows the rest at once' },
          ]}
          value={press}
          onPick={(next) => {
            setPress(next);
            if (next === 'finish') {
              setCount(MESSAGE.length);
              pass('finish');
            } else if (next === 'restart') {
              setCount(0);
              setHint('Back to the first letter. Pressing made the wait longer.');
            } else setHint('You pressed, and it carried on at the same slow pace.');
          }}
        />
      )}
      {(pacing || skipping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const typewriterTextLesson: Lesson = {
  slug: 'typewriter-text',
  Stage: TypewriterTextStage,
  beats: [
    {
      id: 'pace',
      step: 'Speed',
      kind: 'task',
      say: 'A telegram arrives, one letter at a time. Painfully slowly.',
      detail: 'Set a pace that feels alive without making anyone wait.',
      replies: {
        pace: 'Fast enough that the whole message is there in about a second, slow enough that you see it being written.',
        shown: 'At about 40 letters a second, you see it being written and still have the whole message in about a second.',
      },
    },
    {
      id: 'skip',
      step: 'Hurry',
      kind: 'task',
      say: 'This one is still printing, and you’re in a hurry.',
      detail: 'Decide what pressing the slip should do.',
      replies: {
        finish: 'One press and the whole message is there. The effect never stands between you and the words.',
        shown: 'Pressing should show the rest at once, so the effect never stands between you and the words.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does letter-by-letter text earn its place?',
      options: [
        { label: 'One short line, played once', reply: 'Yes. A greeting or an answer being written feels alive and costs nobody time.' },
        { label: 'Terms people must read in full', reply: 'Nobody should wait for text they need. Show it all at once.' },
        { label: 'Every row of a long list', reply: 'Repeated on every row, it adds up to a long wait for nothing.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a typewriter effect.',
    plain: 'Text that appears one letter at a time, as if being written right now. Keep it fast and short, and let a press show the rest.',
    alsoCalled: ['Typing animation', 'Text streaming', 'Letter-by-letter reveal'],
    seenIn: 'Answers appearing in ChatGPT and Claude, headlines on product sites, and dialogue boxes in games.',
  },
  prompt:
    'Add a typewriter effect to the hero headline: reveal it one character at a time at about 40 characters per second, with a blinking block cursor that disappears when done. Play it once per visit, never on long text. A click, tap or key press shows the full text at once. Reserve the final height before it starts so nothing below moves. Give screen readers the full text immediately via an aria-label and hide the animated characters. Under prefers-reduced-motion, show the text straight away.',
};
