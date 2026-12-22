import { useEffect, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag } from './kit';

type Control = 'switch' | 'check' | 'radio';
const CYCLE: Record<Control, Control> = { switch: 'check', check: 'radio', radio: 'switch' };
/** What the learner sees before the Name step: shapes, not terms. */
const SHAPE: Record<Control, string> = { switch: 'Slide', check: 'Square', radio: 'Round' };
const TERM: Record<Control, string> = { switch: 'Switch', check: 'Checkbox', radio: 'Radio buttons' };

const QUESTIONS = [
  { id: 'wifi', ask: 'Wi-Fi', fits: 'switch' as Control },
  { id: 'langs', ask: 'Which languages do you speak?', fits: 'check' as Control },
  { id: 'plan', ask: 'Choose your plan', fits: 'radio' as Control },
];
const START: Record<string, Control> = { wifi: 'radio', langs: 'switch', plan: 'check' };
const TOPPINGS = ['Cheese', 'Mushrooms', 'Olives', 'Peppers'];
const SPEEDS = [
  { id: 'standard', label: 'Standard', note: 'Free · 3–5 days' },
  { id: 'express', label: 'Express', note: '$4 · tomorrow' },
  { id: 'pickup', label: 'Pick up in store', note: 'Free · today' },
];

/** The tablet every step happens on; `dark` turns its whole screen dark at once. */
function Tablet({ app, dark = false, children }: { app: string; dark?: boolean; children: ReactNode }) {
  return (
    <div className="w-full max-w-[660px] flex items-center gap-2.5 p-2.5 sm:p-3.5 rounded-[28px] sm:rounded-[34px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10 shadow-[0_48px_90px_-40px_rgba(0,0,0,0.95)]">
      <span aria-hidden="true" className="hidden sm:block w-1.5 h-1.5 rounded-full bg-[#333333] shrink-0" />
      <div
        className={`flex-1 min-w-0 rounded-[18px] sm:rounded-[22px] overflow-hidden transition-colors duration-300 ${
          dark ? 'bg-[#262623] text-[#F7F7F2]' : 'bg-[#F7F7F2] text-[#101010]'
        }`}
      >
        <div aria-hidden="true" className="flex items-center justify-between px-4 sm:px-6 pt-2.5 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="font-display">{app}</span>
          <i className="block w-5 h-2.5 rounded-[3px] border border-current" />
        </div>
        <div className="px-4 sm:px-7 pt-4 pb-6 sm:pb-8">{children}</div>
      </div>
    </div>
  );
}

const MUSHROOMS = [[-30, -20], [18, -38], [34, 10], [-12, 30]];
const OLIVES = [[0, -18], [-38, 8], [28, -12], [14, 40], [-22, -44]];
const PEPPERS = [[-14, 4, 30], [40, -26, -20], [-28, 32, 70], [22, 22, -50]];

/** The pizza on the order screen: each ticked topping appears on it. */
function Pizza({ toppings }: { toppings: string[] }) {
  const has = (t: string) => toppings.includes(t);
  return (
    <svg aria-hidden="true" viewBox="-80 -80 160 160" className="w-[150px] sm:w-full max-w-[200px] mx-auto">
      <circle r="74" fill="#E8E8E2" stroke="#101010" strokeWidth="3" />
      <circle r="61" fill={has('Cheese') ? '#F5E642' : '#F7F7F2'} stroke="#A5A59D" strokeWidth="1.5" style={{ transition: 'fill 300ms' }} />
      {has('Mushrooms') && MUSHROOMS.map(([x, y], i) => <path key={i} d={`M${x! - 7} ${y} a7 7 0 0 1 14 0 Z`} fill="#A5A59D" stroke="#333333" strokeWidth="1.5" />)}
      {has('Olives') && OLIVES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="none" stroke="#101010" strokeWidth="3.5" />)}
      {has('Peppers') &&
        PEPPERS.map(([x, y, r], i) => (
          <rect key={i} x={x! - 9} y={y! - 2.5} width="18" height="5" rx="2.5" fill="#333333" transform={`rotate(${r} ${x} ${y})`} />
        ))}
    </svg>
  );
}

