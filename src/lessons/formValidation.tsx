import { useState, type ReactNode } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type When = 'end' | 'typing' | 'leaving';
type Words = 'code' | 'blame' | 'help';

const SAYS: Record<Words, string> = {
  code: 'Error 422: invalid input.',
  blame: 'Wrong boot size.',
  help: 'Boots come in EU sizes 35 to 49. Yours is printed inside your shoe.',
};

/** A ski rental counter: skis and boots on the wall, the rental card on the desk. */
function SkiShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] text-[#101010] overflow-hidden">
      <div className="grid sm:grid-cols-[150px_1fr_110px] items-end">
        <svg viewBox="0 0 150 330" className="hidden sm:block w-full self-stretch" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g {...ink}>
            <path d="M0 40 H150 V50 H0Z M0 210 H150 V220 H0Z" fill="#A5A59D" />
            {[20, 36, 64, 80, 108, 124].map((sx, i) => (
              <path key={sx} d={`M${sx} 300 V34 q0 -16 6 -20 q6 4 6 20 V300Z`} fill={i < 2 ? '#F5E642' : i < 4 ? '#F7F7F2' : '#333333'} />
            ))}
            <path d="M0 300 H150 V330 H0Z" fill="#333333" />
          </g>
        </svg>
        <div className="p-3 sm:px-2 sm:py-7">{children}</div>
        <svg viewBox="0 0 110 330" className="hidden sm:block w-full self-stretch" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g {...ink}>
            {[70, 160, 250].map((sy, i) => (
              <g key={sy}>
                <path d={`M0 ${sy} H110 V${sy + 8} H0Z`} fill="#A5A59D" />
                <path d={`M32 ${sy} V${sy - 46} h24 l4 24 q26 2 28 22Z`} fill={i === 1 ? '#F5E642' : '#F7F7F2'} />
                <path d={`M34 ${sy - 34} h22 M36 ${sy - 22} h24`} strokeWidth="4" />
              </g>
            ))}
            <path d="M0 300 H110 V330 H0Z" fill="#333333" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Field({ label, value, bad, good, children }: { label: string; value: string; bad?: boolean; good?: boolean; children?: ReactNode }) {
  return (
    <div className="text-sm">
      <span className="font-semibold">{label}</span>
      <span className={`mt-1 flex items-center justify-between h-11 px-3 border-2 border-[#101010] bg-[#F7F7F2] text-base ${bad ? 'border-l-[10px]' : ''}`}>
        {value}
        {good && <Check aria-hidden="true" className="w-5 h-5" />}
        {bad && <CircleAlert aria-hidden="true" className="w-5 h-5" />}
      </span>
      {children}
    </div>
  );
}

function FormValidationStage({ beat, done, showMe }: StageProps) {
  const [when, setWhen] = useState<When>('end');
  const [words, setWords] = useState<Words>('code');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('leaving'), words: () => setWords('help') });
  const first = beat === 'when';
  const way: When = first ? when : 'leaving';
  const said: Words = beat === 'words' ? words : first ? 'blame' : 'help';
  const note = (text: string) => (
    <p className="m-0 mt-1.5 flex gap-1.5 font-semibold leading-snug">
      <span aria-hidden="true">↑</span> {text}
    </p>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <SkiShop>
        <div className="relative border-2 border-[#101010] bg-[#E8E8E2] p-3 sm:p-5 space-y-3 min-h-[318px]">
          <p className="m-0 font-display font-bold text-lg">Ski rental card</p>
          {first && when === 'end' && <p className="m-0 bg-[#101010] text-[#F7F7F2] px-3 py-2 text-sm font-semibold">Something is wrong with your card. Please check it.</p>}
          <Field label="Name" value="Mika" good={way !== 'end'} />
          <Field label="Height in cm" value={first && when === 'typing' ? '1' : '174'} bad={first && when === 'typing'} good={way === 'leaving'}>
            {first && when === 'typing' && note('That’s too short to ski!')}
          </Field>
          {!(first && when === 'typing') && (
            <Field label="Boot size" value="9" bad={way === 'leaving'}>
              {way === 'leaving' && note(first ? 'Boots come in sizes 35 to 49.' : SAYS[said])}
            </Field>
          )}
          {named && <Tag className="absolute right-3 -top-3">Next to the box, right away</Tag>}
        </div>
      </SkiShop>
      {first && (
        <Toggles<When>
          label="When the card speaks up"
          options={[
            { id: 'end', label: 'After you hand it in' },
            { id: 'typing', label: 'While you’re typing' },
            { id: 'leaving', label: 'When you move on' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'leaving') pass('leaving');
            else if (next === 'typing') setHint('You typed the 1 of 174 and were told off. Let people finish.');
            else setHint('Something is wrong, but where? You check every box again.');
          }}
        />
      )}
      {beat === 'words' && (
        <Toggles<Words>
          label="What the note says"
          options={[
            { id: 'code', label: '“Error 422”' },
            { id: 'blame', label: '“Wrong boot size”' },
            { id: 'help', label: 'What fits, and where to look' },
          ]}
          value={words}
          onPick={(next) => {
            setWords(next);
            if (next === 'help') pass('help');
            else if (next === 'blame') setHint('Nine is the size you always buy. Why is it wrong here?');
            else setHint('That’s a note for the people who built it, not for you.');
          }}
        />
      )}
      {(first || beat === 'words') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const formValidationLesson: Lesson = {
  slug: 'form-validation',
  Stage: FormValidationStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'You handed in the rental card. It came back.',
      detail: 'Choose the moment when the card should tell you.',
      replies: {
        leaving: 'You finished the box, moved on, and heard about it while it was still easy to fix.',
        shown: 'Speaking up when you leave a box lets you finish first, and fix it while you’re still close.',
      },
    },
    {
      id: 'words',
      step: 'Words',
      kind: 'task',
      say: 'Now you know where it’s wrong. But what should you write?',
      detail: 'Find the note that gets Mika the right boots.',
      replies: {
        help: 'It says what works and where to find it. Mika looks inside the shoe, writes 42, and goes skiing.',
        shown: 'A good note says what works and where to find it. No codes, and no blame.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What if someone still hands it in with a mistake?',
      options: [
        { label: 'Keep every answer and go to the first problem', reply: 'Yes. They land right where help is needed, and nothing has to be typed twice.' },
        { label: 'Empty the card so they can start fresh', reply: 'One wrong box would cost them all the right ones. Never throw answers away.' },
        { label: 'Turn the button grey until it’s perfect', reply: 'A grey button can’t say what’s missing. Let them press it, then show them.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called form validation.',
    plain: 'Checking what people fill in and helping them fix it. The best kind waits until they’ve finished a box, then says right beside it what would work.',
    alsoCalled: ['Inline validation', 'Field errors', 'Input validation'],
    seenIn: 'Sign-up pages that say a username is taken, card numbers at a checkout, and every tax return.',
  },
  prompt:
    'Add inline validation to this form. Check a field when the person leaves it, never on the first keystroke; once it shows an error, re-check on every keystroke so the message disappears as soon as it’s fixed. Put the message directly under the field in plain words that say what would work (“Use a date after today”), with an icon as well as a colour. Link it with aria-describedby and set aria-invalid. On submit, keep every answer, move focus to the first problem, and list all of them at the top if there are more than two. Keep the submit button enabled, accept spaces and dashes in numbers, and repeat every check on the server.',
};
