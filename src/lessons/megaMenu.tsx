import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Layout = 'list' | 'groups';
const GROUPS: Array<{ name: string; items: Array<[string, string]> }> = [
  { name: 'Money', items: [['Invoicing', 'Send bills and chase late ones'], ['Payments', 'Take cards and bank transfers'], ['Payouts', 'Move money to your bank']] },
  { name: 'People', items: [['Team', 'Invite people and manage seats'], ['Payroll', 'Pay staff on time'], ['Time off', 'Holidays and sick days']] },
  { name: 'Reports', items: [['Revenue', 'Monthly and yearly totals'], ['Tax', 'VAT returns, ready to file'], ['Exports', 'CSV and PDF downloads']] },
  { name: 'Setup', items: [['Integrations', 'Connect your other tools'], ['Branding', 'Your logo and colours'], ['Security', 'Passwords and two-step login']] },
];
const FLAT = GROUPS.flatMap((g) => g.items.map(([label]) => label)).sort();
const ACTIONS = [
  'New invoice',
  'Change password',
  'Invite a teammate',
  'Turn on two-step login',
  'Download VAT return',
  'Connect your bank',
  'Export this month as CSV',
  'Switch to dark mode',
];
const TARGET = 'Turn on two-step login';
const match = (q: string) => ACTIONS.filter((a) => a.toLowerCase().includes(q.trim().toLowerCase()));

