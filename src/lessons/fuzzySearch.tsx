import { useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Spell = 'exact' | 'close';
type Rank = 'az' | 'best';
type Book = readonly [string, string, string, string];

const BEST: readonly Book[] = [
  ['The Hobbit', 'J.R.R. Tolkien', '£9.99', '#F5E642'],
  ['The Hobbit, illustrated', 'J.R.R. Tolkien', '£25', '#333333'],
  ['The Lord of the Rings', 'J.R.R. Tolkien', '£20', '#101010'],
  ['Tolkien: A Biography', 'H. Carpenter', '£12', '#C8C8C0'],
];
const AZ: readonly Book[] = [
  ['A Tolkien Calendar 2027', 'Calendars', '£14', '#C8C8C0'],
  ['Hobbit Colouring Book', 'Activity', '£8', '#E8E8E2'],
  ['Letters of J.R.R. Tolkien', 'J.R.R. Tolkien', '£18', '#333333'],
  ['The Atlas of Middle-earth', 'K. Fonstad', '£22', '#A5A59D'],
];

/** A bookshop: tall shelves of spines, a rolling ladder, a sleeping cat on a pile of books. */
function Bookshop({ children }: { children: ReactNode }) {
  const spines = ['#F5E642', '#333333', '#C8C8C0', '#101010', '#F7F7F2', '#A5A59D'];
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[0, 1].map((side) => (
            <g key={side}>
              <path d={`M${side ? 540 : 10} 370 V180 h150 V370`} fill="#C8C8C0" strokeWidth="3" />
              {[230, 290, 350].map((y) => (
                <g key={y}>
                  <path d={`M${side ? 540 : 10} ${y} h150`} fill="none" strokeWidth="3" />
                  {Array.from({ length: 9 }, (_, i) => (
                    <rect key={i} x={(side ? 548 : 18) + i * 15} y={y - 40 + ((i * 7) % 3) * 4} width="12" height={40 - ((i * 7) % 3) * 4} fill={spines[(i + y + side) % 6]} strokeWidth="1.5" />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <path d="M500 370 L540 190 M520 370 L560 190" fill="none" strokeWidth="3" />
          <path d="M508 334 h20 M516 298 h20 M524 262 h20 M532 226 h20" fill="none" strokeWidth="2" />
          <path d="M180 370 v-16 h60 v16Z M184 354 v-12 h52 v12Z" fill="#F5E642" strokeWidth="2" />
          <path d="M196 342 q14 -18 30 0Z" fill="#333333" strokeWidth="2" />
          <path d="M222 330 l4 -6 l3 7" fill="#333333" strokeWidth="1.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function FuzzySearchStage({ beat, done, showMe }: StageProps) {
  const [spell, setSpell] = useState<Spell>('exact');
  const [rank, setRank] = useState<Rank>('az');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { spell: () => setSpell('close'), rank: () => setRank('best') });
  const spelling = beat === 'spell';
  const ranking = beat === 'rank';
  const none = spelling && spell === 'exact';
  const az = ranking && rank === 'az';
  const books = az ? AZ : BEST;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bookshop>
        <div className="relative mx-auto h-[360px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 px-3 pt-3 font-display text-[15px] font-bold">Page &amp; Spine</p>
          <p className="mx-3 mt-1.5 mb-0 flex items-center gap-1.5 border-2 border-[#101010] px-2 py-1 text-[11px]">
            <Search aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="font-mono">tolkein hobit</span>
          </p>
          {none ? (
            <div className="px-3 pt-4 text-[11px] leading-snug">
              <p className="m-0 font-semibold">No results for “tolkein hobit”</p>
              <p className="m-0 mt-1 text-[#333333]">Check your spelling, or browse Fantasy.</p>
            </div>
          ) : (
            <>
              <p className="m-0 px-3 pt-1.5 font-mono text-[9px] leading-snug text-[#333333]">
                Showing results for <b className="text-[#101010]">tolkien hobbit</b>
                <br />
                Search instead for <span className="underline">tolkein hobit</span>
              </p>
              <ul className="m-0 mt-1 list-none p-0">
                {books.map(([title, by, price, cover], i) => (
                  <li key={title} className={`flex items-center gap-2 border-b border-[#C8C8C0] px-3 py-1.5 text-[10px] ${!az && i === 0 ? 'bg-[#E8E8E2]' : ''}`}>
                    <span className="h-8 w-6 shrink-0 border border-[#101010]" style={{ background: cover }} />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-[9px] text-[#333333]">{by}</span>
                    </span>
                    <span className="font-mono">{price}</span>
                  </li>
                ))}
              </ul>
              {az && <p className="m-0 px-3 pt-1.5 font-mono text-[10px]">↓ The Hobbit is 7th, further down</p>}
            </>
          )}
          {named && <Tag className="absolute right-2 top-[86px]">Close enough counts, best first</Tag>}
        </div>
      </Bookshop>
      {spelling && (
        <Toggles<Spell>
          label="Esme types “tolkein hobit”"
          options={[
            { id: 'exact', label: 'Only exact spellings match' },
            { id: 'close', label: 'Close spellings count too' },
          ]}
          value={spell}
          onPick={(next) => {
            setSpell(next);
            if (next === 'close') pass('close');
            else setHint('No results. Six copies are on the shelf, but she spelled Tolkien the way most people do.');
          }}
        />
      )}
      {ranking && (
        <Toggles<Rank>
          label="The results are ordered"
          options={[
            { id: 'az', label: 'A to Z' },
            { id: 'best', label: 'Closest and most popular first' },
          ]}
          value={rank}
          onPick={(next) => {
            setRank(next);
            if (next === 'best') pass('best');
            else setHint('A calendar, a colouring book, a book of letters… The book she came for is seventh.');
          }}
        />
      )}
      {(spelling || ranking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const fuzzySearchLesson: Lesson = {
  slug: 'fuzzy-search',
  Stage: FuzzySearchStage,
  beats: [
    {
      id: 'spell',
      step: 'Spell',
      kind: 'task',
      say: 'Esme wants a copy of The Hobbit for her nephew. On the bookshop’s site she types “tolkein hobit”.',
      detail: 'Decide what counts as a match.',
      replies: {
        close: 'Spellings a letter or two away still count. The page shows results for “tolkien hobbit”, with a link to search exactly what she typed.',
        shown: 'Counting near-misses as matches, and saying what was searched instead, means a typo never ends in “No results”.',
      },
    },
    {
      id: 'rank',
      step: 'Rank',
      kind: 'task',
      say: 'Forty books match.',
      detail: 'Decide which come first.',
      replies: {
        best: 'The closest match and the shop’s bestseller first: The Hobbit, then the illustrated edition. Esme taps the top result.',
        shown: 'Ordering by how close each result is, then by popularity, puts what people meant at the top.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does search that forgives spelling matter most?',
      options: [
        { label: 'Names people often misspell: books, places, brands', reply: 'Yes. People type how a word sounds, not how it’s spelled.' },
        { label: 'Looking up an order or reference number', reply: 'Close isn’t good enough there: order 48213 is not 48231.' },
        { label: 'A list of five options', reply: 'Just show all five. There’s nothing to search.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called fuzzy search.',
    plain: 'Search that also matches spellings a letter or two away from what was typed, says what it searched for instead, and ranks the closest and most popular results first.',
    alsoCalled: ['Fuzzy matching', 'Typo-tolerant search', 'Approximate search'],
    seenIn: 'Google’s “Showing results for”, Amazon, Algolia-powered shop search, and app launchers like Spotlight.',
  },
  prompt:
    'Make the shop search fuzzy: ignore case, accents and word order, allow one typo per four letters (edit distance), and rank by closeness, then by sales. When the query was corrected, show “Showing results for tolkien hobbit” with a link to search the exact words, and never return “No results” while a close match exists.',
};
