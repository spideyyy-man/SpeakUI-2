import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, stageBtn, useBeats } from './kit';

type Show = 'inline' | 'box' | 'copy';
type Long = 'shrink' | 'wrap' | 'scroll';

const SHORT = 'water --bed 3 --minutes 10';
const LONG = `${SHORT} --start 06:30 --skip-if-rain`;

/** What lands in the controller, and what it answers, for each way of printing the command. */
const RESULT: Record<Show, [string, string]> = {
  inline: [`${SHORT}.`, 'Error: “10.” is not a number'],
  box: [`$ ${SHORT}`, 'Error: “$” is not a command'],
  copy: [SHORT, 'Watering bed 3'],
};

function Greenhouse({ wet, children }: { wet: boolean; children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 118" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M0 70 L350 6 L700 70 V118 H0Z" fill="#F7F7F2" {...ink} />
        <path d="M116 49 V118 M233 28 V118 M350 6 V118 M467 28 V118 M584 49 V118" fill="none" stroke="#A5A59D" strokeWidth="2" />
        <path d="M20 92 H680" stroke="#333333" strokeWidth="5" />
        {[90, 220, 350, 480, 610].map((x) => (
          <g key={x}>
            <path d={`M${x - 8} 94 h16 l4 8 h-24Z`} fill="#101010" />
            {wet && <path d={`M${x - 10} 106 l-7 12 M${x} 106 v12 M${x + 10} 106 l7 12`} fill="none" {...ink} />}
          </g>
        ))}
      </svg>
      <div className="p-3 sm:px-8 sm:py-5">{children}</div>
      <svg viewBox="0 0 700 84" className="block w-full" aria-hidden="true">
        <rect y="52" width="700" height="32" fill="#333333" />
        {[50, 135, 220, 305, 390, 475, 560, 645].map((x, i) => (
          <g key={x} {...ink}>
            <path d={`M${x} 56 V${i % 2 ? 22 : 14}`} fill="none" />
            <path d={`M${x} 44 q-22 -4 -24 -22 q20 2 24 22 q4 -20 24 -22 q-2 18 -24 22Z`} fill={i % 3 === 1 ? '#F5E642' : '#A5A59D'} />
          </g>
        ))}
      </svg>
    </div>
  );
}

function CodeBlockStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('inline');
  const [sent, setSent] = useState<Show | null>(null);
  const [long, setLong] = useState<Long>('shrink');
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      copy: () => {
        setShow('copy');
        setSent('copy');
      },
      wide: () => setLong('scroll'),
    }
  );
  const first = beat === 'copy';
  const look: Show = first ? show : 'copy';
  const pasted: Show | null = first ? sent : 'copy';
  const fit: Long = beat === 'wide' ? long : 'scroll';
  const text = first ? SHORT : LONG;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Greenhouse wet={pasted === 'copy'}>
        <div className="grid sm:grid-cols-[1.35fr_1fr] gap-3 sm:gap-6 items-start">
          <div className="relative min-w-0 border-2 border-[#101010] bg-[#F7F7F2] p-3 sm:p-4 text-sm">
            <p className="m-0 font-display font-bold text-base">Sprinkler manual, page 4</p>
            {look === 'inline' ? (
              <p className="m-0 mt-2 leading-relaxed">To water the tomatoes for ten minutes, send {SHORT}. Then close the roof.</p>
            ) : (
              <>
                <p className="m-0 mt-2">To water the tomatoes, send:</p>
                <div className="mt-2 flex items-stretch bg-[#101010] text-[#F7F7F2]">
                  <div
                    role="group"
                    aria-label="The command"
                    tabIndex={fit === 'scroll' && !first ? 0 : undefined}
                    className={`min-w-0 flex-1 px-3 py-3 font-mono ${first ? 'text-[12px] sm:text-[13px] whitespace-pre-wrap' : fit === 'shrink' ? 'text-[5.5px] whitespace-pre' : fit === 'wrap' ? 'text-[13px] break-all' : 'text-[13px] whitespace-pre overflow-x-auto'}`}
                  >
                    {look === 'box' && <span className="text-[#A5A59D]">$ </span>}
                    {text}
                  </div>
                  {look === 'copy' && (
                    <span aria-hidden="true" className="shrink-0 w-11 flex items-center justify-center border-l-2 border-[#333333] text-[#F5E642]">
                      <Copy className="w-4 h-4" />
                    </span>
                  )}
                </div>
                <p className="m-0 mt-2">Then close the roof.</p>
              </>
            )}
            {named && <Tag className="absolute right-3 -top-3">Own box, own copy button</Tag>}
          </div>
          <div className="min-w-0 border-2 border-[#101010] bg-[#333333] p-2">
            <div className="min-h-[92px] bg-[#141413] text-[#F7F7F2] p-3 font-mono text-[12px] leading-relaxed">
              <p className="m-0 text-[#A5A59D]">Controller</p>
              {pasted ? (
                <>
                  <p className="m-0 break-words">&gt; {RESULT[pasted][0]}</p>
                  <p className={`m-0 font-semibold ${pasted === 'copy' ? 'text-[#F5E642]' : 'text-[#F7F7F2] underline'}`}>{RESULT[pasted][1]}</p>
                </>
              ) : (
                <p className="m-0">&gt; _</p>
              )}
            </div>
          </div>
        </div>
      </Greenhouse>

      {first && (
        <>
          <Toggles<Show>
            label="How the manual prints it"
            options={[
              { id: 'inline', label: 'In the sentence' },
              { id: 'box', label: 'In a box' },
              { id: 'copy', label: 'In a box that copies itself' },
            ]}
            value={show}
            onPick={(next) => {
              setShow(next);
              setSent(null);
              setHint('');
            }}
          />
          <button
            type="button"
            className={stageBtn}
            onClick={() => {
              setSent(show);
              if (show === 'copy') pass('clean');
              else if (show === 'inline') setHint('You picked up the full stop too. Where does the command end?');
              else setHint('You can see where it ends now, but the $ came along. It was only there to say “type here”.');
            }}
          >
            Copy it to the controller
          </button>
        </>
      )}
      {beat === 'wide' && (
        <Toggles<Long>
          label="What a long line does"
          options={[
            { id: 'shrink', label: 'Shrinks to fit' },
            { id: 'wrap', label: 'Breaks in two' },
            { id: 'scroll', label: 'Scrolls sideways' },
          ]}
          value={long}
          onPick={(next) => {
            setLong(next);
            if (next === 'scroll') pass('scroll');
            else if (next === 'wrap') setHint('One command now looks like two, split in the middle of a word.');
            else setHint('It fits, but nobody can read it.');
          }}
        />
      )}
      {(first || beat === 'wide') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const codeBlockLesson: Lesson = {
  slug: 'code-block',
  Stage: CodeBlockStage,
  beats: [
    {
      id: 'copy',
      step: 'Copy',
      kind: 'task',
      say: 'One line starts the sprinklers. Copy it exactly.',
      detail: 'Change how the manual prints the command, then copy it across until the water runs.',
      replies: {
        clean: 'Only the command went across. One press, nothing extra, and the tomatoes get their water.',
        shown: 'In its own box with a copy button, only the command goes across. Nothing extra to trip over.',
      },
    },
    {
      id: 'wide',
      step: 'Long lines',
      kind: 'task',
      say: 'The next command is wider than the page.',
      detail: 'Choose what a long line should do.',
      replies: {
        scroll: 'The line stays whole and readable. Swipe it sideways, or just press copy.',
        shown: 'Scrolling sideways keeps the line whole and readable, and the copy button still takes all of it.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What else deserves a box like this?',
      options: [
        { label: 'Anything people must copy exactly', reply: 'Yes. Commands, keys and settings break if one character is off, so make copying foolproof.' },
        { label: 'An important paragraph', reply: 'It would look like something to type. Give a key paragraph a heading or a quiet background instead.' },
        { label: 'One file name in a sentence', reply: 'Too much for a word or two. Keep it in the sentence and just change its typeface.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a code block.',
    plain: 'A box that shows code exactly as it must be typed, in letters of equal width. A button copies it whole, so nothing is lost or added on the way.',
    alsoCalled: ['Code snippet', 'Snippet', 'Pre-formatted text'],
    seenIn: 'Answers from ChatGPT and Claude, every README on GitHub, and install steps in the docs of any tool.',
  },
  prompt:
    'Build a code block component: monospace text on a dark surface, whitespace preserved, long lines scrolling sideways inside the block (never wrapping, never widening the page). Add a copy button of at least 44px in the top-right corner that copies only the code, without prompts like “$” or line numbers, then shows “Copied” for 2 seconds and announces it politely to screen readers. Make the scrolling area focusable by keyboard. Show the language or file name as a small label, colour the syntax with at least 4.5:1 contrast, and mark line numbers as unselectable.',
};
