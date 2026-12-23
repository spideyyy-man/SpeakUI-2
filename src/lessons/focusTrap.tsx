import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Tab = 'escape' | 'loop';
type Close = 'top' | 'back';

const RING = 'shadow-[0_0_0_2px_#101010,0_0_0_5px_#F5E642]';

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="absolute -right-2 -top-2.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#101010] px-1 font-mono text-[8px] font-normal text-[#F5E642] no-underline">
      {children}
    </span>
  );
}

/** A desk set up for one-handed work: a big trackball, a wrist brace, a mug. */
function Desk({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 360 H700" fill="none" strokeWidth="5" />
          <path d="M40 360 v-10 q0 -16 40 -16 h50 q20 0 20 16 v10Z" fill="#333333" strokeWidth="3" />
          <circle cx="100" cy="330" r="16" fill="#F5E642" strokeWidth="3" />
          <path d="M560 360 v-46 h44 v46Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M604 326 q16 0 16 12 q0 12 -16 12" fill="none" strokeWidth="3" />
          <path d="M620 360 q10 -30 50 -30 q-6 20 -14 30Z" fill="#C8C8C0" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function FocusTrapStage({ beat, done, showMe }: StageProps) {
  const [tab, setTab] = useState<Tab>('escape');
  const [close, setClose] = useState<Close>('top');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { tab: () => setTab('loop'), close: () => setClose('back') });
  const tabbing = beat === 'tab';
  const closing = beat === 'close';
  const escape = tabbing && tab === 'escape';
  const top = closing && close === 'top';
  const open = !closing;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Desk>
        <div className="relative mx-auto max-w-[400px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <div className="relative">
            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-[#101010] px-3 py-2 text-[10px]">
              <span className={`relative font-display text-[12px] font-bold ${top ? RING : ''}`}>
                Brookfield Council
                {top && <Badge>Esc</Badge>}
              </span>
              {['Bins', 'Council tax', 'Parking', 'Libraries'].map((l) => (
                <span key={l} className={`relative underline ${l === 'Bins' && escape ? RING : ''}`}>
                  {l}
                  {l === 'Bins' && escape && <Badge>4</Badge>}
                </span>
              ))}
            </p>
            <div className="px-3 py-3 text-[10px]">
              <p className="m-0 font-display text-[16px] font-bold">Bin collections</p>
              <p className="m-0 mt-1">Next collection at 14 Mill Lane: Tuesday, recycling and food waste.</p>
              <span className={`relative mt-2 inline-block border-2 border-[#101010] px-2 py-1 font-semibold ${closing && !top ? RING : ''}`}>
                Get updates
                {closing && !top && <Badge>Esc</Badge>}
              </span>
              <p className="m-0 mt-3 text-[#333333]">Garden waste · Bulky items · Report a missed bin</p>
            </div>
            {open && (
              <div className="absolute inset-0 flex items-center justify-center bg-[rgba(16,16,16,0.55)] p-3">
                <div className="relative w-[230px] border-2 border-[#101010] bg-[#F7F7F2] p-3 text-[10px]">
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center border border-[#101010]">
                    <X aria-hidden="true" className="h-3 w-3" />
                    <Badge>3</Badge>
                  </span>
                  <p className="m-0 text-[12px] font-semibold">Get bin-day reminders</p>
                  <p className="m-0 mt-2 font-semibold">Email</p>
                  <span className={`relative mt-0.5 block h-6 border-2 border-[#101010] ${escape ? '' : RING}`}>
                    <Badge>{escape ? '1' : '1 · 4'}</Badge>
                  </span>
                  <span className="relative mt-2 inline-block bg-[#101010] px-2 py-1 font-semibold text-[#F7F7F2]">
                    Subscribe
                    <Badge>2</Badge>
                  </span>
                </div>
              </div>
            )}
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {escape
              ? 'Tab 4 slipped behind the box, onto “Bins”'
              : top
                ? 'Esc: focus thrown back to the top of the page'
                : closing
                  ? 'Esc: focus back on “Get updates”'
                  : 'Tab 4 loops back to the email field'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Focus stays in, then goes back</Tag>}
        </div>
      </Desk>
      {tabbing && (
        <Toggles<Tab>
          label="After the last control in the box, Tab goes"
          options={[
            { id: 'escape', label: 'On to the links on the page behind' },
            { id: 'loop', label: 'Back round to the first field in the box' },
          ]}
          value={tab}
          onPick={(next) => {
            setTab(next);
            if (next === 'loop') pass('loop');
            else setHint('His fourth Tab lands on “Bins”, hidden behind the dark overlay. He can’t see where he is, or get back to the box.');
          }}
        />
      )}
      {closing && (
        <Toggles<Close>
          label="When he presses Escape, focus goes"
          options={[
            { id: 'top', label: 'To the top of the page' },
            { id: 'back', label: 'Back to the button that opened the box' },
          ]}
          value={close}
          onPick={(next) => {
            setClose(next);
            if (next === 'back') pass('back');
            else setHint('Focus jumps to the top of the page. He has to press Tab 23 times to get back to where he was.');
          }}
        />
      )}
      {(tabbing || closing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const focusTrapLesson: Lesson = {
  slug: 'focus-trap',
  Stage: FocusTrapStage,
  beats: [
    {
      id: 'tab',
      step: 'Tab',
      kind: 'task',
      say: 'Malik has used only the keyboard since a wrist injury. On his council’s website, a box pops up over the page offering bin-day reminders.',
      detail: 'Decide where Tab goes after the last control in the box.',
      replies: {
        loop: 'Tab cycles round the box: email, Subscribe, close, then email again. Malik never ends up lost behind it.',
        shown: 'While a box sits over the page, keep keyboard focus inside it, looping from the last control back to the first.',
      },
    },
    {
      id: 'close',
      step: 'Close',
      kind: 'task',
      say: 'He presses Escape to close the box.',
      detail: 'Decide where his focus goes next.',
      replies: {
        back: 'Focus returns to “Get updates”, right where he left off. He carries on down the page.',
        shown: 'When the box closes, put focus back on whatever opened it.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should keyboard focus be held inside?',
      options: [
        { label: 'Dialogs, menus and drawers that sit over the page', reply: 'Yes. Focus belongs with whatever is on top.' },
        { label: 'A normal page with nothing on top', reply: 'Never hold focus on a page. People must be able to Tab everywhere.' },
        { label: 'A box with no keyboard way to close it', reply: 'That’s a dead end. Always offer Escape and a close button.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a focus trap.',
    plain: 'Keeping keyboard focus inside a dialog or drawer while it’s open, looping from the last control to the first, and returning focus to whatever opened it when it closes.',
    alsoCalled: ['Focus lock', 'Trapped focus', 'Focus containment'],
    seenIn: 'GOV.UK modals, Radix and Headless UI dialogs, and the browser’s own <dialog> element.',
  },
  prompt:
    'Make the reminders dialog trap focus: use the native <dialog> with showModal() (or set inert on the rest of the page) so Tab and Shift+Tab cycle only through its controls, move focus to the email field when it opens, close it on Escape, and return focus to the “Get updates” button when it closes.',
};
