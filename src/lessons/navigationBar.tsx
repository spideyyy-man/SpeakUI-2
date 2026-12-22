import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Page = 'Books' | 'Events' | 'Journal' | 'Visit';
const PAGES: Page[] = ['Books', 'Events', 'Journal', 'Visit'];
type Mark = 'none' | 'here' | 'all';
const MARKS: Array<{ id: Mark; label: string }> = [
  { id: 'none', label: 'No mark' },
  { id: 'here', label: 'Highlight this page' },
  { id: 'all', label: 'Highlight every link' },
];
const MARK_HINT: Partial<Record<Mark, string>> = {
  none: 'No mark: you have to read the page to know where you are.',
  all: 'When every link is highlighted, nothing is.',
};

const ARTICLE = [
  'The best winter books are the ones you can open anywhere: on a train, in a queue, by a window while the light goes at four. This year we asked everyone who works in the shop for one book they press into people’s hands.',
  'Ines chose a slim novel about a lighthouse keeper who starts answering the letters washed up on his rocks. It reads in an evening and stays for a month.',
  'Tomas went for a field guide to clouds, which sounds dry until you notice yourself looking up on the way home and naming what you see.',
  'Our youngest bookseller picked a graphic memoir told entirely through kitchen tables: who sat where, what was cooked, and what nobody said.',
  'For the long nights, there is a fat Russian family saga with a map of the house on the endpapers. Keep a finger on the map. You will need it.',
  'And for anyone who says they don’t have time to read: a book of one-page stories, each written to last exactly as long as a cup of tea.',
  'All six are on the front table this month, wrapped in brown paper with a line from the first page written on the front.',
];

