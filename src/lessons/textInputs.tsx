import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyRound, Lock, Search, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

const PLACES = [
  { id: 'home', label: 'Home town', value: 'Porto' },
  { id: 'birth', label: 'Town of birth', value: 'Lisbon' },
  { id: 'delivery', label: 'Delivery town', value: 'Faro' },
] as const;
type PlaceId = (typeof PLACES)[number]['id'];

type When = 'key' | 'blur' | 'send';
const WHENS: Array<{ id: When; label: string }> = [
  { id: 'key', label: 'On every key' },
  { id: 'blur', label: 'When you leave the box' },
  { id: 'send', label: 'Only after Send' },
];
const WHEN_HINT: Record<When, string> = {
  key: 'It told you off after one letter, before you had a chance to finish.',
  send: 'You only find out after pressing Send, then have to work out which box was wrong.',
  blur: 'Now type an address and leave the box.',
};
const emailProblem = (v: string) =>
  !v.includes('@') ? 'Add an @, like ana@studio.pt' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Finish the part after the @, like studio.pt';

const PRODUCTS = ['Oak side table with drawer', 'Brass desk lamp', 'Paper floor lamp', 'Linen lampshade', 'Oak stool', 'Wool throw'];
const matches = (q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return PRODUCTS.filter((p) => words.every((w) => p.toLowerCase().includes(w)));
};

const field =
  'w-full min-h-[44px] px-3 bg-[#F7F7F2] border-2 border-[#101010] text-[15px] text-[#101010] placeholder:text-[#333333] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]';

/** A browser window open on Oficina, a small shop in Porto. The address bar follows the page. */
function Browser({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="w-full border-2 border-[#1C1C1A] shadow-[0_40px_80px_-32px_rgba(0,0,0,0.95)]">
      <div aria-hidden="true" className="flex items-center gap-3 h-10 px-3 bg-[#1C1C1A]">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-2.5 h-2.5 rounded-full bg-[#333333]" />
          ))}
        </span>
        <span className="flex-1 min-w-0 h-6 px-2.5 flex items-center gap-1.5 bg-[#101010] font-mono text-[11px] text-[#A5A59D]">
          <Lock className="w-3 h-3 shrink-0" />
          <span className="truncate">{url}</span>
        </span>
      </div>
      <div className="@container bg-[#F7F7F2] text-[#101010]">{children}</div>
    </div>
  );
}

