import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Open = 'tab' | 'over';
type Close = 'x' | 'any';

const THUMBS = [
  [5, 'View'],
  [2, 'Sitting room'],
  [0, 'Bedroom'],
  [1, 'Kitchen'],
  [3, 'Bathroom'],
  [4, 'Garden'],
] as const;

function Room({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 60 44" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden="true">
      <rect width="60" height="44" fill={i % 2 ? '#E8E8E2' : '#C8C8C0'} />
      <g stroke="#101010" strokeWidth="1.2" fill="#F7F7F2" strokeLinejoin="round">
        {i === 0 && (
          <>
            <rect x="34" y="8" width="20" height="13" fill="#A5A59D" />
            <path d="M34 15 h20" fill="none" />
            <path d="M4 36 v-10 h30 v10Z M4 26 v-7 h9 v7" />
          </>
        )}
        {i === 1 && (
          <>
            <path d="M2 30 h56 v14 h-56Z" />
            <circle cx="18" cy="26" r="4" fill="#333333" />
            <circle cx="32" cy="26" r="4" fill="#F5E642" />
          </>
        )}
        {i === 2 && (
          <>
            <path d="M6 36 v-12 q0 -3 3 -3 h26 q3 0 3 3 v12Z" fill="#F5E642" />
            <path d="M44 36 v-18 h10 v18Z" fill="#333333" />
          </>
        )}
        {i === 3 && (
          <>
            <path d="M6 26 h42 v6 q0 6 -6 6 h-30 q-6 0 -6 -6Z" />
            <path d="M44 26 v-12 h6" fill="none" />
          </>
        )}
        {i === 4 && (
          <>
            <circle cx="46" cy="12" r="6" fill="#F5E642" />
            <path d="M0 34 h60 M6 34 v-10 M16 34 v-10 M26 34 v-10 M36 34 v-10" fill="none" />
          </>
        )}
        {i === 5 && (
          <>
            <path d="M0 28 h60 v16 h-60Z" fill="#A5A59D" />
            <path d="M42 28 l2 -16 h6 l2 16Z" />
            <path d="M43 12 h8 v-4 h-8Z" fill="#F5E642" />
          </>
        )}
      </g>
    </svg>
  );
}

