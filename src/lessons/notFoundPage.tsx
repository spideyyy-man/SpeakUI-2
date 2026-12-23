import { useState, type ReactNode } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Say = 'bare' | 'kind';
type Next = 'home' | 'likely';

/** A bakery front: a striped awning, a window of cakes, a chalkboard sign. */
function Bakery({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 200 h160 l-10 30 h-140Z" fill="#F7F7F2" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${40 + i * 36} 200 h18 l-3 30 h-18Z`} fill="#F5E642" strokeWidth="1.5" />
          ))}
          <path d="M34 240 h132 v130 h-132Z" fill="#C8C8C0" strokeWidth="3" />
          <path d="M34 310 h132" fill="none" strokeWidth="3" />
          <path d="M56 310 v-20 h40 v20 M64 290 v-10 h24 v10" fill="#F7F7F2" strokeWidth="2" />
          <path d="M116 310 q20 -30 40 0Z" fill="#F5E642" strokeWidth="2" />
          <path d="M570 370 l20 -110 h60 l20 110 M590 260 l-8 -14 M650 260 l8 -14" fill="none" strokeWidth="3" />
          <path d="M586 280 h68 v56 h-68Z" fill="#333333" strokeWidth="3" />
          <path d="M596 296 h40 M596 310 h28" fill="none" stroke="#F7F7F2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function NotFoundPageStage({ beat, done, showMe }: StageProps) {
  const [say, setSay] = useState<Say>('bare');
  const [next, setNext] = useState<Next>('home');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { say: () => setSay('kind'), next: () => setNext('likely') });
  const saying = beat === 'say';
  const nexting = beat === 'next';
  const bare = saying && say === 'bare';
  const homeOnly = saying || (nexting && next === 'home');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bakery>
        <div className="relative mx-auto max-w-[310px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">larderlane.example/christmas-2025</p>
          {bare ? (
            <div className="min-h-[220px] bg-[#F7F7F2] px-3 py-3">
              <p className="m-0 text-[18px] font-bold">Not Found</p>
              <p className="m-0 mt-2 text-[10px]">The requested URL /christmas-2025 was not found on this server.</p>
              <hr className="my-3 border-[#A5A59D]" />
              <p className="m-0 font-mono text-[9px] italic text-[#333333]">Apache/2.4.58 Server at larderlane.example Port 443</p>
            </div>
          ) : (
            <div className="min-h-[220px]">
              <p className="m-0 flex items-center justify-between border-b border-[#C8C8C0] px-3 py-1.5 text-[10px]">
                <span className="font-display text-[12px] font-bold">Larder Lane Bakery</span>
                <span>Shop · Christmas · Visit</span>
              </p>
              <div className="px-3 py-3 text-[10px]">
                <svg viewBox="0 0 60 30" className="h-[30px] w-[60px]" aria-hidden="true">
                  <path d="M10 26 h40 M30 26 v-6 M14 20 h32" fill="none" stroke="#101010" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="30" cy="12" r="3" fill="none" stroke="#A5A59D" strokeWidth="1.5" strokeDasharray="2 2" />
                </svg>
                <p className="m-0 mt-1 font-display text-[16px] font-bold">We can’t find that page</p>
                <p className="m-0 mt-1 text-[#333333]">The link may be old, or the page has moved.</p>
                <p className="m-0 mt-2 flex h-7 items-center gap-1.5 border-2 border-[#101010] px-2">
                  <Search aria-hidden="true" className="h-3 w-3" />
                  <span className="text-[#333333]">Search the bakery</span>
                </p>
                {homeOnly ? (
                  <span className="mt-2.5 inline-block bg-[#101010] px-3 py-1.5 font-semibold text-[#F7F7F2]">Go to the home page</span>
                ) : (
                  <div className="mt-2.5">
                    <p className="m-0 font-semibold">Were you looking for:</p>
                    {['Christmas orders 2026', 'Opening hours over Christmas', 'Contact the bakery'].map((l, i) => (
                      <p key={l} className={`m-0 mt-1 flex items-center justify-between border-b border-[#C8C8C0] py-1 ${i === 0 ? 'bg-[#F5E642] px-1 font-semibold' : ''}`}>
                        {l}
                        <ArrowRight aria-hidden="true" className="h-3 w-3" />
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {bare ? 'Has the bakery closed down?' : homeOnly ? 'Back to the home page to hunt for it again' : 'Christmas orders, one tap away'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Missing, but still helpful</Tag>}
        </div>
      </Bakery>
      {saying && (
        <Toggles<Say>
          label="Agnes lands on"
          options={[
            { id: 'bare', label: 'The server’s bare error message' },
            { id: 'kind', label: 'The bakery’s own page, in plain words, with search' },
          ]}
          value={say}
          onPick={(next2) => {
            setSay(next2);
            if (next2 === 'kind') pass('kind');
            else setHint('“Not Found. Apache Server at Port 443.” Agnes assumes the bakery has closed down.');
          }}
        />
      )}
      {nexting && (
        <Toggles<Next>
          label="Under the message, it offers"
          options={[
            { id: 'home', label: 'A link back to the home page' },
            { id: 'likely', label: 'Links to the pages she most likely wanted' },
          ]}
          value={next}
          onPick={(next2) => {
            setNext(next2);
            if (next2 === 'likely') pass('likely');
            else setHint('Back to the home page, where she has to hunt for Christmas orders all over again.');
          }}
        />
      )}
      {(saying || nexting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const notFoundPageLesson: Lesson = {
  slug: 'not-found-page',
  Stage: NotFoundPageStage,
  beats: [
    {
      id: 'say',
      step: 'Say',
      kind: 'task',
      say: 'Agnes clicks “Order your Christmas cake” in last year’s email from her local bakery. The page has since moved.',
      detail: 'Decide what she lands on.',
      replies: {
        kind: 'She sees the bakery’s own header, a friendly “We can’t find that page” and a search box. She knows she’s in the right place and what to try.',
        shown: 'When a page is missing, keep the site’s own look, say so in plain words, and offer a way forward.',
      },
    },
    {
      id: 'next',
      step: 'Next',
      kind: 'task',
      say: 'Most people who arrive here want one of a few things.',
      detail: 'Decide what links to offer.',
      replies: {
        likely: '“Were you looking for Christmas orders 2026?” sits at the top. One tap and she’s ordering.',
        shown: 'Guess from the broken address and your most visited pages, and link straight to them.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When should people see this helpful “can’t find it” page?',
      options: [
        { label: 'For any address on the site that doesn’t exist', reply: 'Yes. Every site gets broken links eventually.' },
        { label: 'Instead of forwarding a page you moved yourself', reply: 'If you moved it, redirect the old address. This page is for the rest.' },
        { label: 'While telling search engines the page is fine', reply: 'Send the real “not found” status too, so dead links drop out of search.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a 404 page.',
    plain: 'The page people see when an address doesn’t exist: in the site’s own look, saying so in plain words, with search and links to the pages they most likely wanted.',
    alsoCalled: ['Page not found', 'Not found page', 'Error page'],
    seenIn: 'GitHub, GOV.UK, Mailchimp, Airbnb and the Lego and Pixar websites.',
  },
  prompt:
    'Build a custom 404 page that keeps the site header and footer, says “We can’t find that page” in plain words, includes a search box, and suggests links based on the requested path (e.g. /christmas-2025 → /christmas) plus the most visited pages. Return HTTP status 404, add 301 redirects for pages you moved, and log 404s to find broken links.',
};