function ShopBar({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-4 sm:px-5 min-h-[52px] py-2 border-b border-[#101010]/10">
      <span aria-hidden="true" className="font-display text-lg font-bold">
        Oficina
      </span>
      {children ?? (
        <span aria-hidden="true" className="ml-auto hidden @min-[400px]:flex gap-4 text-[12px] text-[#333333]">
          <span>Lamps</span>
          <span>Tables</span>
          <span>Textiles</span>
        </span>
      )}
    </div>
  );
}

/** A product's picture, drawn: a shade for lamps, stripes for textiles, a table top for the rest. */
function Thumb({ name }: { name: string }) {
  const kind = /lamp/i.test(name) ? 'lamp' : /throw/i.test(name) ? 'cloth' : 'wood';
  return (
    <span aria-hidden="true" className="relative shrink-0 w-9 h-9 bg-[#E8E8E2] overflow-hidden">
      {kind === 'lamp' && (
        <>
          <span className="absolute left-1/2 top-2 -translate-x-1/2 w-6 h-3.5 bg-[#101010] [clip-path:polygon(25%_0,75%_0,100%_100%,0_100%)]" />
          <span className="absolute left-1/2 top-[22px] -translate-x-1/2 w-px h-3 bg-[#101010]" />
        </>
      )}
      {kind === 'cloth' && <span className="absolute inset-2 bg-[repeating-linear-gradient(45deg,#101010_0_2px,transparent_2px_5px)]" />}
      {kind === 'wood' && (
        <>
          <span className="absolute left-1.5 right-1.5 top-3 h-1.5 bg-[#101010]" />
          <span className="absolute left-2.5 top-[18px] w-px h-3.5 bg-[#101010]" />
          <span className="absolute right-2.5 top-[18px] w-px h-3.5 bg-[#101010]" />
        </>
      )}
    </span>
  );
}

function PlaceForm({
  labelled,
  values,
  onChange,
  filled = false,
}: {
  labelled: boolean;
  values: Record<PlaceId, string>;
  onChange?: (id: PlaceId, v: string) => void;
  /** Tinted the way browsers tint the boxes they filled in. */
  filled?: boolean;
}) {
  return (
    <div className="space-y-3">
      {PLACES.map((p) => (
        <div key={p.id}>
          {labelled && (
            <label htmlFor={`place-${p.id}`} className="block mb-1 text-[13px] font-semibold text-[#101010]">
              {p.label}
            </label>
          )}
          <input
            id={`place-${p.id}`}
            aria-label={labelled ? undefined : p.label}
            placeholder={labelled ? undefined : p.label}
            value={values[p.id]}
            readOnly={!onChange}
            tabIndex={onChange ? 0 : -1}
            onChange={(e) => onChange?.(p.id, e.target.value)}
            className={`${field} ${filled ? '!bg-[#F5E642]/25' : ''}`}
          />
        </div>
      ))}
    </div>
  );
}

function InputsStage({ beat, done, showMe }: StageProps) {
  const [values, setValues] = useState<Record<PlaceId, string>>({ home: 'Porto', birth: 'Lisbon', delivery: 'Faro' });
  const emptied = useRef(new Set<PlaceId>());
  const [when, setWhen] = useState<When>('key');
  const [email, setEmail] = useState('');
  const [shown, setShown] = useState(false);
  const [query, setQuery] = useState('oak side table with drawer');
  const sawEmpty = useRef(false);
  const usedClear = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [hint, setHint] = useState('');
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  // "/" jumps to the search box, as on most shops and docs sites.
  useEffect(() => {
    if (beat !== 'search' && !named) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || (e.target instanceof HTMLElement && e.target.closest('input, textarea'))) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [beat, named]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'fix') setValues((v) => ({ ...v, delivery: 'Braga' }));
    else if (beat === 'check') {
      setWhen('blur');
      setEmail('ana@studio');
      setShown(true);
    } else if (beat === 'search') setQuery('lamp');
    else return;
    done('shown');
  }, [showMe, beat, done]);

  const editPlace = (id: PlaceId, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }));
    if (!v) emptied.current.add(id);
    if (v.trim().toLowerCase() !== 'braga') return;
    if (id === 'delivery') {
      const n = emptied.current.size;
      setHint('');
      done('fixed', n ? `You emptied ${n} box${n === 1 ? '' : 'es'} just to read what ${n === 1 ? 'it was' : 'they were'} for.` : undefined);
    } else setHint(`That was your ${PLACES.find((p) => p.id === id)!.label.toLowerCase()}. Empty a box to see what it’s for.`);
  };

  const problem = emailProblem(email);
  const showError = Boolean(email) && Boolean(problem) && (when === 'key' || shown);
  const typeEmail = (v: string) => {
    setEmail(v);
    if (when === 'key' && v.length === 1) setHint(WHEN_HINT.key);
  };
  const leaveEmail = () => {
    if (!email || beat !== 'check') return;
    if (when === 'blur') {
      setShown(true);
      setHint('');
      done('checked');
    }
  };

  const typeQuery = (v: string) => {
    setQuery(v);
    if (!v.trim()) sawEmpty.current = true;
    else if (beat === 'search' && sawEmpty.current && v.toLowerCase().includes('lamp')) {
      done('searched', usedClear.current ? undefined : 'You emptied it by hand; the × does it in one tap.');
    }
  };
  const searchBox = (
    <div className="relative flex-1 min-w-0">
      <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#333333]" />
      <input
        ref={searchRef}
        type="search"
        aria-label="Search the shop"
        placeholder="Search the shop"
        value={query}
        onChange={(e) => typeQuery(e.target.value)}
        className={`${field} pl-9 pr-12 [&::-webkit-search-cancel-button]:hidden`}
      />
      {query ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            usedClear.current = true;
            typeQuery('');
            searchRef.current?.focus();
          }}
          className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center hover:bg-[#E8E8E2] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      ) : (
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 border border-[#A5A59D] font-mono text-xs text-[#333333]">/</kbd>
      )}
      {named && <Tag className="absolute right-0 -top-7">Clear button</Tag>}
    </div>
  );

  const results = matches(query);
  const resultList = (
    <ul aria-label="Results" className="m-0 p-0 list-none border-2 border-[#101010] bg-[#F7F7F2] divide-y divide-[#101010]/10 min-h-[128px] shadow-[0_18px_36px_-16px_rgba(16,16,16,0.45)]">
      {results.slice(0, named ? 2 : 4).map((p) => (
        <li key={p} className="flex items-center gap-3 px-3 py-1.5 text-[14px]">
          <Thumb name={p} />
          {p}
        </li>
      ))}
      {!results.length && <li className="px-3 py-3 text-[14px] text-[#333333]">Nothing matches “{query}”.</li>}
    </ul>
  );

  const url =
    beat === 'check' ? 'oficina.pt' : beat === 'search' || named ? `oficina.pt/search?q=${encodeURIComponent(query)}` : 'oficina.pt/checkout';

  if (beat === 'guess' || beat === 'fix') {
    return (
      <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
        <Browser url={url}>
          <ShopBar />
          <div className="px-4 sm:px-5 py-5 grid gap-6 @min-[520px]:grid-cols-[1fr_170px]">
            <div className="min-w-0">
              <p className="m-0 font-display text-xl font-bold">Your details</p>
              <p className="m-0 mt-2 mb-4 inline-flex items-center gap-1.5 px-2 py-1 bg-[#F5E642]/25 border border-[#101010]/20 text-[12px] font-semibold">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Filled in by your browser
              </p>
              <PlaceForm labelled={false} values={values} onChange={beat === 'fix' ? editPlace : undefined} filled />
            </div>
            <div aria-hidden="true" className="hidden @min-[520px]:block self-start border-2 border-[#101010] p-3">
              <p className="m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#333333]">Your basket</p>
              <div className="mt-3 flex items-center gap-2.5">
                <Thumb name="Oak stool" />
                <span className="text-[13px] leading-tight">
                  Oak stool
                  <span className="block font-semibold">€120</span>
                </span>
              </div>
            </div>
          </div>
        </Browser>
        {beat === 'fix' && <Hint>{hint}</Hint>}
      </div>
    );
  }

  if (beat === 'check') {
    return (
      <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
        <Browser url={url}>
          <ShopBar />
          <div className="px-4 sm:px-5 pt-5 pb-6">
            <p aria-hidden="true" className="m-0 font-display text-2xl font-bold leading-tight max-w-[18ch]">
              Paper floor lamps, folded by hand in Porto.
            </p>
            <div className="mt-5 max-w-[360px] border-t-2 border-[#101010] pt-4">
              <label htmlFor="news-email" className="block mb-1 text-[13px] font-semibold">
                Email
              </label>
              <input
                id="news-email"
                type="email"
                inputMode="email"
                autoComplete="off"
                value={email}
                aria-invalid={showError}
                aria-describedby="news-email-msg"
                onChange={(e) => typeEmail(e.target.value)}
                onBlur={leaveEmail}
                className={`${field} ${showError ? 'border-l-8' : ''}`}
              />
              <p id="news-email-msg" className="m-0 mt-2 min-h-[22px] flex items-center gap-1.5 text-[13px] font-semibold">
                {showError ? (
                  <>
                    <span aria-hidden="true" className="inline-flex w-4 h-4 items-center justify-center bg-[#F5E642] border border-[#101010] text-[11px] leading-none">
                      !
                    </span>
                    {problem}
                  </>
                ) : (
                  <span className="font-normal text-[#333333]">We’ll send one letter a month.</span>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShown(true);
                  if (when === 'send') setHint(WHEN_HINT.send);
                }}
                className="mt-3 w-full min-h-[44px] bg-[#101010] text-[#F7F7F2] text-sm font-semibold hover:bg-[#333333]"
              >
                Send
              </button>
            </div>
          </div>
          {/* The builder's drawer, docked under the page: how the box behaves */}
          <div className="px-4 py-3 bg-[#1C1C1A] text-[#F7F7F2] border-t-2 border-[#101010]">
            <p aria-hidden="true" className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">
              Behaviour · Email box
            </p>
            <Toggles
              label="When the box checks your typing"
              options={WHENS}
              value={when}
              onPick={(id) => {
                setWhen(id);
                setShown(false);
                setHint(WHEN_HINT[id]);
              }}
              className="[&>button]:!text-[13px] [&>button]:!px-3"
            />
          </div>
        </Browser>
        <Hint>{hint}</Hint>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
      <Browser url={url}>
        <ShopBar>{searchBox}</ShopBar>
        <div className="px-4 sm:px-5 pt-3 pb-5 space-y-5">
          {resultList}
          {named && (
            <div className="relative max-w-[360px] border-t-2 border-[#101010] pt-4">
              <PlaceForm labelled values={{ home: 'Porto', birth: 'Lisbon', delivery: 'Braga' }} />
              <Tag className="absolute right-0 top-3">Label, always visible</Tag>
            </div>
          )}
        </div>
      </Browser>
    </div>
  );
}

