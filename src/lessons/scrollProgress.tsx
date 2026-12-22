import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'none' | 'percent' | 'bar';

const READ = 0.37;

/** A lighthouse at dusk on a rocky point, waves, the beam sweeping out. */
function Headland({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M110 70 L700 10 V150Z" fill="rgba(245,230,66,0.18)" />
        <path d="M0 340 Q120 320 240 340 T480 340 T700 340 V440 H0Z" fill="#141413" />
        <path d="M0 360 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#A5A59D" strokeWidth="2" />
        <g {...ink} stroke="#141413">
          <path d="M20 340 q30 -60 120 -70 q50 10 60 70Z" fill="#262623" />
          <path d="M92 270 l8 -170 h20 l8 170Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M96 200 h28 M98 150 h24" stroke="#101010" strokeWidth="10" fill="none" />
          <path d="M98 100 v-24 h24 v24Z" fill="#F5E642" strokeWidth="3" />
          <path d="M94 76 l16 -14 l16 14Z" fill="#101010" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:pl-[220px] sm:pr-[90px] sm:pt-8 sm:pb-[100px]">{children}</div>
    </div>
  );
}

function ScrollProgressStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('none');
  const [thick, setThick] = useState(14);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('bar'), thick: () => setThick(3) });
  const showing = beat === 'show';
  const sizing = beat === 'thick';
  const how: Show = showing ? show : 'bar';
  const px = showing ? 3 : sizing ? thick : 3;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Headland>
        <div className="relative mx-auto w-[240px] h-[340px] rounded-[24px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">The Long Read</p>
          {how === 'bar' && (
            <span aria-hidden="true" className="absolute inset-x-0 top-[29px] block bg-[#E8E8E2]" style={{ height: px }}>
              <span className="block h-full bg-[#101010]" style={{ width: `${READ * 100}%` }} />
            </span>
          )}
          {how === 'percent' && <span className="absolute right-2 top-9 bg-[#101010] text-[#F7F7F2] px-1.5 py-0.5 font-mono text-[11px]">37%</span>}
          <div className="px-3 pt-4 text-[11px] leading-relaxed">
            <p className="m-0">
              …and so for thirty-one winters Elin climbed the hundred and twelve steps at dusk, wound the clockwork by hand, and polished the lens until her own face
              looked back at her, twelve times over.
            </p>
            <p className="m-0 mt-2">
              The keepers’ log for 1962 has one line for the night of the great storm: “Light kept.” Her daughter, reading it fifty years later, said it was the longest
              sentence her mother ever wrote.
            </p>
            <p className="m-0 mt-2">When the light went automatic in 1989, Elin was asked to stay on for a year to show the engineers…</p>
          </div>
          {named && <Tag className="absolute left-2 top-10">How far you are, in a thin line</Tag>}
        </div>
      </Headland>
      {showing && (
        <Toggles<Show>
          label="How far through the story"
          options={[
            { id: 'none', label: 'Not shown' },
            { id: 'percent', label: 'A number in the corner' },
            { id: 'bar', label: 'A thin line that fills' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'bar') pass('bar');
            else if (next === 'percent') setHint('36, 37, 38… a number ticking in the corner pulls the eye away from every line.');
            else setHint('Is this nearly over, or barely begun? The scrollbar hides on phones, so Sven can’t tell.');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="How thick the line is"
          value={thick}
          min={1}
          max={16}
          step={1}
          readout={`${thick} px`}
          onChange={(next) => {
            setThick(next);
            if (next >= 2 && next <= 4) pass('thin');
            else if (next > 4) setHint('A thick band across the top. It eats screen and tugs at the eye while reading.');
            else setHint('A hairline. On a phone in daylight it disappears.');
          }}
        />
      )}
      {(showing || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const scrollProgressLesson: Lesson = {
  slug: 'scroll-progress',
  Stage: ScrollProgressStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Sven is reading a long story about a lighthouse keeper on his phone, on a ferry with twenty minutes to go.',
      detail: 'Decide how he sees how far through it he is.',
      replies: {
        bar: 'A thin line under the header fills as he reads. A third done, and he can tell without stopping.',
        shown: 'A thin line that fills as you scroll shows how far through you are without interrupting the reading.',
      },
    },
    {
      id: 'thick',
      step: 'Thickness',
      kind: 'task',
      say: 'Now set how thick the line should be.',
      detail: 'Visible at a glance, quiet while reading.',
      replies: {
        thin: 'Two to four pixels: easy to see when you look for it, easy to forget when you don’t.',
        shown: 'A line two to four pixels thick is visible when you look and invisible when you read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a line like that help?',
      options: [
        { label: 'Long articles and guides', reply: 'Yes. When the end is out of sight, knowing how far is left keeps people going.' },
        { label: 'A short page that fits the screen', reply: 'There’s nothing to scroll. The line would sit full or empty.' },
        { label: 'A chat that keeps growing', reply: 'There’s no end to measure, so the line would mean nothing.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a scroll progress bar.',
    plain: 'A thin line along the top of a long page that fills up as you scroll, so you always know how far through you are.',
    alsoCalled: ['Reading progress bar', 'Scroll indicator', 'Progress line'],
    seenIn: 'Long reads on news sites, Medium-style blogs, and documentation pages.',
  },
  prompt:
    'Add a scroll progress bar: a 3px line fixed under the header, full width, filling left to right with the accent colour as the article scrolls (scaleX from 0 to 1, based on the article’s own top and bottom, not the whole page). Use a scroll-driven animation or one passive scroll listener with requestAnimationFrame, mark it aria-hidden, and hide it on pages shorter than two screens.',
};
