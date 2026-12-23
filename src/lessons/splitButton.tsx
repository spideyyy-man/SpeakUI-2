import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Layout = 'row' | 'split';
type Parts = 'one' | 'two';

const MORE = ['Schedule send', 'Send as PDF', 'Save as draft'];

/** A small office: a filing cabinet, a wall calendar, a desk calculator. */
function Office({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M30 190 h110 v90 h-110Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M30 210 h110" fill="none" strokeWidth="3" />
          {Array.from({ length: 15 }, (_, i) => (
            <rect key={i} x={38 + (i % 5) * 20} y={218 + Math.floor(i / 5) * 20} width="14" height="14" fill={i === 7 ? '#F5E642' : '#E8E8E2'} strokeWidth="1" />
          ))}
          <path d="M570 370 V200 h100 V370Z" fill="#C8C8C0" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M580 ${212 + i * 52} h80 v42 h-80Z`} fill="#E8E8E2" strokeWidth="2" />
              <path d={`M606 ${228 + i * 52} h28`} fill="none" stroke={i === 1 ? '#F5E642' : '#101010'} strokeWidth="5" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SplitButtonStage({ beat, done, showMe }: StageProps) {
  const [layout, setLayout] = useState<Layout>('row');
  const [parts, setParts] = useState<Parts>('one');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { layout: () => setLayout('split'), parts: () => setParts('two') });
  const laying = beat === 'layout';
  const parting = beat === 'parts';
  const row = laying && layout === 'row';
  const one = parting && parts === 'one';
  const open = !row;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Office>
        <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">Ledgerly · Invoices</p>
          <div className="px-3 py-2.5 text-[10px]">
            <div className="border-2 border-[#101010] p-2">
              <p className="m-0 flex justify-between font-mono text-[9px]">
                <span>INV-0042</span>
                <span>Due 30 April</span>
              </p>
              <p className="m-0 mt-1 text-[12px] font-semibold">Harbour Bakery</p>
              {[
                ['Bookkeeping, March', '£840'],
                ['VAT return', '£400'],
              ].map(([item, cost]) => (
                <p key={item} className="m-0 mt-1 flex justify-between border-b border-[#C8C8C0] pb-0.5">
                  <span>{item}</span>
                  <span className="font-mono">{cost}</span>
                </p>
              ))}
              <p className="m-0 mt-1 flex justify-between font-semibold">
                <span>Total</span>
                <span className="font-mono">£1,240</span>
              </p>
            </div>
            <div className="relative mt-2.5 flex justify-end">
              {row ? (
                <div className="flex flex-wrap justify-end gap-1">
                  {['Send', ...MORE].map((b) => (
                    <span key={b} className="border-2 border-[#101010] px-1.5 py-1 font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
              ) : (
                <div className={`flex font-semibold ${one ? 'outline outline-[3px] outline-offset-2 outline-[#F5E642]' : ''}`}>
                  <span className="bg-[#101010] px-3 py-1.5 text-[#F7F7F2]">Send invoice</span>
                  <span className={`flex items-center bg-[#101010] px-1.5 text-[#F7F7F2] ${one ? '' : 'border-l-2 border-[#F7F7F2]'}`}>
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
              {open && (
                <ul className="absolute right-0 top-[calc(100%+4px)] m-0 w-[130px] list-none border-2 border-[#101010] bg-[#F7F7F2] p-0 shadow-[3px_3px_0_rgba(16,16,16,0.2)]">
                  {(one ? ['Send invoice', ...MORE] : MORE).map((m, i) => (
                    <li key={m} className={`px-2 py-1 ${i === 0 && one ? 'bg-[#F5E642]' : ''}`}>
                      {m}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className={`m-0 ${row ? 'mt-3' : one ? 'mt-[112px]' : 'mt-[90px]'} font-mono text-[11px] leading-tight text-[#333333]`}>
              {row ? 'Which one is the usual?' : one ? 'Every send: open the menu, then pick Send' : 'Send: one click. The arrow holds the rest.'}
            </p>
          </div>
          {named && <Tag className="absolute right-2 -top-3">The usual action, plus an arrow</Tag>}
        </div>
      </Office>
      {laying && (
        <Toggles<Layout>
          label="Send, schedule, send as PDF, save as draft"
          options={[
            { id: 'row', label: 'Four equal buttons in a row' },
            { id: 'split', label: 'One Send button with a small arrow for the rest' },
          ]}
          value={layout}
          onPick={(next) => {
            setLayout(next);
            if (next === 'split') pass('split');
            else setHint('Four buttons of equal weight. Callum’s eye has to find Send among them every single time.');
          }}
        />
      )}
      {parting && (
        <Toggles<Parts>
          label="Clicking the main part of the button"
          options={[
            { id: 'one', label: 'Opens the menu, like the arrow' },
            { id: 'two', label: 'Sends straight away; only the arrow opens the menu' },
          ]}
          value={parts}
          onPick={(next) => {
            setParts(next);
            if (next === 'two') pass('two');
            else setHint('Every send is now two clicks: open the menu, pick Send. Forty invoices, eighty clicks.');
          }}
        />
      )}
      {(laying || parting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const splitButtonLesson: Lesson = {
  slug: 'split-button',
  Stage: SplitButtonStage,
  beats: [
    {
      id: 'layout',
      step: 'Layout',
      kind: 'task',
      say: 'Callum is a bookkeeper who sends forty invoices a week. Nine times out of ten he just sends; now and then he schedules one or saves a draft.',
      detail: 'Decide how the four actions are laid out.',
      replies: {
        split: 'One strong “Send invoice” button with a small arrow joined to its side. The usual action is obvious; the rest wait behind the arrow.',
        shown: 'Pairing the usual action with a small arrow for its variations keeps one clear button and the options close by.',
      },
    },
    {
      id: 'parts',
      step: 'Parts',
      kind: 'task',
      say: 'Now the button has two parts.',
      detail: 'Decide what clicking the big part does.',
      replies: {
        two: 'The big part sends in one click. Only the arrow, with its own divider, opens the menu of other ways to send.',
        shown: 'The main part runs the usual action at once; only the arrow, visibly separate, opens the alternatives.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a button with an arrow of alternatives fit?',
      options: [
        { label: 'One usual action with a few close variations', reply: 'Yes. Like Merge, Squash and merge, Rebase and merge on GitHub.' },
        { label: 'Actions that have nothing to do with each other', reply: 'Hidden behind an arrow, unrelated actions are hard to find. Show them separately.' },
        { label: 'When the usual action is Delete', reply: 'Never make a destructive action the one-click part.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a split button.',
    plain: 'A button in two parts: the main part runs the usual action in one click, and a small arrow beside it opens a menu of related alternatives.',
    alsoCalled: ['Split dropdown', 'Button with menu', 'Dropdown button'],
    seenIn: 'GitHub’s Merge button, Gmail’s Send with Schedule send, and Save / Save as in Microsoft Office.',
  },
  prompt:
    'Turn the invoice actions into a split button: a primary “Send invoice” button and, joined to its right with a 2px divider, a 32px arrow button (aria-haspopup="menu", aria-expanded) that opens a menu with Schedule send, Send as PDF and Save as draft. Clicking the main part sends immediately; give both parts their own focus ring and keyboard access.',
};
