import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Lens = 'wide' | 'long' | 'flat';
const LENS: Record<Lens, string> = { wide: '240px', long: '1100px', flat: 'none' };
const LAYERS: Array<{ name: string; box: CSSProperties; cls: string }> = [
  { name: 'Page', box: { left: 0, top: 0, width: 240, height: 170 }, cls: 'bg-[#E8E8E2] text-[#333333]' },
  { name: 'Card', box: { left: 18, top: 38, width: 150, height: 96 }, cls: 'bg-[#F7F7F2] text-[#101010] border border-[#101010]/20' },
  { name: 'Menu', box: { left: 124, top: 58, width: 100, height: 82 }, cls: 'bg-[#101010] text-[#F7F7F2]' },
  { name: 'Message', box: { left: 40, top: 128, width: 150, height: 30 }, cls: 'bg-[#F5E642] text-[#101010] border border-[#101010]' },
];

function Stack({ spread, lens, named }: { spread: number; lens: Lens; named: boolean }) {
  const t = spread / 100;
  return (
    <div role="img" aria-label={`An app screen built from four layers, ${spread > 0 ? 'tilted and pulled apart' : 'seen flat'}`} className="relative w-full h-[320px] overflow-hidden bg-[#1C1C1A] outline outline-1 outline-[#333333] flex items-center justify-center" style={{ perspective: LENS[lens] }}>
      <div className="relative w-[240px] h-[170px]" style={{ transformStyle: 'preserve-3d', transform: `rotateX(${(t * 56).toFixed(1)}deg) rotateZ(${(-t * 36).toFixed(1)}deg)` }}>
        {LAYERS.map((l, i) => (
          <div
            key={l.name}
            className={`absolute p-2 ${l.cls}`}
            style={{ ...l.box, transform: `translateZ(${(i * 46 * t).toFixed(1)}px)`, boxShadow: t > 0 ? '0 0 0 1px rgba(16,16,16,0.25)' : undefined }}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em]">{l.name}</span>
            {l.name === 'Page' && (
              <span aria-hidden="true" className="block mt-1 space-y-1">
                <span className="block h-1.5 w-[60%] bg-[#A5A59D]" />
                <span className="block h-1.5 w-[40%] bg-[#A5A59D]" />
              </span>
            )}
          </div>
        ))}
      </div>
      {named && <Tag className="absolute left-3 bottom-3">Same four layers, turned toward you</Tag>}
    </div>
  );
}

const FOCAL: Record<Lens, string> = { wide: '24 mm', long: '135 mm', flat: 'Ortho' };

