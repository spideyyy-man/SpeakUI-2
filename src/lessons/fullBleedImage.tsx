import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Photo = 'column' | 'edge';
type Text = 'wide' | 'column';

/** A walker’s kit by the door: boots, a rucksack on a hook, a rolled map. */
function Porch({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M40 380 v-30 h30 l20 18 v12Z M96 380 v-30 h30 l20 18 v12Z" fill="#333333" strokeWidth="3" />
          <path d="M40 360 h50 M96 360 h50" fill="none" stroke="#F5E642" strokeWidth="2" />
          <path d="M600 200 v14" fill="none" strokeWidth="4" />
          <path d="M574 220 q26 -12 52 0 v76 q-26 10 -52 0Z" fill="#F5E642" strokeWidth="3" />
          <path d="M584 246 h32 v22 h-32Z" fill="none" strokeWidth="2" />
          <rect x="560" y="340" width="90" height="16" rx="8" fill="#F7F7F2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[160px] sm:pt-5 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function Ridge() {
  return (
    <svg viewBox="0 0 300 80" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden="true">
      <rect width="300" height="80" fill="#C8C8C0" />
      <path d="M0 80 L0 52 L30 40 L52 18 L70 34 L96 10 L120 30 L150 14 L176 36 L204 20 L230 42 L262 26 L300 48 V80Z" fill="#333333" />
      <path d="M0 80 L0 64 L60 56 L120 62 L190 54 L250 60 L300 56 V80Z" fill="#A5A59D" />
      <circle cx="96" cy="10" r="2.5" fill="#F5E642" />
    </svg>
  );
}

function FullBleedImageStage({ beat, done, showMe }: StageProps) {
  const [photo, setPhoto] = useState<Photo>('column');
  const [text, setText] = useState<Text>('wide');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { photo: () => setPhoto('edge'), text: () => setText('column') });
  const photoing = beat === 'photo';
  const texting = beat === 'text';
  const edge = !photoing || photo === 'edge';
  const wide = texting && text === 'wide';
  const col = wide ? 'mx-2.5' : 'mx-auto w-[62%]';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Porch>
        <div className="relative mx-auto max-w-[380px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center gap-1.5 border-b-2 border-[#101010] px-2.5 py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 rounded-full border-2 border-[#101010]" />
            ))}
            <span className="ml-2 font-mono text-[9px]">hillnotes.blog/cuillin-ridge</span>
          </p>
          <div className="relative py-3">
            {!wide && <span className="pointer-events-none absolute inset-y-0 left-[19%] right-[19%] border-x border-dashed border-[#C8C8C0]" />}
            <p className={`relative m-0 font-display text-[15px] font-bold leading-tight ${col}`}>Two days on the Cuillin ridge</p>
            <p className={`relative m-0 mt-1.5 text-[9px] leading-snug ${col}`}>
              We left Glenbrittle at five, with headtorches and too much flapjack. By the first summit the cloud had lifted off the sea.
            </p>
            <div className={`relative mt-2.5 h-[78px] border-y-2 border-[#101010] ${edge ? '' : 'mx-auto w-[62%] border-x-2'}`}>
              <Ridge />
            </div>
            <p className={`relative m-0 mt-2.5 text-[9px] leading-snug ${col}`}>
              The Inaccessible Pinnacle is a blade of rock you climb with a rope, then abseil down the far side, legs shaking, grinning like idiots.
            </p>
          </div>
          {named && <Tag className="absolute right-2 -top-3">Photo to the edges, text held</Tag>}
        </div>
      </Porch>
      {photoing && (
        <Toggles<Photo>
          label="The panorama of the ridge"
          options={[
            { id: 'column', label: 'Stays inside the text column' },
            { id: 'edge', label: 'Runs right across the whole window' },
          ]}
          value={photo}
          onPick={(next) => {
            setPhoto(next);
            if (next === 'edge') pass('edge');
            else setHint('Twelve kilometres of mountains squeezed into a postcard. On a big screen it looks smaller than the headline.');
          }}
        />
      )}
      {texting && (
        <Toggles<Text>
          label="Then the writing"
          options={[
            { id: 'wide', label: 'Goes full width too' },
            { id: 'column', label: 'Keeps its narrow column' },
          ]}
          value={text}
          onPick={(next) => {
            setText(next);
            if (next === 'column') pass('column');
            else setHint('Lines run the whole width of the laptop. Ciaran’s readers lose their place every time they jump back to the start of a line.');
          }}
        />
      )}
      {(photoing || texting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const fullBleedImageLesson: Lesson = {
  slug: 'full-bleed-image',
  Stage: FullBleedImageStage,
  beats: [
    {
      id: 'photo',
      step: 'Photo',
      kind: 'task',
      say: 'Ciaran writes a walking blog. This post is about the Cuillin ridge on Skye, and its best photo is a long panorama.',
      detail: 'Decide how wide the panorama is.',
      replies: {
        edge: 'The panorama breaks out of the column and runs right to both sides of the window. The ridge finally looks as big as it felt.',
        shown: 'Letting a key image run the full width of the window, past the text column, gives it the scale it deserves.',
      },
    },
    {
      id: 'text',
      step: 'Text',
      kind: 'task',
      say: 'If the photo goes wide, should everything?',
      detail: 'Decide what the writing does.',
      replies: {
        column: 'The writing stays in its comfortable column; only the photos break out. Easy reading, big pictures.',
        shown: 'Keep text at a readable width; only images and other big moments break out to the edges.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should a picture run to the very edges?',
      options: [
        { label: 'Landscapes, hero shots, maps and big moments in a story', reply: 'Yes. Pictures that are about scale.' },
        { label: 'Every image, including screenshots and diagrams', reply: 'Small detailed images get blurry and hard to read stretched wide.' },
        { label: 'A photo of a receipt', reply: 'Keep that in the column, at a size you can read.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a full-bleed image.',
    plain: 'An image that runs all the way to the edges of the screen or page, breaking out of the text column, while the text keeps its readable width.',
    alsoCalled: ['Edge-to-edge image', 'Breakout image', 'Bleed'],
    seenIn: 'Long reads on Medium and The Guardian, Apple product pages, and travel and photography blogs.',
  },
  prompt:
    'Lay articles out on a CSS grid with named lines: grid-template-columns: [full-start] minmax(1rem, 1fr) [content-start] minmax(0, 65ch) [content-end] minmax(1rem, 1fr) [full-end]. Text goes in content; add a .full-bleed class (grid-column: full) for hero photos and panoramas so they run edge to edge, with object-fit: cover and a sensible max height.',
};