function PageBody({ page }: { page: Page }) {
  if (page === 'Journal') {
    return (
      <article className="px-5 pt-5 pb-8 space-y-3 text-[14px] leading-relaxed text-[#333333]">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em]">Journal</p>
        <p className="m-0 font-display text-2xl font-bold leading-tight text-[#101010]">A winter reading list</p>
        {ARTICLE.map((p) => (
          <p key={p.slice(0, 12)} className="m-0">
            {p}
          </p>
        ))}
        <p className="m-0 pt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#101010]">End of article</p>
      </article>
    );
  }
  if (page === 'Events') {
    return (
      <div className="px-5 pt-5 pb-8">
        <p className="m-0 font-display text-2xl font-bold text-[#101010]">This month</p>
        <ul className="m-0 mt-4 p-0 list-none divide-y divide-[#101010]/15">
          {[
            ['Thu 4', 'Poetry night with open mic'],
            ['Sat 13', 'Children’s story hour'],
            ['Wed 17', 'Author talk: writing about weather'],
            ['Sun 28', 'Wrapping party: free gift wrap'],
          ].map(([d, t]) => (
            <li key={d} className="flex gap-4 py-3 text-[14px]">
              <span className="w-14 shrink-0 font-mono text-[12px] text-[#333333]">{d}</span>
              <span className="font-medium text-[#101010]">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (page === 'Books') {
    return (
      <div className="px-5 pt-5 pb-8">
        <p className="m-0 font-display text-2xl font-bold text-[#101010]">New in</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {['#333333', '#A5A59D', '#101010', '#E8E8E2', '#333333', '#A5A59D'].map((c, i) => (
            <span key={i} aria-hidden="true" className="aspect-[2/3] border border-[#101010]/20" style={{ background: c }} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="px-5 pt-5 pb-8 text-[14px] text-[#333333] space-y-2">
      <p className="m-0 font-display text-2xl font-bold text-[#101010]">Visit us</p>
      <p className="m-0">14 Rope Walk, open every day 9:00 to 19:00.</p>
      <p className="m-0">Step-free entrance on the canal side.</p>
    </div>
  );
}

/** The shop itself, drawn behind the phone: awning, sign, and a window of books under a lantern. */
function Storefront() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-0 sm:right-auto sm:w-[64%] flex flex-col">
      <div className="h-10 sm:h-12 bg-[repeating-linear-gradient(90deg,#F5E642_0_22px,#101010_22px_44px)] border-2 border-[#101010]" />
      <div className="h-3 bg-[radial-gradient(circle_at_11px_0,#F5E642_10px,transparent_11px)] bg-[length:22px_12px] bg-repeat-x" />
      <div className="flex-1 mt-2 border-2 border-[#333333] bg-[#1C1C1A] p-4 sm:p-6 flex flex-col">
        <p className="m-0 self-start px-3 py-1.5 bg-[#101010] border border-[#333333] font-display text-base sm:text-lg font-bold text-[#F5E642]">Paper Lantern</p>
        <div className="relative mt-4 flex-1 grid grid-cols-[1fr_88px] gap-4">
          <div className="relative border-2 border-[#333333] bg-[#141413] overflow-hidden">
            <span className="absolute left-1/2 top-0 w-px h-6 bg-[#A5A59D]" />
            <span className="absolute left-1/2 top-6 -translate-x-1/2 w-7 h-9 rounded-[40%] bg-[#F5E642] shadow-[0_0_40px_12px_rgba(245,230,66,0.35)]" />
            {[52, 74].map((top) => (
              <div key={top} className="absolute inset-x-3 flex items-end gap-1 border-b-2 border-[#333333]" style={{ top: `${top}%`, height: 34 }}>
                {[18, 26, 22, 30, 16, 24, 28, 20, 26, 18, 22].map((h, i) => (
                  <span key={i} className="w-2.5" style={{ height: h, background: ['#E8E8E2', '#A5A59D', '#333333', '#F5E642'][(i + top) % 4] }} />
                ))}
              </div>
            ))}
          </div>
          <div className="border-2 border-[#333333] bg-[#141413] relative">
            <span className="absolute right-2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#A5A59D]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function NavStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [page, setPage] = useState<Page>('Journal');
  const [sticky, setSticky] = useState(false);
  const [mark, setMark] = useState<Mark | null>(null);
  const [hint, setHint] = useState('');
  const [toEnd, setToEnd] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef(0);
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const shownMark: Mark = named ? 'here' : mark ?? 'none';

  // Puts the reader at the end of the article once it has rendered.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!toEnd || !el) return;
    el.scrollTop = el.scrollHeight;
    fromRef.current = el.scrollTop;
  }, [toEnd]);

  useEffect(() => {
    setHint('');
    if (beat === 'climb' || beat === 'pin') {
      setPage('Journal');
      setToEnd((k) => k + 1);
    } else {
      setPage('Events');
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }
    if (named) setSticky(true);
  }, [beat, named]);

  useEffect(() => {
    if (showMe === 0) return;
    const el = scrollRef.current;
    if (beat === 'climb') {
      el?.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      const t = window.setTimeout(() => {
        setPage('Events');
        done('shown');
      }, 600);
      return () => clearTimeout(t);
    }
    if (beat === 'pin') {
      setSticky(true);
      setPage('Visit');
      if (el) el.scrollTop = 0;
      done('shown');
    } else if (beat === 'here') {
      setMark('here');
      done('shown');
    }
  }, [showMe, beat, done, reducedMotion]);

  const go = (p: Page) => {
    const el = scrollRef.current;
    const climbed = el ? fromRef.current - el.scrollTop : 0;
    setPage(p);
    if (el) el.scrollTop = 0;
    if (beat === 'climb' && p === 'Events') {
      const screens = el ? Math.round((climbed / el.clientHeight) * 10) / 10 : 0;
      done('went', screens >= 0.5 ? `You scrolled back up about ${screens} screens to get there.` : undefined);
    } else if (beat === 'pin') {
      if (sticky) {
        setHint('');
        done('pinned');
      } else {
        setHint('You had to climb back up again. Change how the strip behaves, then try from the end.');
        setPage('Journal');
        setToEnd((k) => k + 1);
      }
    }
  };

  return (
    <div className="w-full max-w-[780px] flex flex-col items-center gap-5">
      <div className="relative w-full flex justify-center sm:justify-end sm:pr-[4%] pt-10 sm:pt-6 sm:pb-6">
        <Storefront />
        <div className="relative w-full max-w-[350px] p-2 rounded-[40px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]">
          <div className="@container rounded-[32px] overflow-hidden bg-[#F7F7F2]">
            <div aria-hidden="true" className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-[#101010]">
              <span>9:41</span>
              <span className="w-16 h-4 rounded-full bg-[#101010]" />
              <span className="w-5 h-2.5 rounded-[3px] border border-current" />
            </div>
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="Paper Lantern website"
        className="relative w-full h-[340px] sm:h-[380px] overflow-y-auto overscroll-contain bg-[#F7F7F2] text-[#101010] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]/60 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
      >
        <header className={`${sticky ? 'sticky top-0' : ''} z-10 bg-[#F7F7F2] border-b border-[#101010]/15`}>
          <div className="flex items-center justify-between gap-2 px-3 sm:px-4 h-14">
            <span className="relative shrink-0">
              <span className="@min-[440px]:hidden inline-flex w-8 h-8 items-center justify-center bg-[#101010] text-[#F7F7F2] font-display text-xs font-bold">PL</span>
              <span className="hidden @min-[440px]:inline font-display text-[15px] font-bold tracking-[-0.02em] whitespace-nowrap">Paper Lantern</span>
              {named && <Tag className="absolute left-0 top-full mt-2">Brand</Tag>}
            </span>
            <nav aria-label="Paper Lantern">
              <ul className="m-0 p-0 list-none flex">
                {PAGES.map((p) => {
                  const lit = shownMark === 'all' || (shownMark === 'here' && p === page);
                  return (
                    <li key={p} className="relative">
                      <button
                        type="button"
                        aria-current={p === page ? 'page' : undefined}
                        onClick={() => go(p)}
                        className={`px-2 @min-[440px]:px-2.5 min-h-[44px] text-[13px] @min-[440px]:text-sm transition-colors ${
                          lit ? 'bg-[#F5E642] font-semibold' : 'hover:bg-[#E8E8E2]'
                        }`}
                      >
                        {p}
                      </button>
                      {named && p === page && <Tag className="absolute left-1/2 -translate-x-1/2 top-full mt-2">You are here</Tag>}
                    </li>
                  );
                })}
              </ul>
            </nav>
            <span className="relative shrink-0">
              <button type="button" aria-label="Basket, 2 items" className="inline-flex items-center gap-1 px-2 min-h-[44px] hover:bg-[#E8E8E2]">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span className="text-sm font-semibold tabular-nums">2</span>
              </button>
              {named && <Tag className="absolute right-0 top-full mt-2">Basket</Tag>}
            </span>
          </div>
        </header>
        <PageBody page={page} />
      </div>
            <div aria-hidden="true" className="flex justify-center py-2 bg-[#F7F7F2]">
              <span className="w-24 h-1 rounded-full bg-[#101010]" />
            </div>
          </div>
        </div>
      </div>

      {beat === 'pin' && (
        <Toggles
          label="When you scroll"
          options={[
            { id: 'away', label: 'Scrolls away' },
            { id: 'stays', label: 'Stays at the top' },
          ]}
          value={sticky ? 'stays' : 'away'}
          onPick={(id) => {
            setSticky(id === 'stays');
            setHint(id === 'stays' ? 'Now open Visit from right here.' : 'That’s how it was. Try the other one.');
          }}
        />
      )}
      {beat === 'here' && (
        <Toggles
          label="Mark the current page"
          options={MARKS}
          value={mark}
          onPick={(id) => {
            setMark(id);
            if (id === 'here') {
              setHint('');
              done('marked');
            } else setHint(MARK_HINT[id] ?? '');
          }}
        />
      )}
      {(beat === 'pin' || beat === 'here') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const navigationBarLesson: Lesson = {
  slug: 'navigation-bar',
  Stage: NavStage,
  beats: [
    {
      id: 'climb',
      step: 'Climb',
      kind: 'task',
      say: 'You’ve just finished this article. Now go to Events.',
      detail: 'Find your way to the Events page from here.',
      replies: {
        went: 'The links you needed scrolled away with the article, so you had to climb back to the top to find them.',
        shown: 'The links scrolled away with the article, so the only way to Events was back up at the top.',
      },
    },
    {
      id: 'pin',
      step: 'Pin',
      kind: 'task',
      say: 'Keep the way out within reach.',
      detail: 'Change how the strip at the top behaves when you scroll, then open Visit from the end of the article.',
      replies: {
        pinned: 'Now it stays put while the article moves under it, so every page is one tap away from wherever you are.',
        shown: 'Pinned, it stays put while the article moves under it, so every page is one tap away from wherever you are.',
      },
    },
    {
      id: 'here',
      step: 'Mark',
      kind: 'task',
      say: 'Which page is this?',
      detail: 'You’re on Events, but nothing at the top says so. Choose how to mark it.',
      replies: {
        marked: 'Now the strip answers “where am I?” before you read a word of the page.',
        shown: 'One highlighted link answers “where am I?” before you read a word of the page.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a navigation bar.',
    plain:
      'The strip across the top of a site that holds its name, its main pages and your account. It stays within reach as you scroll and marks the page you’re on.',
    alsoCalled: ['Navbar', 'Top bar', 'Site header', 'Menu bar'],
    seenIn: 'The top of almost every website: shops, news sites, documentation and dashboards.',
  },
  prompt:
    'Add a navigation bar: the brand on the left linking home, 3 to 6 primary page links, and account or basket actions on the right. Make it sticky (position: sticky; top: 0) with a solid or slightly translucent background and a 1px bottom border so content passes cleanly under it. Mark the current page with aria-current="page" and a clear visual state such as a filled pill, never colour alone. Wrap the links in <nav aria-label="Main">, keep every target at least 44px tall, and on phones collapse the links into a menu button or a bottom bar.',
};