/** A Cornish cove: a white cottage, the sea, a lighthouse, gulls. */
function Cove({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 360 q20 -8 40 0 t40 0 M520 380 q20 -8 40 0 t40 0 M560 350 q20 -8 40 0" fill="none" strokeWidth="2" />
          <path d="M30 330 V256 h120 V330Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M22 258 L90 212 L158 258Z" fill="#333333" strokeWidth="3" />
          <path d="M80 330 v-40 h22 v40Z" fill="#F5E642" strokeWidth="2" />
          <path d="M44 272 h22 v18 h-22Z M114 272 h22 v18 h-22Z" fill="#C8C8C0" strokeWidth="2" />
          <path d="M610 330 L618 214 H652 L660 330Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M614 270 H656 V286 H613Z" fill="#101010" strokeWidth="1" />
          <path d="M620 214 v-18 h30 v18Z" fill="#F5E642" strokeWidth="2" />
          <path d="M616 196 l19 -14 l19 14Z" fill="#101010" strokeWidth="2" />
          <path d="M520 236 q8 -8 16 0 q8 -8 16 0 M480 260 q6 -6 12 0 q6 -6 12 0" fill="none" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function LightboxStage({ beat, done, showMe }: StageProps) {
  const [open, setOpen] = useState<Open>('tab');
  const [close, setClose] = useState<Close>('x');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { open: () => setOpen('over'), close: () => setClose('any') });
  const opening = beat === 'open';
  const closing = beat === 'close';
  const tab = opening && open === 'tab';
  const any = !closing || close === 'any';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Cove>
        <div className="relative mx-auto h-[360px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <div className="px-3 pt-3 text-[11px]">
            <p className="m-0 text-[13px] font-semibold">Gull Cottage · Porthcurno</p>
            <p className="m-0 font-mono text-[10px]">£140 a night · sleeps 4</p>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {THUMBS.map(([i, label]) => (
                <span key={label} className={`block aspect-[60/44] border ${label === 'Bedroom' ? 'border-2 border-[#101010]' : 'border-[#A5A59D]'}`}>
                  <Room i={i} />
                </span>
              ))}
            </div>
            <p className="m-0 mt-1 font-mono text-[10px] text-[#333333]">12 photos</p>
            <p className="m-0 mt-2 leading-snug">A whitewashed cottage two minutes from the beach, with a sea view from the main bedroom.</p>
          </div>
          {tab ? (
            <div className="absolute inset-0 flex flex-col bg-[#F7F7F2]">
              <p className="m-0 flex gap-1 border-b-2 border-[#101010] px-2 pt-3 text-[9px]">
                <span className="border border-b-0 border-[#C8C8C0] px-1.5 py-0.5 text-[#333333]">Gull Cottage</span>
                <span className="border-2 border-b-0 border-[#101010] px-1.5 py-0.5 font-semibold">IMG_0412.jpg</span>
              </p>
              <div className="flex flex-1 items-center bg-[#E8E8E2] p-2">
                <span className="block aspect-[60/44] w-full border border-[#101010]">
                  <Room i={0} />
                </span>
              </div>
              <p className="m-0 px-3 py-2.5 font-mono text-[10px]">No arrows. Back to the listing for the next one.</p>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col bg-[rgba(16,16,16,0.92)] text-[#F7F7F2]">
              <p className="m-0 flex items-center justify-between px-3 pt-3 font-mono text-[10px]">
                <span>3 / 12</span>
                <X aria-hidden="true" className={any ? 'h-5 w-5' : 'h-2.5 w-2.5'} />
              </p>
              <div className="relative my-auto px-7">
                <span className="block aspect-[60/44] border-2 border-[#F7F7F2]">
                  <Room i={0} />
                </span>
                <ChevronLeft aria-hidden="true" className="absolute left-1 top-1/2 h-5 w-5 -translate-y-1/2" />
                <ChevronRight aria-hidden="true" className="absolute right-1 top-1/2 h-5 w-5 -translate-y-1/2" />
                <p className="m-0 mt-1.5 text-center text-[10px]">Bedroom · sea view</p>
              </div>
              <p className="m-0 flex flex-wrap justify-center gap-1 px-2 pb-3 font-mono text-[9px]">
                {any ? (
                  ['×', 'Esc', 'Tap outside', 'Swipe down'].map((w) => (
                    <span key={w} className="border border-[#F7F7F2] px-1">
                      {w}
                    </span>
                  ))
                ) : (
                  <span>Close: the small × only</span>
                )}
              </p>
            </div>
          )}
          {named && <Tag className="absolute right-2 top-10">Over the page, with arrows</Tag>}
        </div>
      </Cove>
      {opening && (
        <Toggles<Open>
          label="Ruth taps the bedroom photo"
          options={[
            { id: 'tab', label: 'It opens alone in a new tab' },
            { id: 'over', label: 'It opens large over the page, with arrows' },
          ]}
          value={open}
          onPick={(next) => {
            setOpen(next);
            if (next === 'over') pass('over');
            else setHint('One big photo in a new tab. For the next one she goes back, finds the thumbnail and taps again. Twelve times.');
          }}
        />
      )}
      {closing && (
        <Toggles<Close>
          label="To get back to the listing"
          options={[
            { id: 'x', label: 'Only the small ×' },
            { id: 'any', label: '×, Esc, tapping outside or swiping down' },
          ]}
          value={close}
          onPick={(next) => {
            setClose(next);
            if (next === 'any') pass('any');
            else setHint('Ruth taps the dark area. Nothing. She swipes down. Nothing. Then she spots a tiny × in the far corner.');
          }}
        />
      )}
      {(opening || closing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const lightboxLesson: Lesson = {
  slug: 'lightbox',
  Stage: LightboxStage,
  beats: [
    {
      id: 'open',
      step: 'Open',
      kind: 'task',
      say: 'Ruth is choosing a cottage by the sea for her mum’s 70th. The listing has 12 small photos, and she wants a proper look at the bedroom.',
      detail: 'Decide what happens when she taps a photo.',
      replies: {
        over: 'The photo opens large over the darkened page, with arrows to the other 11 and “3 / 12” at the top. The listing waits underneath.',
        shown: 'Opening the photo large over the page, with arrows to the rest, lets people look closely without losing their place.',
      },
    },
    {
      id: 'close',
      step: 'Close',
      kind: 'task',
      say: 'Ruth has seen enough and wants the listing back.',
      detail: 'Decide how she can close the photo.',
      replies: {
        any: 'The ×, Esc, a tap on the dark area, or a swipe down. Whatever she tries first works.',
        shown: 'Accepting every common way to close, not only one small ×, means nobody gets stuck.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When should a photo open large over the page?',
      options: [
        { label: 'Photos people want to study: homes, products, portfolios', reply: 'Yes. A closer look on the same page, with the next photo one tap away.' },
        { label: 'Small icons and logos', reply: 'There’s nothing more to see at a bigger size.' },
        { label: 'A photo that links to an article', reply: 'People expect the article. Open that instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a lightbox.',
    plain: 'A view that opens a photo large over a dimmed page, with arrows to the others, a count, and several ways to close, so people look closely without leaving the page.',
    alsoCalled: ['Image viewer', 'Media viewer', 'Photo modal'],
    seenIn: 'Airbnb and Booking.com listings, Rightmove, and the product photos of most online shops.',
  },
  prompt:
    'Open listing photos in a lightbox: a full-screen dialog over a 90% dark backdrop with the photo as large as fits, previous and next arrows (plus arrow keys and swipe), a “3 / 12” count and a caption. Close with ×, Esc, a click on the backdrop or a swipe down; trap focus while open, return focus to the thumbnail, and preload the next photo.',
};
