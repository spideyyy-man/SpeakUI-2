import { useEffect, useState, type ReactNode } from 'react';
import { Loader } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type While = 'blank' | 'spinner' | 'blur';

/** Four holiday photos, drawn small: a lighthouse, a harbour, hills, a beach hut. */
function Photo({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 80 60" className="block h-full w-full" aria-hidden="true">
      {i === 0 && (
        <>
          <rect width="80" height="60" fill="#C8C8C0" />
          <path d="M0 44 H80 V60 H0Z" fill="#333333" />
          <path d="M36 44 l3 -30 h4 l3 30Z" fill="#F7F7F2" stroke="#101010" />
          <path d="M37 26 h8 M36 34 h10" stroke="#101010" strokeWidth="3" />
          <circle cx="62" cy="14" r="6" fill="#F5E642" />
        </>
      )}
      {i === 1 && (
        <>
          <rect width="80" height="60" fill="#E8E8E2" />
          <path d="M0 36 H80 V60 H0Z" fill="#A5A59D" />
          <path d="M14 34 h24 l-4 6 h-16Z M26 34 V16 l10 16Z" fill="#101010" />
          <path d="M50 30 h18 l-3 5 h-12Z" fill="#F5E642" stroke="#101010" />
        </>
      )}
      {i === 2 && (
        <>
          <rect width="80" height="60" fill="#F7F7F2" />
          <path d="M0 40 Q20 18 40 34 Q60 14 80 30 V60 H0Z" fill="#A5A59D" />
          <path d="M0 50 Q30 36 80 46 V60 H0Z" fill="#333333" />
          <circle cx="18" cy="14" r="7" fill="#F5E642" />
        </>
      )}
      {i === 3 && (
        <>
          <rect width="80" height="60" fill="#E8E8E2" />
          <path d="M0 46 H80 V60 H0Z" fill="#F5E642" />
          <path d="M28 46 V26 l12 -10 l12 10 V46Z" fill="#101010" />
          <path d="M36 46 v-12 h8 v12Z" fill="#F7F7F2" />
        </>
      )}
    </svg>
  );
}

/** A train carriage: the window with hills going past, a table, a paper cup. */
function Carriage({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <rect x="30" y="40" width="640" height="200" rx="30" fill="#F7F7F2" stroke="#333333" strokeWidth="10" />
        <path d="M40 190 Q160 120 300 170 Q440 110 660 160 V230 H40Z" fill="#A5A59D" />
        <path d="M40 215 Q260 175 660 205 V230 H40Z" fill="#333333" />
        <path d="M0 360 H700 V380 H0Z" fill="#333333" />
        <g {...ink}>
          <path d="M600 360 l6 -40 h26 l6 40Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M610 330 h18" fill="none" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[130px] sm:pt-[60px] sm:pb-[90px]">{children}</div>
    </div>
  );
}

function BlurPlaceholderStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [mode, setMode] = useState<While>('blank');
  const [fade, setFade] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { while: () => setMode('blur'), fade: () => setFade(300) });
  const waiting = beat === 'while';
  const fading = beat === 'fade';
  const how: While = waiting ? mode : 'blur';
  const ms = fading ? fade : 300;

  // Waiting shows the placeholders only; after that the photos load, wait, and load again so the fade can be seen.
  useEffect(() => {
    setLoaded(false);
    if (waiting || reducedMotion) return;
    const id = window.setInterval(() => setLoaded((v) => !v), Math.max(1600, ms + 1400));
    return () => window.clearInterval(id);
  }, [waiting, reducedMotion, ms]);
  const sharp = !waiting && (reducedMotion || loaded);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Carriage>
        <div className="relative mx-auto max-w-[400px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Cornwall, June</span>
            <span className="font-mono font-normal">1 bar of signal</span>
          </p>
          <ul className="m-0 p-2 list-none grid grid-cols-2 gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="relative aspect-[4/3] overflow-hidden border border-[#101010] bg-[#E8E8E2]">
                {how === 'blur' && (
                  <span className="absolute inset-0 scale-110 blur-[6px]">
                    <Photo i={i} />
                  </span>
                )}
                {how === 'spinner' && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Loader aria-hidden="true" className={`h-5 w-5 ${reducedMotion ? '' : 'animate-spin'}`} />
                  </span>
                )}
                <span className="absolute inset-0" style={{ opacity: sharp ? 1 : 0, transition: `opacity ${ms}ms ease-out` }}>
                  <Photo i={i} />
                </span>
              </li>
            ))}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">A soft preview, then a gentle fade</Tag>}
        </div>
      </Carriage>
      {waiting && (
        <Toggles<While>
          label="While each photo loads"
          options={[
            { id: 'blank', label: 'An empty box' },
            { id: 'spinner', label: 'A spinner in each' },
            { id: 'blur', label: 'A soft, blurry version' },
          ]}
          value={mode}
          onPick={(next) => {
            setMode(next);
            if (next === 'blur') pass('blur');
            else if (next === 'spinner') setHint('Four spinning wheels. The album looks busy and broken at the same time.');
            else setHint('Four grey boxes. Is it loading, or are the photos gone?');
          }}
        />
      )}
      {fading && (
        <Slider
          label="The sharp photo fades in over"
          value={fade}
          min={0}
          max={1200}
          step={100}
          readout={`${fade} ms`}
          onChange={(next) => {
            setFade(next);
            if (next >= 200 && next <= 500) pass('gentle');
            else if (next > 500) setHint('The blur lingers so long that the photos look out of focus, not loading.');
            else setHint('The sharp photo snaps over the blur with a jolt, like the page jumping.');
          }}
        />
      )}
      {(waiting || fading) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const blurPlaceholderLesson: Lesson = {
  slug: 'blur-placeholder',
  Stage: BlurPlaceholderStage,
  beats: [
    {
      id: 'while',
      step: 'Wait',
      kind: 'task',
      say: 'On a slow train, Noor opens the holiday album. The photos take a few seconds each to arrive.',
      detail: 'Decide what fills each square while a photo loads.',
      replies: {
        blur: 'A blurry version in the photo’s own colours appears at once. The album already looks like Cornwall.',
        shown: 'A soft, blurry preview in the photo’s own colours shows what’s coming while the real one loads.',
      },
    },
    {
      id: 'fade',
      step: 'Fade',
      kind: 'task',
      say: 'Now the sharp photo arrives and replaces the blur.',
      detail: 'Set how long it takes to fade in.',
      replies: {
        gentle: 'A quick fade, around a third of a second. The photo sharpens like eyes focusing.',
        shown: 'A fade of about 200 to 500 milliseconds turns the swap into a gentle sharpening.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is a blurry preview worth it?',
      options: [
        { label: 'Big photos that take a moment to load', reply: 'Yes. Galleries, hero images, product photos, maps.' },
        { label: 'Small icons', reply: 'They load almost at once. A blur would only add a flicker.' },
        { label: 'Photos already loaded on the phone', reply: 'Then just show them. There’s nothing to wait for.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a blur-up placeholder.',
    plain: 'A tiny, blurred version of a photo shown at once while the real one loads, then the sharp photo fades in over it.',
    alsoCalled: ['Low-quality image placeholder', 'BlurHash', 'Progressive image loading'],
    seenIn: 'Medium’s article images, Unsplash and Pinterest grids, and Next.js images with placeholder="blur".',
  },
  prompt:
    'Load gallery photos with a blur-up placeholder: render a tiny (about 20px wide) version, or a BlurHash, scaled up with filter: blur(12px) in a box that already has the photo’s aspect ratio. When the full image fires onload, fade it in over 300ms with an opacity transition, then remove the placeholder. Skip the fade for prefers-reduced-motion and for images already cached.',
};