/** A tiny picture of each control, used where the learner picks a control for a question. */
function ControlGlyph({ c }: { c: Control }) {
  if (c === 'switch')
    return (
      <span aria-hidden="true" className="relative inline-block w-9 h-5 rounded-full bg-[#101010]">
        <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#F7F7F2]" />
      </span>
    );
  if (c === 'check')
    return (
      <span aria-hidden="true" className="inline-flex gap-1">
        <span className="w-4 h-4 bg-[#101010] inline-flex items-center justify-center">
          <Check className="w-3 h-3 text-[#F7F7F2]" strokeWidth={3} />
        </span>
        <span className="w-4 h-4 border-2 border-[#101010]" />
      </span>
    );
  return (
    <span aria-hidden="true" className="inline-flex gap-1">
      <span className="w-4 h-4 rounded-full border-2 border-[#101010] inline-flex items-center justify-center">
        <span className="w-2 h-2 rounded-full bg-[#101010]" />
      </span>
      <span className="w-4 h-4 rounded-full border-2 border-[#101010]" />
    </span>
  );
}

function SelectionStage({ beat, done, showMe }: StageProps) {
  const [dark, setDark] = useState(false);
  const [toppings, setToppings] = useState<string[]>([]);
  const [speed, setSpeed] = useState<string | null>(null);
  const [sorted, setSorted] = useState<Record<string, Control>>(START);
  const [touched, setTouched] = useState(false);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'notice') setDark(true);
    else if (beat === 'boxes') setToppings(['Cheese', 'Olives']);
    else if (beat === 'radios') setSpeed('express');
    else if (beat === 'sort') setSorted({ wifi: 'switch', langs: 'check', plan: 'radio' });
    else return;
    done('shown');
  }, [showMe, beat, done]);

  if (beat === 'notice') {
    return (
      <Tablet app="Settings" dark={dark}>
        <div className="grid sm:grid-cols-[140px_1fr] gap-6">
          <ul aria-hidden="true" className="hidden sm:block m-0 p-0 list-none space-y-1 text-sm">
            {['General', 'Display', 'Sound', 'Privacy'].map((s) => (
              <li key={s} className={`px-2.5 py-1.5 rounded-md ${s === 'Display' ? (dark ? 'bg-[#F7F7F2]/12 font-semibold' : 'bg-[#E8E8E2] font-semibold') : 'opacity-70'}`}>
                {s}
              </li>
            ))}
          </ul>
          <div>
            <p className="m-0 font-display text-xl font-bold">Display</p>
            <div className="mt-5 flex items-center justify-between gap-4 py-3 border-y border-current/20">
              <span id="dark-label" className="font-medium">Dark mode</span>
              <button
                type="button"
                role="switch"
                aria-checked={dark}
                aria-labelledby="dark-label"
                onClick={() => {
                  setDark(!dark);
                  if (!dark) done('on');
                }}
                className={`relative w-14 h-8 rounded-full transition-colors duration-200 ${dark ? 'bg-[#F5E642]' : 'bg-[#A5A59D]'}`}
              >
                <span
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-[#101010] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    dark ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>
            <p className="m-0 mt-3 text-sm opacity-75">Text size · Medium</p>
            <div aria-hidden="true" className="mt-5 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`h-14 rounded-md transition-colors duration-300 ${dark ? 'bg-[#F7F7F2]/10' : 'bg-[#E8E8E2]'}`} />
              ))}
            </div>
          </div>
        </div>
      </Tablet>
    );
  }

  if (beat === 'boxes') {
    return (
      <Tablet app="Forno">
        <form
          className="grid sm:grid-cols-[1fr_200px] gap-5 sm:gap-8 items-center"
          onSubmit={(e) => {
            e.preventDefault();
            if (toppings.length > 0) done(toppings.length > 1 ? 'many' : 'one');
          }}
        >
          <div>
            <fieldset className="m-0 p-0 border-0">
              <legend className="font-display text-xl font-bold">Build your pizza</legend>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-1 gap-x-3">
                {TOPPINGS.map((t) => (
                  <label key={t} className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={toppings.includes(t)}
                      onChange={(e) => setToppings((prev) => (e.target.checked ? [...prev, t] : prev.filter((x) => x !== t)))}
                      className="w-5 h-5 accent-[#101010]"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="submit"
              disabled={toppings.length === 0}
              className="mt-4 w-full min-h-[44px] rounded-full bg-[#101010] text-[#F7F7F2] font-semibold disabled:opacity-40"
            >
              Add to order
            </button>
          </div>
          <div className="order-first sm:order-none">
            <Pizza toppings={toppings} />
          </div>
        </form>
      </Tablet>
    );
  }

  if (beat === 'radios') {
    const chosen = SPEEDS.find((s) => s.id === speed);
    return (
      <Tablet app="Forno">
        <div className="grid sm:grid-cols-[1fr_180px] gap-5 sm:gap-7 items-start">
          <fieldset className="m-0 p-0 border-0">
            <legend className="float-left w-full font-display text-xl font-bold">Delivery</legend>
            <div className="clear-left pt-4 space-y-2">
              {SPEEDS.map((s) => (
                <label
                  key={s.id}
                  className={`flex items-center gap-3 px-3 min-h-[52px] rounded-xl border-2 cursor-pointer transition-colors ${
                    speed === s.id ? 'border-[#101010]' : 'border-[#C8C8C0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={s.id}
                    checked={speed === s.id}
                    onChange={() => {
                      setSpeed(s.id);
                      done('picked');
                    }}
                    className="w-5 h-5 accent-[#101010]"
                  />
                  <span className="flex-1 font-medium">{s.label}</span>
                  <span className="text-sm text-[#333333]">{s.note}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div aria-hidden="true" className="p-4 rounded-xl bg-[#E8E8E2] text-sm">
            <p className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#333333]">Your order</p>
            <p className="m-0 mt-2 font-semibold">1 × Pizza</p>
            <p className="m-0 mt-3 pt-3 border-t border-[#A5A59D] min-h-[2.5rem]">{chosen ? `${chosen.label} · ${chosen.note}` : 'How should it reach you?'}</p>
          </div>
        </div>
      </Tablet>
    );
  }

  // sort, and the steps after it: each question with the control the learner chose for it
  const answers: Record<string, Control> = beat === 'sort' ? sorted : { wifi: 'switch', langs: 'check', plan: 'radio' };
  const right = QUESTIONS.filter((q) => answers[q.id] === q.fits).length;
  const cycle = (id: string) => {
    if (beat !== 'sort') return;
    const next = { ...sorted, [id]: CYCLE[sorted[id]!] };
    setSorted(next);
    setTouched(true);
    if (QUESTIONS.every((q) => next[q.id] === q.fits)) done('sorted');
  };

  return (
    <Tablet app="Form builder">
      <div className="flex items-baseline justify-between gap-3">
        <p className="m-0 font-display text-xl font-bold">Sign-up form</p>
        <span className="font-mono text-[11px] text-[#333333]">3 questions</span>
      </div>
      <ul className="m-0 mt-4 p-0 list-none divide-y divide-[#C8C8C0] border-y border-[#C8C8C0]">
        {QUESTIONS.map((q) => {
          const c = answers[q.id]!;
          const ok = c === q.fits;
          return (
            <li key={q.id} className="flex items-center justify-between gap-4 py-3">
              <span className="font-medium">{q.ask}</span>
              {beat === 'sort' ? (
                <span className="flex items-center gap-2">
                  {touched && ok && <Check aria-hidden="true" className="w-4 h-4" strokeWidth={3} />}
                  <button
                    type="button"
                    onClick={() => cycle(q.id)}
                    aria-label={`Control for “${q.ask}”: ${SHAPE[c]}. Tap to change.`}
                    className="inline-flex items-center gap-2.5 px-3 min-h-[44px] min-w-[7.5rem] rounded-lg border-2 border-[#101010] text-sm font-semibold hover:bg-[#E8E8E2]"
                  >
                    <ControlGlyph c={c} />
                    {SHAPE[c]}
                  </button>
                </span>
              ) : (
                <span className="flex items-center gap-2.5 min-h-[44px]">
                  <ControlGlyph c={c} />
                  {named ? <Tag>{TERM[c]}</Tag> : <span className="text-sm font-semibold">{SHAPE[c]}</span>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {beat === 'sort' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-xs text-[#333333]">Tap a control to change its shape: slide → square → round</p>
          <p aria-live="polite" className="m-0 px-2 py-1 bg-[#F5E642] text-sm font-semibold">
            {right === 3 ? 'All three fit.' : `${right} of 3 fit.`}
          </p>
        </div>
      )}
    </Tablet>
  );
}

export const selectionControlsLesson: Lesson = {
  slug: 'toggle-checkbox-radio',
  Stage: SelectionStage,
  beats: [
    {
      id: 'notice',
      step: 'Slide',
      kind: 'task',
      say: 'Some settings take effect the moment you touch them.',
      detail: 'Turn on Dark mode.',
      replies: {
        on: 'It changed the instant you flipped it, with no Save button. That instant effect is what a sliding control promises: on or off, right now.',
        shown: 'Flipped on, and the card changed at once with no Save button. A sliding control means on or off, right now.',
      },
    },
    {
      id: 'boxes',
      step: 'Square',
      kind: 'task',
      say: 'Now choose what goes on your pizza.',
      detail: 'Tick what you like, then press Add to order.',
      replies: {
        many: 'You ticked several, and nothing happened until you pressed Add to order. Square boxes mean: pick as many as you like, including none.',
        one: 'You ticked one, but you could have ticked all four. Square boxes mean: as many as you like, including none, and nothing happens until you confirm.',
        shown: 'Cheese and olives, two at once. Square boxes mean: pick as many as you like, and confirm with a button.',
      },
    },
    {
      id: 'radios',
      step: 'Round',
      kind: 'task',
      say: 'Pick how your order should arrive.',
      detail: 'Choose one, then try choosing another.',
      replies: {
        picked:
          'Only one can stay picked: choose another and the first one clears. Round buttons mean exactly one from this list, with every choice in view so you can compare them.',
        shown: 'Express is picked, and the others cleared. Round buttons mean: exactly one from this list.',
      },
    },
    {
      id: 'sort',
      step: 'Match',
      kind: 'task',
      say: 'Every one of these has the wrong control. Fix them.',
      detail: 'Tap a control to change its shape until each question has the one that fits.',
      replies: {
        sorted:
          'All three fit. Wi-Fi is on or off right away, so it slides. Languages can be several, so they’re square. A plan is exactly one, so it’s round.',
        shown: 'Wi-Fi slides because it’s on or off right away; languages are square because you can speak several; a plan is round because you pick exactly one.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are switches, checkboxes and radio buttons.',
    plain:
      'Three controls for three kinds of choice: a switch turns one thing on or off right away, checkboxes let you pick any number, and radio buttons let you pick exactly one.',
    alsoCalled: ['Toggle', 'Check box', 'Option buttons', 'Selection controls'],
    seenIn: 'Phone settings, sign-up forms, checkout pages and search filters.',
  },
  prompt:
    'Use a switch for on/off settings that take effect immediately, checkboxes when people can choose any number of options (including none) and confirm with a button, and radio buttons when they must choose exactly one option from a short list of two to five visible choices.',
};
