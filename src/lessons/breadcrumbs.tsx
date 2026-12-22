import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Page = 'chair' | 'search' | 'chairs' | 'furniture' | 'home';
type Crumbs = 'none' | 'path';
type Pager = 'arrows' | 'numbers';
const TITLES: Record<Page, string> = {
  home: 'Oak & Ash',
  furniture: 'Furniture',
  chairs: 'Chairs',
  chair: 'Oak dining chair',
  search: 'Results for “oak”',
};
const PATH: Page[] = ['home', 'furniture', 'chairs', 'chair'];
const LAST = 11;

function Shop({ page, crumbs, onGo, onBack, named }: { page: Page; crumbs: Crumbs; onGo: (p: Page) => void; onBack: () => void; named: boolean }) {
  const trail = page === 'search' ? [] : PATH.slice(0, PATH.indexOf(page) + 1);
  return (
    <div className="relative w-full min-h-[250px] bg-[#F7F7F2] text-[#101010] p-5 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 h-9 -ml-2 px-2 text-[13px] font-semibold hover:bg-[#E8E8E2] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]">
        <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Back
      </button>
      {crumbs === 'path' && trail.length > 1 && (
        <nav aria-label="Breadcrumb" className="relative mt-2">
          <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-1 text-[13px]">
            {trail.map((p, i) => (
              <li key={p} className="inline-flex items-center gap-1">
                {i > 0 && <ChevronRight className="w-3 h-3 text-[#A5A59D]" aria-hidden="true" />}
                {i === trail.length - 1 ? (
                  <span aria-current="page" className="font-semibold">
                    {TITLES[p]}
                  </span>
                ) : (
                  <button type="button" onClick={() => onGo(p)} className="underline underline-offset-2 decoration-[#A5A59D] hover:decoration-[#101010] text-[#333333] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]">
                    {p === 'home' ? 'Home' : TITLES[p]}
                  </button>
                )}
              </li>
            ))}
          </ol>
          {named && <Tag className="absolute right-0 -top-7">Where this page lives</Tag>}
        </nav>
      )}
      <p className="m-0 mt-3 font-display text-2xl font-bold">{TITLES[page]}</p>
      {page === 'chair' && (
        <div className="mt-3 flex gap-4">
          <span aria-hidden="true" className="w-24 h-24 shrink-0 bg-[#E8E8E2] relative">
            <span className="absolute left-6 right-6 top-4 bottom-10 border-[5px] border-[#333333] border-b-0" />
            <span className="absolute left-5 right-5 bottom-6 h-2 bg-[#333333]" />
          </span>
          <p className="m-0 text-[13px] text-[#333333]">Solid oak, oiled by hand in Porto. €180.</p>
        </div>
      )}
      {page === 'search' && <p className="m-0 mt-2 text-[13px] text-[#333333]">14 results across chairs, tables, shelves and floors.</p>}
      {page === 'chairs' && <p className="m-0 mt-2 text-[13px] text-[#333333]">Showing all 128 chairs.</p>}
      {(page === 'home' || page === 'furniture') && (
        <ul className="m-0 mt-2 p-0 list-none flex gap-2">
          {(page === 'home' ? (['furniture'] as Page[]) : (['chairs'] as Page[])).map((p) => (
            <li key={p}>
              <button type="button" onClick={() => onGo(p)} className="min-h-[36px] px-3 border border-[#101010]/25 text-[13px] font-semibold hover:bg-[#E8E8E2] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]">
                {TITLES[p]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Pages({ pager, at, onGo, named }: { pager: Pager; at: number; onGo: (n: number) => void; named: boolean }) {
  const nums = at <= 4 ? [1, 2, 3, 4, 5, 0, LAST] : at >= LAST - 3 ? [1, 0, LAST - 4, LAST - 3, LAST - 2, LAST - 1, LAST] : [1, 0, at - 1, at, at + 1, 0, LAST];
  // A phone-width card only has room for the first, current and last page.
  const few = [1, ...(at > 2 ? [0] : []), ...(at > 1 && at < LAST ? [at] : []), ...(at < LAST - 1 ? [0] : []), LAST];
  const btn = 'min-w-[40px] h-10 px-2 inline-flex items-center justify-center text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#101010] disabled:opacity-40';
  const words = pager === 'arrows';
  const num = (n: number, i: number) =>
    n === 0 ? (
      <span key={`gap${i}`} aria-hidden="true" className="w-6 text-center text-[#A5A59D]">
        …
      </span>
    ) : (
      <button
        key={n}
        type="button"
        aria-label={`Page ${n}`}
        aria-current={n === at ? 'page' : undefined}
        onClick={() => onGo(n)}
        className={`${btn} ${n === at ? 'bg-[#101010] text-[#F7F7F2]' : 'hover:bg-[#E8E8E2]'}`}
      >
        {n}
      </button>
    );
  return (
    <div className="@container relative w-full bg-[#F7F7F2] text-[#101010] p-5 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <p className="m-0 font-display text-xl font-bold">Chairs</p>
      <p className="m-0 text-[13px] text-[#333333]">128 chairs · newest first · page {at} of {LAST}</p>
      <ul className="m-0 mt-3 p-0 list-none grid grid-cols-4 gap-2" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="h-10 bg-[#E8E8E2]" style={{ opacity: 1 - ((at - 1) / LAST) * 0.5 }} />
        ))}
      </ul>
      <nav aria-label="Pages" className="mt-4 flex items-center justify-center gap-1">
        <button type="button" aria-label="Previous page" disabled={at === 1} onClick={() => onGo(at - 1)} className={`${btn} gap-1 border border-[#101010]/25 hover:bg-[#E8E8E2]`}>
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          {words && 'Previous'}
        </button>
        {pager === 'numbers' && (
          <>
            <span className="contents @max-[360px]:hidden">{nums.map(num)}</span>
            <span className="hidden @max-[360px]:contents">{few.map(num)}</span>
          </>
        )}
        <button type="button" aria-label="Next page" disabled={at === LAST} onClick={() => onGo(at + 1)} className={`${btn} gap-1 border border-[#101010]/25 hover:bg-[#E8E8E2]`}>
          {words && 'Next'}
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </nav>
      {named && <Tag className="absolute right-3 -bottom-3">Jump straight to any page</Tag>}
    </div>
  );
}

/** The store's wayfinding board: each level of the site as a sign, the one you're on lit. On search results, none is. */
function Directory({ page }: { page: Page }) {
  const rows: Array<[Page, string, string]> = [
    ['home', '↑', 'Ground floor'],
    ['furniture', '↗', 'Level 2'],
    ['chairs', '→', 'Aisle 4'],
    ['chair', '●', 'Bay 7'],
  ];
  return (
    <div aria-hidden="true" className="hidden lg:block w-[210px] shrink-0 bg-[#101010] ring-1 ring-[#F7F7F2]/10 p-4">
      <p className="m-0 mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">Oak &amp; Ash · Directory</p>
      {rows.map(([p, arrow, where]) => {
        const on = p === page;
        return (
          <p key={p} className={`m-0 flex items-center gap-2.5 h-10 px-2 border-t border-[#333333] text-[13px] font-semibold ${on ? 'bg-[#F5E642] text-[#101010]' : 'text-[#E8E8E2]'}`}>
            <span className={`w-4 text-center ${on ? '' : 'text-[#F5E642]'}`}>{arrow}</span>
            <span className="flex-1 truncate">{p === 'home' ? 'Home' : TITLES[p]}</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] opacity-70">{on ? 'Here' : where}</span>
          </p>
        );
      })}
    </div>
  );
}

/** Numbered shelf bays along the aisle, the one you're at lit. */
const Bays = ({ at }: { at: number }) => (
  <div aria-hidden="true" className="hidden sm:flex w-full gap-1">
    {Array.from({ length: LAST }, (_, i) => (
      <span
        key={i}
        className={`flex-1 h-7 flex items-center justify-center font-mono text-[10px] font-semibold ${i + 1 === at ? 'bg-[#F5E642] text-[#101010]' : 'bg-[#333333] text-[#A5A59D]'}`}
      >
        {i + 1}
      </span>
    ))}
  </div>
);

function CrumbStage({ beat, done, showMe }: StageProps) {
  const [page, setPage] = useState<Page>('chair');
  const [crumbs, setCrumbs] = useState<Crumbs>('none');
  const [pager, setPager] = useState<Pager>('arrows');
  const [at, setAt] = useState(1);
  const [hint, setHint] = useState('');
  const clicks = useRef(0);
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    clicks.current = 0;
    if (beat === 'pages') setAt(1);
  }, [beat]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'climb') {
      setCrumbs('path');
      setPage('chairs');
    } else if (beat === 'pages') {
      setPager('numbers');
      setAt(LAST);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const go = (p: Page) => {
    setPage(p);
    if (beat !== 'climb') return;
    if (p === 'chairs') pass('climb', 'climbed');
    else setHint(`That’s ${p === 'home' ? 'the home page' : TITLES[p]}: higher than you needed.`);
  };

  const turn = (n: number) => {
    clicks.current += 1;
    setAt(n);
    if (beat !== 'pages') return;
    if (n === LAST) pass('pages', 'jumped', `${clicks.current} ${clicks.current === 1 ? 'click' : 'clicks'}.`);
    else if (pager === 'arrows' && clicks.current === 3) setHint(`${LAST - n} more clicks to go. Is there a quicker way?`);
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <div className="w-full border-2 border-[#333333] bg-[#1C1C1A] px-3 sm:px-8 py-8 flex items-start justify-center gap-8">
      {(beat === 'climb' || beat === 'which' || named) && <Directory page={named || beat === 'which' ? 'chair' : page} />}
      <div className="w-full max-w-[420px] flex flex-col items-center gap-6">
      {(beat === 'climb' || beat === 'which' || named) && (
        <Shop
          page={named || beat === 'which' ? 'chair' : page}
          crumbs={named || beat === 'which' ? 'path' : crumbs}
          onGo={go}
          onBack={() => {
            setPage('search');
            if (beat === 'climb') setHint('Back took you to where you came from, the search, not to where this chair lives.');
          }}
          named={named}
        />
      )}
      {(beat === 'pages' || named) && (
        <div className="w-full flex flex-col gap-2">
          <Bays at={named ? 4 : at} />
          <Pages pager={named ? 'numbers' : pager} at={named ? 4 : at} onGo={turn} named={named} />
        </div>
      )}
      </div>
      </div>
      {beat === 'climb' && (
        <Toggles
          label="Above the title, show"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'path', label: 'The way down to this page' },
          ]}
          value={crumbs}
          onPick={(v) => {
            setCrumbs(v);
            setPage('chair');
            setHint(v === 'path' ? '' : 'Only Back, which follows your own footsteps.');
          }}
        />
      )}
      {beat === 'pages' && (
        <Toggles
          label="Under the list, show"
          options={[
            { id: 'arrows', label: 'Previous and Next' },
            { id: 'numbers', label: 'Page numbers too' },
          ]}
          value={pager}
          onPick={(v) => {
            setPager(v);
            setHint('');
          }}
        />
      )}
      {(beat === 'climb' || beat === 'pages') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const breadcrumbsLesson: Lesson = {
  slug: 'breadcrumbs-pagination',
  Stage: CrumbStage,
  beats: [
    {
      id: 'climb',
      step: 'Up',
      kind: 'task',
      say: 'A search brought you straight to this chair. You’d like to see all the chairs.',
      detail: 'Get to the Chairs page.',
      replies: {
        climbed: 'The trail showed where this chair lives (Home, Furniture, Chairs), whichever way you arrived, so you could step straight up a level.',
        shown: 'The trail shows where the page lives (Home, Furniture, Chairs), whichever way you arrived, so you can step straight up.',
      },
    },
    {
      id: 'pages',
      step: 'Pages',
      kind: 'task',
      say: 'The oldest chairs are at the end of the list.',
      detail: 'Go to the last page.',
      replies: {
        jumped: 'Numbered pages tell you how many there are and where you are, and let you jump instead of stepping one at a time.',
        shown: 'Numbered pages show how many there are and where you are, and let you jump straight to the end.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'What does that trail above the title show?',
      options: [
        { label: 'Where this page lives in the site', reply: 'Yes. It shows the levels above the page, however you got there.' },
        { label: 'The pages you visited', reply: 'That’s what Back does. The trail shows the levels above this page, however you got there.' },
        { label: 'The steps of a checkout', reply: 'That’s a step indicator. The trail shows the levels above this page, however you got there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are breadcrumbs and pagination.',
    plain:
      'Breadcrumbs are the trail of links above a page showing the levels it sits under, so you can step back up. Pagination splits a long list into numbered pages, showing where you are and letting you jump between them.',
    alsoCalled: ['Breadcrumb trail', 'Page numbers', 'Pager', 'Wayfinding', 'Hierarchical navigation'],
    seenIn: 'Shop category pages on Amazon and IKEA, documentation sites, Google results and admin tables.',
  },
  prompt:
    'Add breadcrumbs to every page more than two levels deep: a <nav aria-label="Breadcrumb"> wrapping an <ol> of links to each ancestor, separated by decorative chevrons, ending with the current page as plain text with aria-current="page". For long lists, paginate inside <nav aria-label="Pagination"> with Previous/Next plus page-number buttons (first, last, current ±1, ellipses between), mark the current page with aria-current="page", keep each target at least 40px, and reflect the page in the URL (?page=4) so it can be shared and survives a reload.',
};
