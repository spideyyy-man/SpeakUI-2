import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Shape = 'raw' | 'grouped';
type Paste = 'reject' | 'clean';

/** A dental surgery reception: a counter, a check-in tablet on a stand, a plant, a tooth poster. */
function Reception({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 300 H700 V380 H0Z" fill="#C8C8C0" strokeWidth="4" />
          <path d="M0 300 H700" fill="none" strokeWidth="8" />
          <path d="M40 120 h90 v110 h-90Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M66 146 q19 -12 38 0 q6 26 -6 52 q-6 8 -10 -12 q-3 -8 -6 0 q-4 20 -10 12 q-12 -26 -6 -52Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M600 300 l8 -50 h44 l8 50Z" fill="#333333" strokeWidth="3" />
          <path d="M630 250 q-30 -40 -10 -90 M630 250 q20 -50 40 -70 M630 250 q-4 -60 6 -110" fill="none" strokeWidth="4" />
          <ellipse cx="616" cy="166" rx="12" ry="6" fill="#C8C8C0" strokeWidth="2" />
          <ellipse cx="668" cy="182" rx="12" ry="6" fill="#C8C8C0" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-8 sm:pb-[90px]">{children}</div>
    </div>
  );
}

function InputMaskStage({ beat, done, showMe }: StageProps) {
  const [shape, setShape] = useState<Shape>('raw');
  const [paste, setPaste] = useState<Paste>('reject');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { shape: () => setShape('grouped'), paste: () => setPaste('clean') });
  const shaping = beat === 'shape';
  const pasting = beat === 'paste';
  const grouped = !shaping || shape === 'grouped';
  const refused = pasting && paste === 'reject';
  const value = pasting ? (refused ? '+44 7700-900 123' : '+44 7700 900 123') : grouped ? '07700 900 123' : '07700900123';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Reception>
        <div className="relative mx-auto max-w-[320px] rounded-[14px] border-[6px] border-[#101010] bg-[#F7F7F2] px-4 py-3 text-[#101010]">
          <p className="m-0 text-xs font-semibold">Kingsway Dental · check in</p>
          <p className="m-0 mt-0.5 text-[11px]">We’ll text you when Dr Ruiz is ready.</p>
          <label className="mt-3 block text-[11px] font-semibold" htmlFor="im-phone">
            Mobile number
          </label>
          <div className={`mt-1 flex items-center justify-between border-2 px-2 py-1.5 ${refused ? 'border-[#101010] bg-[#E8E8E2]' : 'border-[#101010]'}`}>
            <input
              id="im-phone"
              readOnly
              value={value}
              className="w-full min-w-0 bg-transparent font-mono text-[15px] tracking-[0.04em] outline-none"
            />
            {grouped && !refused && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
          </div>
          <p className="m-0 mt-1 min-h-[1.2em] font-mono text-[10px] text-[#333333]">
            {refused ? '✕ Use numbers only, no spaces or dashes' : pasting ? 'Pasted from your contacts, tidied up' : grouped ? 'Groups of 5, 3 and 3, as you type' : ' '}
          </p>
          <p className="m-0 mt-2 border-2 border-[#101010] bg-[#101010] py-1.5 text-center text-xs font-semibold text-[#F7F7F2]">Check in</p>
          {named && <Tag className="absolute right-2 -top-3">Shaped as you type, pastes tidied</Tag>}
        </div>
      </Reception>
      {shaping && (
        <Toggles<Shape>
          label="As Mrs Adeyemi types her number"
          options={[
            { id: 'raw', label: 'One long run of digits' },
            { id: 'grouped', label: 'Spaces appear in the usual places' },
          ]}
          value={shape}
          onPick={(next) => {
            setShape(next);
            if (next === 'grouped') pass('grouped');
            else setHint('07700900123. Was that 900 or 990? She has to count the digits with a finger.');
          }}
        />
      )}
      {pasting && (
        <Toggles<Paste>
          label="She pastes “+44 7700-900 123” from her contacts"
          options={[
            { id: 'reject', label: 'Error: numbers only' },
            { id: 'clean', label: 'The field tidies it' },
          ]}
          value={paste}
          onPick={(next) => {
            setPaste(next);
            if (next === 'clean') pass('clean');
            else setHint('The form knows exactly what she meant, and makes her delete every space and dash by hand.');
          }}
        />
      )}
      {(shaping || pasting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const inputMaskLesson: Lesson = {
  slug: 'input-mask',
  Stage: InputMaskStage,
  beats: [
    {
      id: 'shape',
      step: 'Shape',
      kind: 'task',
      say: 'Mrs Adeyemi checks in at the dentist on a tablet. She types her mobile number so they can text her when it’s her turn.',
      detail: 'Decide what she sees as the digits go in.',
      replies: {
        grouped: '07700 900 123: spaces drop in as she types, in the same places as on a card. She checks it in one glance.',
        shown: 'Adding spaces in the familiar places as people type lets them check a long number at a glance.',
      },
    },
    {
      id: 'paste',
      step: 'Paste',
      kind: 'task',
      say: 'Next time she pastes her number from her contacts, with a country code, a dash and spaces.',
      detail: 'Decide what the field does with it.',
      replies: {
        clean: 'The field keeps the digits, puts the spaces back where they belong, and moves on. Nothing to fix by hand.',
        shown: 'Accepting pasted numbers in any common style and tidying them is kinder than rejecting what the person clearly meant.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which fields are worth shaping like this?',
      options: [
        { label: 'Phone, card and sort code numbers, and dates', reply: 'Yes. Fixed patterns of digits that people read back and check.' },
        { label: 'Names and addresses', reply: 'They have no fixed shape. Forcing one rejects real names.' },
        { label: 'A password', reply: 'People need to type it exactly. Adding characters would change it.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an input mask.',
    plain: 'A field that shapes what people type as they type it, like spaces in a phone number or slashes in a date, and tidies pasted text, while keeping just the digits.',
    alsoCalled: ['Masked input', 'Input formatting', 'Formatted input'],
    seenIn: 'Card number fields at checkout, phone fields in banking apps, and date of birth fields in government forms.',
  },
  prompt:
    'Add an input mask to the mobile number field: group digits 5-3-3 as people type (07700 900 123), keep the caret in place when they edit the middle, accept pasted numbers with spaces, dashes, brackets or +44 and normalise them, and store digits only. Use inputmode="tel" and autocomplete="tel", never block a keystroke, and check the length on blur with a plain error message.',
};