export const textInputsLesson: Lesson = {
  slug: 'text-search-input',
  Stage: InputsStage,
  beats: [
    {
      id: 'guess',
      step: 'Guess',
      kind: 'choice',
      say: 'Which box holds your town of birth?',
      detail: 'Your browser filled these in for you.',
      options: [
        { label: 'The first', reply: 'It’s the second. You had no way to know: once a box is filled, the grey hint that named it is gone.' },
        { label: 'The second', reply: 'Right, but only by luck. Once a box is filled, the grey hint that named it is gone.' },
        { label: 'I can’t tell', reply: 'Exactly. The grey hint inside each box was its only name, and it disappeared the moment the box was filled.' },
      ],
    },
    {
      id: 'fix',
      step: 'Fix',
      kind: 'task',
      say: 'Your delivery town is wrong. Change it to Braga.',
      detail: 'Type Braga into the delivery town box.',
      replies: {
        fixed:
          'To find the right box you had to empty it and read the hint. A name written above each box, which never goes away, saves that guesswork.',
        shown: 'The third box. To find it you’d have to empty boxes and read their hints; a name above each box never goes away.',
      },
    },
    {
      id: 'check',
      step: 'Check',
      kind: 'task',
      say: 'When should a box tell you something’s wrong?',
      detail: 'Type an email address, try each timing, and keep the one that feels fair.',
      replies: {
        checked:
          'It waited until you’d finished, then told you what to fix right under the box. Once a message is showing, it clears the moment the address is right.',
        shown: 'When you leave the box: it waits until you’ve finished, then says exactly what to fix, right under the box.',
      },
    },
    {
      id: 'search',
      step: 'Search',
      kind: 'task',
      say: 'Now look for lamps instead.',
      detail: 'Clear the old search and type lamp.',
      replies: {
        searched:
          'The × empties the box in one tap and leaves your cursor in it, and results update as you type. The / key jumps straight to it from anywhere on the page.',
        shown: 'One tap on the × empties the box and keeps your cursor in it; results update as you type, and / jumps to it from anywhere.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are text and search inputs.',
    plain:
      'The boxes you type into. Good ones keep their name visible above the box, check your typing once you’ve finished and say what to fix right beside it. A search box adds a one-tap clear button and often a keyboard shortcut.',
    alsoCalled: ['Text field', 'Form field', 'Input box', 'Search bar', 'Search field'],
    seenIn: 'Sign-up and checkout forms, settings pages, and the search box at the top of almost every shop and help centre.',
  },
  prompt:
    'Build form fields with a visible <label> above each input (never a placeholder as the only label), at least 44px tall, with a clear focus ring. Validate on blur, not on every keystroke: show the message directly under the field, linked with aria-describedby and aria-invalid, say how to fix it, and re-validate on input once an error is showing so it clears as soon as the value is valid. For search, use type="search" with an aria-label, a clear (×) button that empties the field and returns focus to it, live results as the user types, and a "/" shortcut that focuses the box.',
};