function Site({ layout, onPick, named }: { layout: Layout; onPick: (label: string) => void; named: boolean }) {
  const item = 'w-full text-left outline-none hover:bg-[#E8E8E2] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#101010]';
  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-5 h-12 px-4 border-b border-[#101010]/10 text-[14px] font-semibold">
        <span className="font-display text-base font-bold">Ledgerly</span>
        <span className="inline-flex items-center gap-1 border-b-2 border-[#101010]">
          Products <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="text-[#333333]">Pricing</span>
        <span className="text-[#333333]">Docs</span>
      </div>
      {layout === 'list' ? (
        <ul aria-label="Products" className="m-0 p-2 list-none">
          {FLAT.map((label) => (
            <li key={label}>
              <button type="button" onClick={() => onPick(label)} className={`${item} h-8 px-2 text-[13px] font-semibold`}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 p-3">
          {GROUPS.map((g) => (
            <div key={g.name}>
              <p className="m-0 mb-1 px-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#333333]">{g.name}</p>
              <ul aria-label={g.name} className="m-0 p-0 list-none">
                {g.items.map(([label, desc]) => (
                  <li key={label}>
                    <button type="button" onClick={() => onPick(label)} className={`${item} px-1.5 py-1`}>
                      <span className="block text-[13px] font-semibold">{label}</span>
                      <span className="block text-[12px] leading-snug text-[#333333]">{desc}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {named && <Tag className="absolute right-3 -bottom-3">See everything at once</Tag>}
    </div>
  );
}

/** The keyboard on the desk under the screen. `lit` marks the shortcut's keys; `down` presses them. */
function Keyboard({ lit, down }: { lit: boolean; down: boolean }) {
  const cap = (label: string, key: string, grow = 1, hot = false) => (
    <span
      key={key}
      className={`h-7 rounded-[4px] border-b-[3px] flex items-center justify-center font-mono text-[9px] font-semibold transition-transform ${
        hot && lit ? 'bg-[#F5E642] border-[#A5A59D] text-[#101010]' : 'bg-[#262623] border-[#101010] text-[#A5A59D]'
      } ${hot && lit && down ? 'translate-y-[2px] border-b-[1px]' : ''}`}
      style={{ flexGrow: grow, flexBasis: 0 }}
    >
      {label}
    </span>
  );
  const blanks = (n: number, row: string) => Array.from({ length: n }, (_, i) => cap('', `${row}${i}`));
  return (
    <div aria-hidden="true" className="hidden sm:flex w-full max-w-[560px] flex-col gap-1.5 p-3 rounded-[10px] bg-[#141413] ring-1 ring-[#F7F7F2]/10">
      <div className="flex gap-1.5">{[cap('Esc', 'esc', 1.4), ...blanks(12, 'a')]}</div>
      <div className="flex gap-1.5">{[cap('', 'tab', 1.8), ...blanks(11, 'b')]}</div>
      <div className="flex gap-1.5">{[cap('', 'caps', 2.1), ...blanks(6, 'c'), cap('K', 'k', 1, true), ...blanks(3, 'd'), cap('', 'enter', 2)]}</div>
      <div className="flex gap-1.5">{[cap('Ctrl', 'ctrl', 1.6, true), cap('', 'alt', 1.2), cap('', 'space', 7), cap('', 'alt2', 1.2), cap('', 'ctrl2', 1.6)]}</div>
    </div>
  );
}

/** The office desk: the screen on top, the keyboard in front of it. */
function Desk({ children, keys }: { children: ReactNode; keys: ReactNode }) {
  return (
    <div className="relative w-full max-w-[680px] border-2 border-[#333333] bg-[#1C1C1A] px-3 sm:px-10 pt-8 pb-8 flex flex-col items-center gap-8">
      <div className="w-full max-w-[440px] flex flex-col gap-6">{children}</div>
      {keys}
    </div>
  );
}

function App({
  open,
  query,
  active,
  landed,
  onOpen,
  onQuery,
  onKey,
  onPick,
  inputRef,
  triggerRef,
  named,
}: {
  open: boolean;
  query: string;
  active: number;
  landed: string;
  onOpen: () => void;
  onQuery: (q: string) => void;
  onKey: (e: KeyboardEvent<HTMLInputElement>) => void;
  onPick: (a: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  named: boolean;
}) {
  const results = match(query);
  return (
    <div
      className="relative w-full h-[270px] overflow-hidden bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="flex items-center gap-3 h-12 px-3 border-b border-[#101010]/10">
        <span className="font-display text-base font-bold">Ledgerly</span>
        <button
          ref={triggerRef}
          type="button"
          onClick={onOpen}
          className="ml-auto inline-flex items-center gap-2 h-9 pl-2.5 pr-1.5 min-w-[200px] border border-[#101010]/25 text-[13px] text-[#333333] hover:border-[#101010] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          Search or jump to…
          <kbd className="ml-auto px-1.5 py-0.5 bg-[#E8E8E2] font-mono text-[11px] text-[#101010]">Ctrl K</kbd>
        </button>
      </div>
      <div className="flex">
        <div aria-hidden="true" className="w-[96px] shrink-0 p-3 space-y-2 border-r border-[#101010]/10 h-[222px]">
          {[70, 54, 62, 48, 58].map((w, i) => (
            <span key={i} className="block h-2 bg-[#E8E8E2]" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="p-4 min-w-0">
          <p className="m-0 font-display text-lg font-bold">{landed || 'Overview'}</p>
          <p className="m-0 mt-1 text-[13px] text-[#333333]">{landed === TARGET ? 'Two-step login is on. You’ll confirm new sign-ins on your phone.' : 'Three invoices due this week.'}</p>
        </div>
      </div>
      {open && (
        <div className="absolute inset-0 bg-[#101010]/45 flex justify-center pt-6 px-4">
          <div className="w-full max-w-[340px] self-start bg-[#F7F7F2] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)]">
            <div className="flex items-center gap-2 h-11 px-3 border-b border-[#101010]/10">
              <Search className="w-4 h-4 text-[#333333]" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                readOnly={named}
                onChange={(e) => onQuery(e.target.value)}
                onKeyDown={onKey}
                role="combobox"
                aria-label="Jump to"
                aria-expanded="true"
                aria-controls="jump-results"
                aria-activedescendant={results[active] ? `jump-${active}` : undefined}
                placeholder="Type a page or an action…"
                className="flex-1 min-w-0 bg-transparent text-[14px] outline-none placeholder:text-[#A5A59D]"
              />
            </div>
            <ul id="jump-results" role="listbox" aria-label="Results" className="m-0 p-1 list-none max-h-[160px] overflow-auto">
              {results.length === 0 && <li className="px-2 py-2 text-[13px] text-[#333333]">Nothing matches “{query}”.</li>}
              {results.map((a, i) => (
                <li
                  key={a}
                  id={`jump-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPick(a)}
                  className={`px-2 h-8 flex items-center text-[13px] cursor-pointer ${i === active ? 'bg-[#101010] text-[#F7F7F2]' : 'hover:bg-[#E8E8E2]'}`}
                >
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {named && <Tag className="absolute right-3 bottom-3">Type to jump anywhere</Tag>}
    </div>
  );
}

function MenuStage({ beat, done, showMe }: StageProps) {
  const [layout, setLayout] = useState<Layout>('list');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [landed, setLanded] = useState('');
  const [hint, setHint] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'which';

  useEffect(() => {
    setHint('');
    setOpen(named);
    setQuery(named ? 'two' : '');
    setActive(0);
  }, [beat, named]);

  useEffect(() => {
    if (open && !named) inputRef.current?.focus();
  }, [open, named]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'find') setLayout('groups');
    else if (beat === 'jump') {
      setOpen(false);
      setLanded(TARGET);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const pickProduct = (label: string) => {
    if (beat !== 'find') return;
    if (layout === 'groups' && label === 'Invoicing') pass('find', 'grouped');
    else if (layout === 'groups') setHint(`That’s ${label}: ${GROUPS.flatMap((g) => g.items).find(([l]) => l === label)?.[1].toLowerCase()}.`);
    else if (label === 'Invoicing') setHint('Found it, after reading twelve bare names. Try the other layout and find it again.');
    else setHint(`That’s ${label}. Twelve bare names, and none says which one makes bills.`);
  };

  const pickAction = (a: string) => {
    setOpen(false);
    setQuery('');
    setActive(0);
    setLanded(a);
    triggerRef.current?.focus();
    if (beat !== 'jump') return;
    if (a === TARGET) pass('jump', 'jumped');
    else setHint(`That opened “${a}”. Open it again and type part of what you want.`);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const results = match(query);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length);
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      pickAction(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-5">
      <Desk keys={<Keyboard lit={beat === 'jump' || settled} down={open && !named} />}>
      {(beat === 'find' || settled) && <Site layout={settled ? 'groups' : layout} onPick={pickProduct} named={named} />}
      {(beat === 'jump' || settled) && (
        <App
          open={open}
          query={query}
          active={active}
          landed={landed}
          onOpen={() => {
            if (named) return;
            setOpen(true);
            setHint('');
          }}
          onQuery={(q) => {
            setQuery(q);
            setActive(0);
          }}
          onKey={onKey}
          onPick={pickAction}
          inputRef={inputRef}
          triggerRef={triggerRef}
          named={named}
        />
      )}
      </Desk>
      {beat === 'find' && (
        <Toggles
          label="The Products menu shows"
          options={[
            { id: 'list', label: 'One long list' },
            { id: 'groups', label: 'Groups with a line each' },
          ]}
          value={layout}
          onPick={(v) => {
            setLayout(v);
            setHint('');
          }}
        />
      )}
      {(beat === 'find' || beat === 'jump') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const megaMenuLesson: Lesson = {
  slug: 'mega-menu-command',
  Stage: MenuStage,
  beats: [
    {
      id: 'find',
      step: 'Browse',
      kind: 'task',
      say: 'Your client needs a bill for last month’s work.',
      detail: 'Find the part of this product that makes bills.',
      replies: {
        grouped: 'Labelled groups with a line under each name let you scan the whole product at once and spot “Send bills” without opening anything.',
        shown: 'Labelled groups with a line under each name let you scan the whole product at once and spot the right one.',
      },
    },
    {
      id: 'jump',
      step: 'Jump',
      kind: 'task',
      say: 'Now you know exactly what you want: turn on two-step login.',
      detail: 'Get there by typing, not by clicking through menus. Ctrl K works too.',
      replies: {
        jumped: 'A few letters and Enter took you straight there, without knowing which menu it lives in.',
        shown: 'A few letters and Enter take you straight there, without knowing which menu it lives in.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'A first-time visitor wants to see everything the product can do. Which helps more?',
      options: [
        { label: 'The menu that lays everything out', reply: 'Yes. Grouped columns show the whole map at a glance, even before you know the names.' },
        { label: 'The search box', reply: 'Search helps when you know the word to type. A newcomer doesn’t yet, so the laid-out menu wins.' },
        { label: 'A long list is fine', reply: 'Twelve bare names tell a newcomer little. Groups with a line each show the whole map.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are mega menus and command palettes.',
    plain:
      'A mega menu is a large dropdown that lays a product’s sections out in labelled groups, with a line about each, so you can see everything at once. A command palette is a search box you open with a shortcut such as Ctrl K, to jump to any page or action by typing a few letters.',
    alsoCalled: ['Mega dropdown', 'Flyout menu', 'Cmd+K menu', 'Quick switcher', 'Omnibar', 'Spotlight search'],
    seenIn: 'The site menus of Stripe and Apple, and the Ctrl K or ⌘K boxes in Linear, Slack, GitHub, Notion and Raycast.',
  },
  prompt:
    'Once navigation outgrows a short dropdown, add both patterns. A mega menu: a full-width panel under the top nav that groups links into 3–4 labelled columns, each link with a one-line description, opened on click (and hover with a ~150ms intent delay), closed with Escape, and fully keyboard-navigable. A command palette: a centred dialog opened with Ctrl/⌘+K and from a visible “Search or jump to…” button that shows the shortcut; a combobox input with aria-activedescendant over a listbox of pages and actions, fuzzy-filtered as you type, Arrow keys to move, Enter to run, Escape to close, recent items when empty, and focus returned to the trigger on close.',
};
