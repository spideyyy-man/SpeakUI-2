import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type See = 'whole' | 'beside';

function Shirt() {
  return (
    <svg viewBox="0 0 120 120" className="block h-full w-full" aria-hidden="true">
      <rect width="120" height="120" fill="#E8E8E2" />
      <path d="M40 18 l-26 14 l8 26 l12 -6 v58 h52 v-58 l12 6 l8 -26 l-26 -14 q-10 10 -20 10 q-10 0 -20 -10Z" fill="#C8C8C0" stroke="#101010" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 28 v82" stroke="#101010" strokeWidth="1" />
      {[44, 58, 72, 86, 100].map((y) => (
        <circle key={y} cx="63" cy={y} r="1.4" fill="#101010" />
      ))}
      <path d="M70 46 h14 v14 h-14Z" fill="none" stroke="#101010" strokeWidth="1" />
    </svg>
  );
}

/** The weave seen close up: threads over and under, thicker as it's enlarged. */
function Weave({ zoom }: { zoom: number }) {
  const gap = 1.4 * zoom;
  const lines = Math.ceil(110 / gap);
  const soft = zoom > 4 ? (zoom - 4) * 0.9 : 0;
  const faint = zoom < 2.5 ? 0.25 + (zoom - 1) * 0.3 : 1;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden="true" style={{ filter: soft ? `blur(${soft}px)` : undefined }}>
      <rect width="100" height="100" fill="#C8C8C0" />
      <g opacity={faint}>
        {Array.from({ length: lines }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${i * gap} H100`} stroke={i % 2 ? '#A5A59D' : '#E8E8E2'} strokeWidth={gap * 0.45} />
        ))}
        {Array.from({ length: lines }, (_, i) => (
          <path key={`v${i}`} d={`M${i * gap} 0 V100`} stroke={i % 2 ? '#333333' : '#A5A59D'} strokeWidth={gap * 0.3} strokeDasharray={`${gap} ${gap}`} strokeDashoffset={i % 2 ? gap : 0} />
        ))}
      </g>
    </svg>
  );
}

/** A tailor’s: bolts of cloth on shelves, a tape measure, shears on the cutting table. */
function Tailor({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[140, 220].map((y) => (
            <g key={y}>
              <path d={`M20 ${y + 50} h100`} fill="none" strokeWidth="4" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={24 + i * 32} y={y} width="28" height="50" fill={['#F5E642', '#333333', '#F7F7F2'][(i + y / 90) % 3 | 0]} strokeWidth="2" />
              ))}
            </g>
          ))}
          <path d="M0 330 H700" fill="none" strokeWidth="6" />
          <path d="M600 322 q20 -30 50 -6 M600 322 q30 -10 50 6" fill="none" strokeWidth="3" />
          <circle cx="596" cy="322" r="8" fill="none" strokeWidth="3" />
          <path d="M520 326 q30 -10 60 -2 q-10 8 -60 6Z" fill="#F5E642" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[140px] sm:pt-6 sm:pb-[80px]">{children}</div>
    </div>
  );
}

function ImageMagnifierStage({ beat, done, showMe }: StageProps) {
  const [see, setSee] = useState<See>('whole');
  const [zoom, setZoom] = useState(1);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { see: () => setSee('beside'), power: () => setZoom(3) });
  const seeing = beat === 'see';
  const powering = beat === 'power';
  const whole = seeing && see === 'whole';
  const z = powering ? zoom : 3;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Tailor>
        <div className="relative mx-auto max-w-[420px] border-[6px] border-[#101010] bg-[#F7F7F2] p-3 text-[#101010]">
          <div className="flex gap-3">
            <div className="relative h-[150px] w-[150px] shrink-0 border-2 border-[#101010]">
              <Shirt />
              {!whole && <span aria-hidden="true" className="absolute left-[82px] top-[52px] h-[34px] w-[34px] border-2 border-[#101010] bg-[rgba(245,230,66,0.25)]" />}
            </div>
            <div className="relative min-w-0 flex-1 text-[11px] leading-snug">
              <p className="m-0 text-[13px] font-semibold">Linen overshirt · Sand</p>
              <p className="m-0 mt-0.5 font-mono">£64</p>
              {whole ? (
                <p className="m-0 mt-1.5">Washed linen, 190 gsm. Two chest pockets, horn buttons.</p>
              ) : (
                <div className="relative mt-1.5 h-[78px] border-2 border-[#101010] bg-[#C8C8C0]">
                  <Weave zoom={z} />
                  <span className="absolute bottom-1 right-1 bg-[#101010] px-1 font-mono text-[10px] text-[#F7F7F2]">{z}×</span>
                </div>
              )}
              <p className="m-0 mt-2 border-2 border-[#101010] bg-[#101010] py-1 text-center font-semibold text-[#F7F7F2]">Add to bag</p>
            </div>
          </div>
          {whole && (
            <div className="absolute inset-0 flex items-center justify-center bg-[rgba(16,16,16,0.85)]">
              <div className="h-[92%] aspect-square border-2 border-[#F7F7F2]">
                <Shirt />
              </div>
            </div>
          )}
          {named && <Tag className="absolute right-2 -top-3">A square on the photo, the detail beside it</Tag>}
        </div>
      </Tailor>
      {seeing && (
        <Toggles<See>
          label="When Ivo points at the pocket"
          options={[
            { id: 'whole', label: 'The whole photo grows over the page' },
            { id: 'beside', label: 'That spot, enlarged, beside the photo' },
          ]}
          value={see}
          onPick={(next) => {
            setSee(next);
            if (next === 'beside') pass('beside');
            else setHint('A bigger shirt, still too small to see the weave, and the price and Add to bag are gone.');
          }}
        />
      )}
      {powering && (
        <Slider
          label="How much the spot is enlarged"
          value={zoom}
          min={1}
          max={8}
          step={0.5}
          readout={`${zoom}×`}
          onChange={(next) => {
            setZoom(next);
            if (next >= 2.5 && next <= 4) pass('detail');
            else if (next > 4) setHint('Past the photo’s real detail: soft blobs. Ivo can’t tell the weave from the camera’s grain.');
            else setHint('Barely bigger than the photo. The threads still blur into one beige.');
          }}
        />
      )}
      {(seeing || powering) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const imageMagnifierLesson: Lesson = {
  slug: 'image-magnifier',
  Stage: ImageMagnifierStage,
  beats: [
    {
      id: 'see',
      step: 'See',
      kind: 'task',
      say: 'Ivo is buying a linen shirt online. He wants to see how loose the weave is before he pays £64.',
      detail: 'Decide what happens when he points at the pocket.',
      replies: {
        beside: 'A small square sits on the pocket, and that spot appears enlarged beside the photo. The price and Add to bag stay in view.',
        shown: 'Showing the spot under the pointer enlarged beside the photo gives detail without losing the page.',
      },
    },
    {
      id: 'power',
      step: 'Power',
      kind: 'task',
      say: 'Now set how much the spot is enlarged.',
      detail: 'Enough to see the threads, not past the photo’s real detail.',
      replies: {
        detail: 'About three times. Over and under, Ivo can count the threads.',
        shown: 'Around 2.5 to 4 times shows the weave clearly without blowing up past the photo’s real detail.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is it worth enlarging a spot like this?',
      options: [
        { label: 'Product photos where texture matters', reply: 'Yes. Fabric, jewellery, furniture, anything people would pick up in a shop.' },
        { label: 'A phone screen', reply: 'There’s no pointer and no room beside. Open the photo full screen and let people pinch.' },
        { label: 'Small icons and logos', reply: 'There’s no detail to find.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an image magnifier.',
    plain: 'A small square that follows the pointer over a product photo, with that spot shown enlarged beside it, so people can inspect detail without leaving the page.',
    alsoCalled: ['Hover zoom', 'Zoom lens', 'Product zoom'],
    seenIn: 'Product pages on Amazon and John Lewis, and many Shopify shop themes.',
  },
  prompt:
    'Add an image magnifier to the product photo on wide screens: on hover show a square lens over the photo and a panel beside it with that area at 3× from the full-resolution image, following the pointer. Keep the price and buy button visible, load the large image only on first hover, let keyboard users move the lens with arrow keys, and open a full-screen pinch-to-zoom view on touch screens instead.',
};
