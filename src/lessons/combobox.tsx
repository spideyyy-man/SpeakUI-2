import { useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Find = 'list' | 'blank' | 'narrow';
type None = 'silent' | 'sorry' | 'close';

/** A river ferry’s ticket window, with the boat waiting behind it. */
function TicketWindow({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 360" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 210 q90 -34 190 -10 t210 -8 t300 -6 V360 H0Z" fill="#C8C8C0" />
        <path d="M0 268 H700 V360 H0Z" fill="#333333" />
        <path d="M20 296 q16 -9 32 0 t32 0 M560 318 q16 -9 32 0 t32 0 M110 336 q16 -9 32 0 t32 0 M610 286 q12 -7 24 0 t24 0" fill="none" stroke="#A5A59D" strokeWidth="2" />
        <g {...ink}>
          <path d="M12 246 H150 l-16 34 H34Z" fill="#101010" />
          <path d="M34 246 V216 H122 V246Z" fill="#F7F7F2" />
          <path d="M48 226 h14 v10 h-14Z M74 226 h14 v10 h-14Z M100 226 h14 v10 h-14Z" fill="#333333" />
          <path d="M66 216 V188 h22 V216Z" fill="#F5E642" />
          <path d="M640 268 V120 M624 268 V196 H690 V268" fill="none" strokeWidth="5" />
          <path d="M610 92 h78 v36 h-78Z" fill="#F5E642" />
          <path d="M626 110 h40 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative mx-auto my-3 sm:my-8 w-[calc(100%-24px)] sm:w-[390px]">
        <div aria-hidden="true" className="border-2 border-b-0 border-[#101010] bg-[#101010] text-[#F7F7F2] px-4 py-2 font-display font-bold text-center">River ferry tickets</div>
        <div className="border-2 border-[#101010] bg-[#F7F7F2] p-3 sm:p-5 min-h-[252px]">{children}</div>
      </div>
    </div>
  );
}

const Row = ({ children, on = false }: { children: React.ReactNode; on?: boolean }) => (
  <li className={`flex items-center min-h-[38px] px-3 text-[15px] border-b border-[#C8C8C0] last:border-b-0 ${on ? 'bg-[#F5E642] font-semibold' : ''}`}>
    <span>{children}</span>
  </li>
);

function ComboboxStage({ beat, done, showMe }: StageProps) {
  const [find, setFind] = useState<Find>('list');
  const [none, setNone] = useState<None>('silent');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { find: () => setFind('narrow'), typo: () => setNone('close') });
  const way: Find = beat === 'find' ? find : 'narrow';
  const typo = beat === 'typo';
  const typed = typo ? 'wilow lok' : way === 'blank' ? 'Willow Locks' : way === 'narrow' ? 'wil' : 'Choose a stop';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <TicketWindow>
        <p className="m-0 mb-1.5 text-sm font-semibold">Where to?</p>
        <div className="relative flex items-center justify-between border-2 border-[#101010] h-12 px-3 text-base">
          <span>
            {typed}
            {way !== 'list' && <span aria-hidden="true" className="inline-block w-0.5 h-5 ml-0.5 -mb-1 bg-[#101010]" />}
          </span>
          {(way === 'list' || (way === 'narrow' && !typo)) && <span aria-hidden="true">▾</span>}
          {named && <Tag className="absolute right-2 -top-4">Type or choose</Tag>}
        </div>
        {!typo && way === 'list' && (
          <div className="relative">
            <ul className="m-0 p-0 list-none border-2 border-t-0 border-[#101010]">
              {['Abbey Steps', 'Alder Bend', 'Anchor Yard', 'Ash Ferry'].map((s) => (
                <Row key={s}>{s}</Row>
              ))}
            </ul>
            <span aria-hidden="true" className="absolute right-1 top-1 w-1.5 h-3 bg-[#101010]" />
            <p className="m-0 mt-1.5 text-[13px] text-right">and 60 more below</p>
          </div>
        )}
        {!typo && way === 'blank' && <p className="m-0 mt-3 bg-[#101010] text-[#F7F7F2] px-3 py-2 text-sm font-semibold">We don’t stop at “Willow Locks”.</p>}
        {!typo && way === 'narrow' && (
          <ul className="m-0 p-0 list-none border-2 border-t-0 border-[#101010]">
            {['Willow Bank', 'Willow Lock', 'Wilton Quay'].map((s) => (
              <Row key={s} on={s === 'Willow Lock'}>
                <b className="underline underline-offset-4">{s.slice(0, 3)}</b>
                {s.slice(3)}
              </Row>
            ))}
          </ul>
        )}
        {typo && none === 'sorry' && (
          <ul className="m-0 p-0 list-none border-2 border-t-0 border-[#101010]">
            <Row>Nothing found</Row>
          </ul>
        )}
        {typo && none === 'close' && (
          <ul className="m-0 p-0 list-none border-2 border-t-0 border-[#101010]">
            <li className="px-3 pt-2 text-[13px]">Did you mean</li>
            <Row on>Willow Lock</Row>
            <Row>Willow Bank</Row>
          </ul>
        )}
      </TicketWindow>
      {beat === 'find' && (
        <Toggles<Find>
          label="How you choose a stop"
          options={[
            { id: 'list', label: 'A long list' },
            { id: 'blank', label: 'An empty box' },
            { id: 'narrow', label: 'A box that narrows the list' },
          ]}
          value={find}
          onPick={(next) => {
            setFind(next);
            if (next === 'narrow') pass('narrow');
            else if (next === 'blank') setHint('One letter too many and you’re stuck. It knows every stop, but won’t show you.');
            else setHint('Willow starts with W. That’s a long way down.');
          }}
        />
      )}
      {typo && (
        <Toggles<None>
          label="What a misspelling gets"
          options={[
            { id: 'silent', label: 'Silence' },
            { id: 'sorry', label: '“Nothing found”' },
            { id: 'close', label: 'The closest stops' },
          ]}
          value={none}
          onPick={(next) => {
            setNone(next);
            if (next === 'close') pass('close');
            else if (next === 'sorry') setHint('At least it answers. But it sounds as if the stop doesn’t exist.');
            else setHint('Is it still looking? Is it broken? It doesn’t say.');
          }}
        />
      )}
      {(beat === 'find' || typo) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const comboboxLesson: Lesson = {
  slug: 'combobox',
  Stage: ComboboxStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'The ferry has 64 stops. You want Willow Lock.',
      detail: 'Choose the quickest way to tell the ticket window.',
      replies: {
        narrow: 'Three letters, three stops left. You type what you remember and pick the rest.',
        shown: 'A box that narrows the list needs three letters. Type what you remember, then pick.',
      },
    },
    {
      id: 'typo',
      step: 'Misspell',
      kind: 'task',
      say: 'In a hurry, you type “wilow lok”.',
      detail: 'Decide what the window should answer.',
      replies: {
        close: 'It understood you anyway. The boat leaves in two minutes and you’re on it.',
        shown: 'Offering the closest stops gets you on the boat, spelling mistakes and all.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which question is this box made for?',
      options: [
        { label: 'Your country, from 195', reply: 'Yes. People know the name, and typing three letters beats scrolling past a hundred others.' },
        { label: 'Small, medium or large', reply: 'Three options should simply be visible. Typing to find one of them is extra work.' },
        { label: 'Your message to the driver', reply: 'There’s no list to choose from. Give it a plain, roomy box.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a combobox.',
    plain: 'A text box and a list in one. You type a few letters, the list shrinks to what matches, and you pick.',
    alsoCalled: ['Autocomplete', 'Typeahead', 'Searchable select'],
    seenIn: 'Choosing a city in Google Maps, a person in a Gmail “To” field, and a country at almost any checkout.',
  },
  prompt:
    'Build a combobox for choosing one of 200 cities. Follow the ARIA combobox pattern: an input with role="combobox", aria-expanded and aria-activedescendant, and a listbox below it. Open on focus, filter on every keystroke anywhere in the name (ignoring accents and case), mark the matching letters, and show at most 8 results at once. Arrow keys move, Enter chooses, Escape closes, and the typed text is never thrown away. Tolerate small typos and offer the closest matches; if there are none, say so and how to fix it. Rows are at least 44px on touch, and on phones the list must stay above the keyboard.',
};