/** The back of a camera: the scene on its screen with the viewfinder overlay, the buttons beside it. */
function CameraBack({ focal, children }: { focal: string; children: ReactNode }) {
  const corner = 'absolute w-5 h-5 border-[#F7F7F2]/80';
  return (
    <div className="w-full max-w-[640px] flex items-center gap-4 p-3 sm:p-4 rounded-[20px] bg-[#262623] ring-1 ring-[#F7F7F2]/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95)]">
      <div className="relative flex-1 min-w-0 p-1.5 rounded-[8px] bg-[#101010]">
        {children}
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 font-mono text-[10px] text-[#F7F7F2]">
          <span className={`${corner} left-0 top-0 border-l-2 border-t-2`} />
          <span className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
          <span className={`${corner} left-0 bottom-0 border-l-2 border-b-2`} />
          <span className={`${corner} right-0 bottom-0 border-r-2 border-b-2`} />
          <span className="absolute left-7 top-0.5 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#F5E642]" />
            REC
          </span>
          <span className="absolute right-7 top-0.5">ISO 400</span>
          <span className="absolute right-7 bottom-0.5">f/4 · 1/125 · {focal}</span>
          <span className="absolute left-1/2 top-1/2 w-10 h-10 -translate-x-1/2 -translate-y-1/2 border border-[#F5E642]/70" />
        </div>
      </div>
      <div aria-hidden="true" className="hidden sm:flex flex-col items-center gap-3 shrink-0">
        <span className="w-9 h-9 rounded-full bg-[#333333]" />
        <span className="w-9 h-9 rounded-full bg-[#333333]" />
        <span className="relative w-14 h-14 rounded-full bg-[#333333] ring-2 ring-[#1C1C1A]">
          <span className="absolute inset-4 rounded-full bg-[#262623]" />
        </span>
        <span className="w-9 h-9 rounded-full bg-[#F5E642]/80" />
      </div>
    </div>
  );
}

function TransformStage({ beat, done, showMe }: StageProps) {
  const [spread, setSpread] = useState(0);
  const [lens, setLens] = useState<Lens>('wide');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'layers') setSpread(80);
    else if (beat === 'lens') setLens('long');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
      <CameraBack focal={FOCAL[beat === 'lens' ? lens : 'long']}>
        <Stack spread={beat === 'layers' ? spread : 80} lens={beat === 'lens' ? lens : 'long'} named={named} />
      </CameraBack>
      {beat === 'layers' && (
        <Slider
          label="Tilt and pull the layers apart"
          value={spread}
          min={0}
          max={100}
          readout={`${spread}%`}
          onChange={(v) => {
            setSpread(v);
            if (v >= 60) pass('layers', 'apart');
            else if (v > 0) setHint('Keep going: they’re only starting to separate.');
          }}
        />
      )}
      {beat === 'lens' && (
        <Toggles
          label="Look through"
          options={[
            { id: 'wide', label: 'A wide lens, close up' },
            { id: 'long', label: 'A long lens, far back' },
            { id: 'flat', label: 'No lens, like a drawing' },
          ]}
          value={lens}
          onPick={(v) => {
            setLens(v);
            if (v === 'long') pass('lens', 'natural');
            else if (v === 'flat') setHint('Even and measured, like a technical drawing. Good for diagrams, but the depth is gone.');
            else setHint('Like a phone held too close: the near corner balloons and the far end shrinks away.');
          }}
        />
      )}
      {(beat === 'layers' || beat === 'lens') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const transforms3dLesson: Lesson = {
  slug: 'perspective-3d-transforms',
  Stage: TransformStage,
  beats: [
    {
      id: 'layers',
      step: 'Apart',
      kind: 'task',
      say: 'This screen looks flat, but it’s built from layers.',
      detail: 'Tilt it and pull the layers apart to see which sits on which.',
      replies: {
        apart: 'Turned toward you and pulled apart, the screen shows its order: the page at the bottom, then the card, the menu, and the message on top.',
        shown: 'Turned and pulled apart: the page at the bottom, then the card, the menu, and the message on top.',
      },
    },
    {
      id: 'lens',
      step: 'Lens',
      kind: 'task',
      say: 'The near corner looks bloated and the far end tiny.',
      detail: 'Choose a view that looks natural.',
      replies: {
        natural: 'From further back the stretching settles: near and far look like the same size of thing, at different distances.',
        shown: 'From further back the stretching settles, and near and far look like the same size of thing.',
      },
    },
    {
      id: 'help',
      step: 'When',
      kind: 'choice',
      say: 'Where does turning things in space actually help?',
      options: [
        { label: 'Showing how layers stack, or flipping a card over', reply: 'Yes. When depth is the point, turning things makes it obvious at a glance.' },
        { label: 'Tilting every card when you hover', reply: 'Constant tilting is a gimmick, and it can make people feel sick. Use it when depth is the point.' },
        { label: 'On paragraphs of text', reply: 'Tilted text is hard to read. Keep words facing you.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are 3D transforms.',
    plain:
      'Turning, tilting and pushing flat elements in depth, seen through a virtual camera. Tilting a screen apart shows how its layers stack. The camera’s distance, called perspective, decides how natural it looks: too close and it bends, further back it looks real, none at all and it reads like a technical drawing.',
    alsoCalled: ['CSS perspective', 'rotateX and rotateY', 'translateZ', 'Exploded view', 'Isometric view', 'Card flip'],
    seenIn: 'Apple’s exploded product diagrams, the layer views in Figma and Xcode, and the card flips in flashcard and quiz apps.',
  },
  prompt:
    'Use CSS 3D transforms for spatial explanations only: set perspective on the parent (about 800–1200px for natural depth; under ~400px distorts; omit it for orthographic or isometric technical diagrams), transform-style: preserve-3d on the stack, then rotateX/rotateZ the stack and translateZ each layer to explode a UI into its layers, or flip a card with rotateY(180deg) and backface-visibility: hidden. Animate transform only, keep text that must be read facing the viewer, and reduce the rotation or cross-fade instead under prefers-reduced-motion.',
};
