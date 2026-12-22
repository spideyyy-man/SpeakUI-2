import { useState, type ReactNode } from 'react';
import { Star } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Scroll = 'gone' | 'bar';
type When = 'always' | 'after';

/** A bike shop: bikes hanging from wall hooks, a track pump, a stack of tyres. */
function BikeShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {([[90, 120], [600, 150]] as const).map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y - 30} v14`} fill="none" strokeWidth="3" />
              <circle cx={x} cy={y} r="34" fill="none" strokeWidth="4" />
              <circle cx={x} cy={y + 110} r="34" fill="none" strokeWidth="4" />
              <path d={`M${x} ${y} L${x + 30} ${y + 55} L${x} ${y + 110} M${x + 30} ${y + 55} h-40`} fill="none" stroke={i ? '#101010' : '#F5E642'} strokeWidth="5" />
            </g>
          ))}
          <path d="M200 370 v-80 M188 290 h24 M190 370 h20" fill="none" strokeWidth="4" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx="520" cy={364 - i * 14} rx="36" ry="9" fill="#333333" strokeWidth="2" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function Bar() {
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t-2 border-[#101010] bg-[#F7F7F2] px-2.5 py-2 shadow-[0_-6px_12px_rgba(16,16,16,0.15)]">
      <span className="min-w-0 flex-1 text-[10px] leading-tight">
        <span className="block font-semibold">Commuter 7 · Medium</span>
        <span className="font-mono">£649</span>
      </span>
      <span className="bg-[#101010] px-2.5 py-1.5 text-[10px] font-semibold text-[#F7F7F2]">Add to basket</span>
    </div>
  );
}

function StickyBuyBarStage({ beat, done, showMe }: StageProps) {
  const [scroll, setScroll] = useState<Scroll>('gone');
  const [when, setWhen] = useState<When>('always');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { scroll: () => setScroll('bar'), when: () => setWhen('after') });
  const scrolling = beat === 'scroll';
  const timing = beat === 'when';
  const top = timing;
  const bar = scrolling ? scroll === 'bar' : timing ? when === 'always' : true;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <BikeShop>
        <div className="relative mx-auto h-[360px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          {top ? (
            <div className="px-3 pt-2.5 text-[11px]">
              <svg viewBox="0 0 120 70" className="block w-full border-2 border-[#101010]" aria-hidden="true">
                <rect width="120" height="70" fill="#C8C8C0" />
                <circle cx="34" cy="46" r="16" fill="none" stroke="#101010" strokeWidth="3" />
                <circle cx="86" cy="46" r="16" fill="none" stroke="#101010" strokeWidth="3" />
                <path d="M34 46 L52 24 L86 46 M52 24 h20 l14 22 M50 20 h8" fill="none" stroke="#101010" strokeWidth="3" />
              </svg>
              <p className="m-0 mt-1.5 text-[13px] font-semibold">Commuter 7</p>
              <p className="m-0 font-mono">£649</p>
              <p className="m-0 mt-1.5 text-[10px] font-semibold">Frame size</p>
              <p className="m-0 mt-0.5 flex gap-1">
                {['S', 'M', 'L', 'XL'].map((s) => (
                  <span key={s} className={`border-2 border-[#101010] px-1.5 text-[10px] ${s === 'M' ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                    {s}
                  </span>
                ))}
              </p>
              <p className="m-0 mt-2 bg-[#101010] py-1.5 text-center text-[11px] font-semibold text-[#F7F7F2]">Add to basket</p>
              <p className="m-0 mt-1.5 text-[10px]">Free delivery, or collect from Leeds in 2 days.</p>
            </div>
          ) : (
            <div className="px-3 pt-2.5 text-[11px] leading-snug">
              <p className="m-0 font-mono text-[10px] text-[#333333]">Reviews · 4 screens down</p>
              {[
                ['Yusuf', 'Light enough to carry up three flights of stairs. Gears are smooth in the rain.'],
                ['Hal', 'Bought it for a 12 km commute. Six months in and not one puncture.'],
                ['Priti', 'Comfortable, but order a size down if you’re between sizes.'],
              ].map(([who, text]) => (
                <p key={who} className="m-0 mt-2">
                  <span className="flex items-center gap-1 font-semibold">
                    {who}
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} aria-hidden="true" className="h-2.5 w-2.5 fill-[#101010]" />
                    ))}
                  </span>
                  {text}
                </p>
              ))}
            </div>
          )}
          {bar && <Bar />}
          {named && <Tag className="absolute right-2 bottom-14">Shows once the big button is gone</Tag>}
        </div>
      </BikeShop>
      {scrolling && (
        <Toggles<Scroll>
          label="Yusuf has scrolled down to the reviews"
          options={[
            { id: 'gone', label: 'The buy button scrolled away with the photo' },
            { id: 'bar', label: 'A slim bar holds it at the bottom' },
          ]}
          value={scroll}
          onPick={(next) => {
            setScroll(next);
            if (next === 'bar') pass('bar');
            else setHint('Convinced by the reviews, Yusuf now has to scroll four screens back up to buy.');
          }}
        />
      )}
      {timing && (
        <Toggles<When>
          label="At the top of the page, the bar"
          options={[
            { id: 'always', label: 'Shows anyway' },
            { id: 'after', label: 'Waits until the main button scrolls away' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'after') pass('after');
            else setHint('Two Add to basket buttons on one screen, and the bar sits on top of the delivery note.');
          }}
        />
      )}
      {(scrolling || timing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const stickyBuyBarLesson: Lesson = {
  slug: 'sticky-buy-bar',
  Stage: StickyBuyBarStage,
  beats: [
    {
      id: 'scroll',
      step: 'Scroll',
      kind: 'task',
      say: 'Yusuf is buying a bike for his commute on his phone. He picks a size, then scrolls down through the reviews to make up his mind.',
      detail: 'Decide where the buy button is when he’s ready.',
      replies: {
        bar: 'A slim bar at the bottom with the bike, the size, the price and Add to basket. He buys from where he is.',
        shown: 'A slim bar that holds the main action at the bottom of the screen lets people act the moment they decide.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'Back at the top, the big Add to basket button is right there.',
      detail: 'Decide whether the bar shows too.',
      replies: {
        after: 'Hidden while the big button is on screen. It slides in only once that button scrolls away.',
        shown: 'Showing the bar only after the main button scrolls out of view avoids two buttons for the same thing.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a bar that keeps the buy button in reach make sense?',
      options: [
        { label: 'Long product pages on phones', reply: 'Yes. Photos, details and reviews push the button far away.' },
        { label: 'A short page that fits on one screen', reply: 'The button is already in view.' },
        { label: 'Every page of the shop', reply: 'A bar that never leaves just takes up space. Keep it to the page with one clear action.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a sticky buy bar.',
    plain: 'A slim bar pinned to the bottom of a product page on phones, with the name, price and buy button, that appears once the main buy button has scrolled out of view.',
    alsoCalled: ['Sticky add to cart', 'Persistent CTA', 'Floating buy button'],
    seenIn: 'Product pages on phones at Nike, IKEA, Decathlon and many Shopify shops.',
  },
  prompt:
    'Add a sticky buy bar to the product page on small screens: watch the main Add to basket button with IntersectionObserver, and once it leaves the viewport slide in a 56px bar fixed to the bottom with the product name, chosen size, price and an Add to basket button that does the same thing. Hide it again when the main button is visible, pad the page bottom so it never covers content, and respect safe-area insets.',
};
