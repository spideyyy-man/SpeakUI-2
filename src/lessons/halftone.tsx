import { useMemo, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Tone = 'grey' | 'dots';

/** How dark the band photo is at a point (0 light – 1 dark), in a 100×100 frame. */
function dark(x: number, y: number) {
  if (Math.hypot(x - 50, y - 33) < 18 && y < 32) return 0.95;
  if (Math.hypot(x - 50, y - 38) < 16) return x > 53 ? 0.62 : 0.3;
  if (((x - 50) / 38) ** 2 + ((y - 100) / 36) ** 2 < 1) return 0.88;
  return 0.06 + (y / 100) * 0.22;
}

/** A venue wall: a flyposted brick column, a speaker stack, a mic stand. */
function Venue({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#333333" />
        <g {...ink}>
          <path d="M40 370 V200 h120 V370" fill="#C8C8C0" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M40 ${220 + i * 26} h120 M${i % 2 ? 70 : 100} ${200 + i * 26} v26`} fill="none" stroke="#A5A59D" strokeWidth="2" />
          ))}
          <path d="M60 240 h44 v60 h-44Z" fill="#F5E642" strokeWidth="2" transform="rotate(-4 82 270)" />
          <path d="M540 370 v-70 h70 v70Z M540 300 v-60 h70 v60" fill="#101010" strokeWidth="3" />
          {[270, 335].map((y) => (
            <circle key={y} cx="575" cy={y} r="18" fill="#333333" strokeWidth="2.5" />
          ))}
          <path d="M650 370 V230 M640 370 h20 M650 230 l14 -12" fill="none" strokeWidth="3" />
          <circle cx="667" cy="215" r="6" fill="#F7F7F2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function Grey() {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden="true">
      <rect width="100" height="100" fill="#C8C8C0" />
      <ellipse cx="50" cy="100" rx="38" ry="36" fill="#333333" />
      <circle cx="50" cy="38" r="16" fill="#A5A59D" />
      <path d="M53 22 A16 16 0 0 1 53 54Z" fill="#333333" opacity="0.6" />
      <path d="M32 32 A18 18 0 0 1 68 32Z" fill="#262623" />
    </svg>
  );
}

function Dots({ cell }: { cell: number }) {
  const dots = useMemo(() => {
    const out: { x: number; y: number; r: number }[] = [];
    for (let y = cell / 2; y < 100; y += cell) for (let x = cell / 2; x < 100; x += cell) out.push({ x, y, r: (cell / 2) * 1.2 * Math.sqrt(dark(x, y)) });
    return out;
  }, [cell]);
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden="true">
      <rect width="100" height="100" fill="#F5E642" />
      {dots.map((d) => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} fill="#101010" />
      ))}
    </svg>
  );
}

function HalftoneStage({ beat, done, showMe }: StageProps) {
  const [tone, setTone] = useState<Tone>('grey');
  const [cell, setCell] = useState(13);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { tone: () => setTone('dots'), size: () => setCell(6) });
  const toning = beat === 'tone';
  const sizing = beat === 'size';
  const grey = toning && tone === 'grey';
  const c = sizing ? cell : 6;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Venue>
        <div className="relative mx-auto w-[236px] border-[3px] border-[#101010] bg-[#F5E642] p-3 text-[#101010] shadow-[6px_6px_0_rgba(16,16,16,0.3)]">
          <p className="m-0 font-mono text-[9px] tracking-[0.1em]">LIVE AT THE CRANE · FRI 9 MAY</p>
          <p className="m-0 font-display text-[30px] font-bold leading-none">MOTH CHOIR</p>
          <div className="mt-2 aspect-square w-full border-2 border-[#101010]">{grey ? <Grey /> : <Dots cell={c} />}</div>
          <p className="m-0 mt-2 flex justify-between font-mono text-[9px]">
            <span>Doors 7pm · £12</span>
            <span>thecrane.example</span>
          </p>
          <p className="m-0 mt-1.5 bg-[#101010] px-2 py-1 font-mono text-[11px] leading-tight text-[#F7F7F2]">
            {grey ? 'A grey photo pasted onto a two-colour poster' : sizing && cell < 5 ? 'So fine it turns back into flat grey' : sizing && cell > 8 ? 'Dots so big the face breaks up' : 'Big dots in the shadows, tiny in the light'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Shades made of dots</Tag>}
        </div>
      </Venue>
      {toning && (
        <Toggles<Tone>
          label="The band photo is printed"
          options={[
            { id: 'grey', label: 'As the grey photo it is' },
            { id: 'dots', label: 'As black dots, bigger where it’s darker' },
          ]}
          value={tone}
          onPick={(next) => {
            setTone(next);
            if (next === 'dots') pass('dots');
            else setHint('A muddy grey square on a bold yellow and black poster. It looks pasted in from somewhere else.');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="How big the dot grid is"
          value={cell}
          min={3}
          max={14}
          step={1}
          readout={`${cell} px`}
          onChange={(v) => {
            setCell(v);
            if (v >= 5 && v <= 8) pass('gentle');
            else if (v < 5) setHint('So fine the dots blur back into grey, and the poster loses its printed look.');
            else setHint('Dots so big the singer’s face breaks up into a pattern.');
          }}
        />
      )}
      {(toning || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const halftoneLesson: Lesson = {
  slug: 'halftone',
  Stage: HalftoneStage,
  beats: [
    {
      id: 'tone',
      step: 'Tone',
      kind: 'task',
      say: 'Ezra designs the gig posters for a small venue’s website. Everything is in two colours, black and yellow, but the band’s photo is grey.',
      detail: 'Decide how the photo is drawn.',
      replies: {
        dots: 'The photo becomes black dots on yellow: big dots in the shadows, tiny ones in the light. It fits the two-colour poster and looks screen-printed.',
        shown: 'Turning shades into dots of different sizes lets a photo work in one colour, with a printed, graphic feel.',
      },
    },
    {
      id: 'size',
      step: 'Size',
      kind: 'task',
      say: 'Now set how big the dots are.',
      detail: 'The face still has to read from across a room.',
      replies: {
        gentle: 'Fine enough to see the face, coarse enough to see the dots. A photo from afar, a pattern up close.',
        shown: 'Pick a dot size where the image reads at a glance and the dots still show up close.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a photo made of dots work?',
      options: [
        { label: 'Posters, album art, editorial images and brand textures', reply: 'Yes. Bold, graphic and on-brand in few colours.' },
        { label: 'Product photos people zoom into for detail', reply: 'The dots hide the detail they’re checking.' },
        { label: 'Screenshots of an app', reply: 'Text and interface turn to mush.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called halftone.',
    plain: 'An image made of dots that are bigger in dark areas and smaller in light ones, so a photo can be shown in a single colour with a printed, graphic feel.',
    alsoCalled: ['Halftone pattern', 'Dot shading', 'Screen-print dots'],
    seenIn: 'Gig posters, comic books, newspaper photos, Spotify campaigns and brand illustrations.',
  },
  prompt:
    'Turn the band photo into a halftone: convert it to greyscale, sample brightness on a 6px grid, and draw a black circle in each cell with a radius proportional to the square root of darkness (SVG or canvas) on the yellow poster background. Keep the grid between 5 and 8px, render it once to an image for performance, and keep a text alt description of the photo.',
};
