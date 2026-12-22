import { useState, type ReactNode } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'side' | 'swap' | 'wipe';

/** The harbour painting. Dirty, it sits under brown varnish, cracked, and the boat’s name is lost. */
function Harbour({ clean }: { clean: boolean }) {
  return (
    <svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" className="block w-full h-full" aria-hidden="true">
      <rect width="300" height="180" fill="#E8E8E2" />
      <circle cx="200" cy="46" r="16" fill="#F5E642" stroke="#101010" strokeWidth="2" />
      <path d="M0 110 H300 V180 H0Z" fill="#A5A59D" />
      <path d="M0 140 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#F7F7F2" strokeWidth="2" />
      <g {...ink} strokeWidth="2">
        <path d="M250 112 L256 40 h14 L276 112Z" fill="#F7F7F2" />
        <path d="M253 70 h20 M252 92 h22" fill="none" strokeWidth="6" />
        <path d="M255 40 h16 v-10 h-16Z" fill="#F5E642" />
        <path d="M56 112 h60 l-9 16 h-42Z" fill="#F7F7F2" />
        <path d="M84 112 V60 l24 46Z" fill="#F7F7F2" />
      </g>
      <text x="86" y="124" textAnchor="middle" className="font-mono" fontSize="9" fontWeight="700" fill="#101010">
        MARIA
      </text>
      {!clean && (
        <g>
          <rect width="300" height="180" fill="#1C1C1A" fillOpacity="0.66" />
          <rect width="300" height="180" fill="#F5E642" fillOpacity="0.1" />
          <path d="M20 30 l30 20 l-10 30 M150 20 l20 40 l30 -10 M120 150 l40 -10 l20 20 M230 160 l30 -20 M60 70 l18 6" fill="none" stroke="#101010" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

const Label = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`absolute top-1.5 bg-[#101010] text-[#F7F7F2] px-1 text-[11px] font-semibold ${className}`}>{children}</span>
);

function Compare({ at }: { at: number }) {
  return (
    <div className="relative w-full aspect-[5/3] overflow-hidden">
      <Harbour clean />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
        <Harbour clean={false} />
      </div>
      <span className="absolute inset-y-0 w-[3px] -ml-[1.5px] bg-[#F7F7F2]" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <ArrowLeftRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </span>
      <Label className="left-1.5">Cleaned</Label>
      <Label className="right-1.5">Old varnish</Label>
    </div>
  );
}

/** A restorer’s studio: the easel, a jar of brushes, cotton swabs and the magnifying lamp. */
function Studio({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V420 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M260 420 L300 330 M440 420 L400 330 M350 420 V330" fill="none" strokeWidth="6" />
          <path d="M40 360 V300 h50 V360Z" fill="#E8E8E2" />
          <path d="M52 300 l-8 -60 M64 300 l2 -70 M76 300 l12 -56" fill="none" strokeWidth="3" />
          <circle cx="44" cy="238" r="5" fill="#F5E642" />
          <circle cx="66" cy="228" r="5" fill="#333333" />
          <circle cx="88" cy="242" r="5" fill="#F7F7F2" />
          {[120, 140, 160].map((sx) => (
            <g key={sx}>
              <path d={`M${sx} 354 l26 -8`} fill="none" strokeWidth="2" />
              <circle cx={sx + 28} cy={345} r="5" fill="#F7F7F2" />
            </g>
          ))}
          <path d="M660 360 V150 l-70 -40" fill="none" strokeWidth="5" />
          <circle cx="576" cy="104" r="26" fill="#E8E8E2" />
          <circle cx="576" cy="104" r="16" fill="#F7F7F2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[130px] sm:pt-8 sm:pb-[90px]">{children}</div>
    </div>
  );
}

function BeforeAfterStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('side');
  const [at, setAt] = useState(10);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('wipe'), spot: () => setAt(30) });
  const showing = beat === 'show';
  const spotting = beat === 'spot';
  const way: Show = showing ? show : 'wipe';
  const line = showing ? 50 : spotting ? at : 30;

  let painting: ReactNode;
  if (way === 'side') {
    painting = (
      <div className="grid grid-cols-2 gap-2">
        {[true, false].map((clean) => (
          <div key={String(clean)} className="relative aspect-[5/3] overflow-hidden border-2 border-[#101010]">
            <Harbour clean={clean} />
            <Label className="left-1">{clean ? 'Cleaned' : 'Old varnish'}</Label>
          </div>
        ))}
      </div>
    );
  } else if (way === 'swap') {
    painting = (
      <div className="relative aspect-[5/3] overflow-hidden">
        <Harbour clean={false} />
        <Label className="left-1.5">Old varnish · cleaned in 3 s</Label>
      </div>
    );
  } else {
    painting = <Compare at={line} />;
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Studio>
        <div className="relative mx-auto max-w-[440px] border-[8px] border-[#333333] bg-[#101010] p-1.5 shadow-[6px_6px_0_rgba(16,16,16,0.35)]">
          {painting}
          {named && <Tag className="absolute right-3 -top-4">Same spot, then and now</Tag>}
        </div>
      </Studio>
      {showing && (
        <Toggles<Show>
          label="How visitors see the change"
          options={[
            { id: 'side', label: 'Two photos side by side' },
            { id: 'swap', label: 'One photo that swaps' },
            { id: 'wipe', label: 'One over the other, with a line to drag' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'wipe') pass('wipe');
            else if (next === 'swap') setHint('By the time it swaps, people have forgotten what the sky looked like.');
            else setHint('Eyes flick left, right, left. Every small change sits half a frame apart.');
          }}
        />
      )}
      {spotting && (
        <Slider
          label="Where the line sits"
          value={at}
          min={0}
          max={100}
          step={5}
          readout={`${at}%`}
          onChange={(next) => {
            setAt(next);
            if (next >= 20 && next <= 35) pass('boat');
            else if (next < 20) setHint('The line is left of the boat. It’s all still under the varnish.');
            else setHint('The whole boat is clean now, so there’s nothing to compare it with. Put the line through it.');
          }}
        />
      )}
      {(showing || spotting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const beforeAfterLesson: Lesson = {
  slug: 'before-after',
  Stage: BeforeAfterStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'The harbour painting has been cleaned. The museum wants visitors to see the difference.',
      detail: 'Choose how to show the painting as it was and as it is now.',
      replies: {
        wipe: 'Same spot, same size, a line between then and now. Visitors drag it and watch the varnish lift.',
        shown: 'Laying one over the other with a line to drag shows the change on the very same spot.',
      },
    },
    {
      id: 'spot',
      step: 'Spot',
      kind: 'task',
      say: 'Under the varnish, the restorer found a name painted on the boat.',
      detail: 'Drag the line through the boat, so half of it is clean and half is not.',
      replies: {
        boat: 'Half the name bright, half lost in brown. One glance tells the whole story of the cleaning.',
        shown: 'With the line through the boat, half its name is bright and half is lost: the cleaning in one glance.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is one picture over another, with a line to drag, the right choice?',
      options: [
        { label: 'Showing a change to the same picture', reply: 'Yes. Photo edits, renovations, restorations: the same view, then and now.' },
        { label: 'Comparing two different products', reply: 'They don’t line up, so the line cuts through nothing useful. Put them side by side.' },
        { label: 'A single photo with nothing changed', reply: 'With nothing changed, there’s nothing for the line to show.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a before-and-after slider.',
    plain: 'Two versions of the same picture stacked exactly, with a line people drag to show one or the other, so the change appears on the very same spot.',
    alsoCalled: ['Image comparison slider', 'Compare slider', 'Reveal slider'],
    seenIn: 'Photo editing apps, renovation and dentist websites, and AI image tools showing their result.',
  },
  prompt:
    'Build a before-and-after image slider: two images of identical size stacked, the top one clipped with clip-path: inset() at the handle position. The vertical divider has a round handle with arrows, drags with pointer events, and is a focusable slider (role="slider", aria-valuenow, arrow keys move 5%). Start at 50%, label each side “Before” and “After”, keep both images’ aspect ratio, and let a click on the image move the line there.',
};
