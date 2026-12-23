import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type First = 'menu' | 'jump';
type Seen = 'hidden' | 'focus';

const LINKS = ['Adult social care', 'Benefits', 'Bins and recycling', 'Births, deaths', 'Business', 'Council tax', 'Education', 'Housing', 'Libraries', 'Parking', 'Planning', 'Roads'];

/** A desk: a big keyboard on a wrist rest, a mug, a desk lamp. */
function Desk({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 330 H700" fill="none" strokeWidth="4" />
          <path d="M20 322 l10 -36 h150 l10 36Z" fill="#333333" strokeWidth="3" />
          {[0, 1, 2].map((r) => (
            <path key={r} d={`M${40 + r * 4} ${296 + r * 9} h${130 - r * 8}`} fill="none" stroke="#C8C8C0" strokeWidth="5" strokeDasharray="9 3" />
          ))}
          <path d="M70 312 h50" fill="none" stroke="#F5E642" strokeWidth="5" />
          <path d="M560 330 v-40 h34 v40Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M594 300 q14 0 14 12 q0 10 -14 10" fill="none" strokeWidth="3" />
          <path d="M650 330 h40 M670 330 L640 250 L680 210" fill="none" strokeWidth="4" />
          <path d="M664 196 l34 6 l-8 28Z" fill="#F5E642" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function SkipLinkStage({ beat, done, showMe }: StageProps) {
  const [first, setFirst] = useState<First>('menu');
  const [seen, setSeen] = useState<Seen>('hidden');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { first: () => setFirst('jump'), seen: () => setSeen('focus') });
  const firsting = beat === 'first';
  const seeing = beat === 'seen';
  const menu = firsting && first === 'menu';
  const invisible = seeing && seen === 'hidden';
  const ring = 'outline outline-[3px] outline-[#101010] outline-offset-0 bg-[#F5E642] text-[#101010]';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Desk>
        <div className="relative mx-auto max-w-[320px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          {!menu && !invisible && (
            <p className="m-0 bg-[#F7F7F2] px-2.5 pt-2">
              <span className={`inline-block px-2 py-1 text-[11px] font-semibold underline ${ring}`}>Skip to main content</span>
            </p>
          )}
          <p className="m-0 flex items-center justify-between px-2.5 pt-2 text-[12px] font-bold">
            Kirkdale Council
            <span className="border-2 border-[#101010] px-2 text-[10px] font-normal">Search</span>
          </p>
          <p className="m-0 flex flex-wrap gap-x-2 gap-y-1 border-b-2 border-[#101010] px-2.5 py-2 text-[10px]">
            {LINKS.map((l, i) => (
              <span key={l} className={menu && i === 0 ? `px-0.5 ${ring}` : 'underline'}>
                {l}
              </span>
            ))}
            <span className="font-mono text-[#333333]">+26 more</span>
          </p>
          <div className="px-2.5 py-2.5 text-[11px]">
            <p className="m-0 font-display text-[15px] font-bold">Find your bin day</p>
            <p className="m-0 mt-1.5 text-[10px] font-semibold">Postcode</p>
            <p className="m-0 mt-0.5 h-6 w-[60%] border-2 border-[#101010]" />
            <p className="m-0 mt-2 inline-block bg-[#101010] px-2.5 py-1 font-semibold text-[#F7F7F2]">Find</p>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-2.5 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {menu ? '39 presses of Tab to reach the form' : invisible ? 'Tab 1 · focus is on… nothing you can see' : 'Tab 1 · Enter · straight to the form'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">First Tab, past the menu</Tag>}
        </div>
      </Desk>
      {firsting && (
        <Toggles<First>
          label="Emeka presses Tab once. Focus lands on"
          options={[
            { id: 'menu', label: 'The first of 38 menu links' },
            { id: 'jump', label: 'A link that jumps to the main content' },
          ]}
          value={first}
          onPick={(next) => {
            setFirst(next);
            if (next === 'jump') pass('jump');
            else setHint('Tab, Tab, Tab… 38 presses through the menu to reach one box. On every page of the site.');
          }}
        />
      )}
      {seeing && (
        <Toggles<Seen>
          label="That first link is"
          options={[
            { id: 'hidden', label: 'Invisible, even when it has focus' },
            { id: 'focus', label: 'Hidden until it gets focus, then clearly shown' },
          ]}
          value={seen}
          onPick={(next) => {
            setSeen(next);
            if (next === 'focus') pass('focus');
            else setHint('Focus is somewhere he can’t see. Emeka has no idea what pressing Enter will do.');
          }}
        />
      )}
      {(firsting || seeing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const skipLinkLesson: Lesson = {
  slug: 'skip-link',
  Stage: SkipLinkStage,
  beats: [
    {
      id: 'first',
      step: 'First',
      kind: 'task',
      say: 'Emeka uses the keyboard, not a mouse. He wants to check his bin day on the council website, which has 38 links in its menu.',
      detail: 'Decide where his first press of Tab lands.',
      replies: {
        jump: 'The first Tab lands on “Skip to main content”. One Enter and he’s in the postcode box, past all 38 links.',
        shown: 'A link at the very start of the page that jumps to the main content lets keyboard users bypass the menu on every page.',
      },
    },
    {
      id: 'seen',
      step: 'Seen',
      kind: 'task',
      say: 'Mouse users never need that link.',
      detail: 'Decide when it’s visible.',
      replies: {
        focus: 'Out of sight until it gets keyboard focus, then a bold, clearly outlined link at the top. Emeka sees exactly where he is.',
        shown: 'Hiding it until it’s focused, then showing it clearly, keeps the page tidy for mouse users and usable for keyboard users.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Who relies on a jump past the menu?',
      options: [
        { label: 'Keyboard, switch and screen reader users', reply: 'Yes. Anyone moving through the page one element at a time.' },
        { label: 'Mouse users', reply: 'They click straight to the content. The link stays out of their way.' },
        { label: 'Only visitors to the home page', reply: 'Every page repeats the same menu. Put it on every page.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a skip link.',
    plain: 'A “Skip to main content” link that comes first on every page, hidden until it gets keyboard focus, so keyboard users can jump past the menu.',
    alsoCalled: ['Skip navigation', 'Skip to content link', 'Bypass link'],
    seenIn: 'GOV.UK, the BBC, GitHub and most accessible websites.',
  },
  prompt:
    'Add a skip link as the first focusable element on every page: <a href="#main" class="skip-link">Skip to main content</a>, visually hidden until :focus, then shown at the top left with a high-contrast background and a 3px outline. Give <main id="main" tabindex="-1"> so focus actually moves there, and test it with Tab.',
};
