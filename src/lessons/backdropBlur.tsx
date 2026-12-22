import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Edge = 'none' | 'thin' | 'thick';
const EDGES: Array<{ id: Edge; label: string }> = [
  { id: 'none', label: 'No edge' },
  { id: 'thin', label: 'Thin line' },
  { id: 'thick', label: 'Thick border' },
];
const EDGE_HINT: Partial<Record<Edge, string>> = {
  none: 'It melts into the page. Where does it end?',
  thick: 'Now it’s a box drawn around the header. It looks heavy and pulls your eye.',
};
const EDGE_STYLE: Record<Edge, CSSProperties> = {
  none: {},
  thin: { borderBottom: '1px solid rgba(16,16,16,0.14)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)' },
  thick: { border: '3px solid #101010' },
};

const FROST_OK = 10;
const TINT_MIN = 50;
const TINT_MAX = 85;

/** Loud posters in the brand's ink and yellow: the busiest thing a header could float over. */
const POSTERS: CSSProperties[] = [
  { background: 'repeating-linear-gradient(90deg,#101010 0 14px,#F5E642 14px 28px)' },
  { background: 'radial-gradient(circle at 30% 40%,#101010 0 34%,#F7F7F2 35%)' },
  { background: 'repeating-linear-gradient(45deg,#F5E642 0 10px,#101010 10px 20px)' },
  { background: 'linear-gradient(#101010 0 50%,#F5E642 50%)' },
  { background: 'radial-gradient(circle at 70% 60%,#F5E642 0 30%,#101010 31%)' },
  { background: 'repeating-linear-gradient(0deg,#101010 0 6px,#F7F7F2 6px 18px)' },
];

function frostHint(blur: number, tint: number) {
  if (tint >= 95) return 'That’s a solid strip now: you can’t tell anything is behind it.';
  if (blur < FROST_OK && tint < TINT_MIN) return 'The words still fight the shapes behind them.';
  if (tint < TINT_MIN) return 'Softer, but light and dark patches still show through the words. Add some tint.';
  if (blur < FROST_OK) return 'Readable, but the shapes behind are still sharp and busy. Frost it.';
  if (tint > TINT_MAX) return 'Nearly solid: the sense of depth is going. Ease the tint back a little.';
  return '';
}

function GlassStage({ beat, done, showMe }: StageProps) {
  const [blur, setBlur] = useState(0);
  const [tint, setTint] = useState(10);
  const [edge, setEdge] = useState<Edge | null>(null);
  const [hint, setHint] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const passed = useRef(false);
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const onLight = beat !== 'frost';

  useEffect(() => {
    setHint('');
    const el = scrollRef.current;
    if (!el) return;
    // The edge matters over a light part of the page, where frosted white has nothing to stand against.
    el.scrollTop = onLight ? lightRef.current?.offsetTop ?? 0 : 70;
  }, [beat, onLight]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'frost') {
      setBlur(16);
      setTint(72);
      done('shown');
    } else if (beat === 'edge') {
      setEdge('thin');
      done('shown');
    }
  }, [showMe, beat, done]);

  const tune = (b: number, t: number) => {
    setBlur(b);
    setTint(t);
    const h = frostHint(b, t);
    setHint(h);
    if (!h && !passed.current) {
      passed.current = true;
      done('frosted');
    }
  };

  const shownEdge: Edge = beat === 'frost' ? 'none' : named ? 'thin' : edge ?? 'none';
  const glass: CSSProperties = {
    backdropFilter: `blur(${blur}px) saturate(1.3)`,
    WebkitBackdropFilter: `blur(${blur}px) saturate(1.3)`,
    backgroundColor: `rgba(247,247,242,${tint / 100})`,
    ...EDGE_STYLE[shownEdge],
  };

  return (
    <div className="w-full max-w-[480px] flex flex-col items-center gap-5">
      <div className="relative w-full h-[340px] sm:h-[380px] overflow-hidden shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
        <div ref={scrollRef} tabIndex={0} aria-label="Gallery page" className="absolute inset-0 overflow-y-auto overscroll-contain bg-[#F7F7F2] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]">
          <div className="pt-[84px] px-3 grid grid-cols-2 gap-3" aria-hidden="true">
            {POSTERS.map((s, i) => (
              <span key={i} className="block h-[150px] border border-[#101010]" style={s} />
            ))}
          </div>
          <div ref={lightRef} className="mt-6 px-5 pt-20 pb-40 text-[14px] leading-relaxed text-[#333333]">
            <p className="m-0 font-display text-xl font-bold text-[#101010]">About the gallery</p>
            <p className="m-0 mt-2">Lumen shows printmakers from the coast: bold, flat colour, made by hand.</p>
          </div>
        </div>
        <header
          className="absolute top-3 inset-x-3 z-10 flex items-center justify-between gap-3 px-4 h-14 text-[#101010] transition-[backdrop-filter,background-color] duration-150"
          style={glass}
        >
          <span className="font-display text-base font-bold tracking-[-0.02em]">Lumen</span>
          <span className="flex gap-3 sm:gap-5 text-sm font-semibold">
            <span>Now on</span>
            <span>Visit</span>
            <span>Shop</span>
          </span>
          {named && (
            <>
              <Tag className="absolute left-2 top-full mt-2">Blur behind</Tag>
              <Tag className="absolute left-1/2 -translate-x-1/2 top-full mt-2">Tint {tint}%</Tag>
              <Tag className="absolute right-2 top-full mt-2">1px edge</Tag>
            </>
          )}
        </header>
      </div>

      {beat === 'frost' && (
        <div className="w-full flex flex-col items-center gap-4">
          <Slider label="Frost" value={blur} min={0} max={24} onChange={(v) => tune(v, tint)} readout={`${blur} px`} />
          <Slider label="Tint" value={tint} min={0} max={100} onChange={(v) => tune(blur, v)} readout={`${tint}%`} />
        </div>
      )}
      {beat === 'edge' && (
        <Toggles
          label="Edge"
          options={EDGES}
          value={edge}
          onPick={(id) => {
            setEdge(id);
            if (id === 'thin') {
              setHint('');
              done('edged');
            } else setHint(EDGE_HINT[id] ?? '');
          }}
        />
      )}
      {(beat === 'frost' || beat === 'edge') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const backdropBlurLesson: Lesson = {
  slug: 'backdrop-blur-glass',
  Stage: GlassStage,
  beats: [
    {
      id: 'frost',
      step: 'Frost',
      kind: 'task',
      say: 'This header floats over loud posters. Make its words easy to read.',
      detail: 'Use Frost and Tint until the words read cleanly and you can still sense the posters behind.',
      replies: {
        frosted:
          'Frost smudges whatever passes behind into soft colour, and a little white tint lifts the words off it. You still feel the posters, but they no longer fight the text.',
        shown:
          'About 16 px of frost and 70% tint: the posters turn to soft colour behind the words, and you can still feel them there.',
      },
    },
    {
      id: 'edge',
      step: 'Edge',
      kind: 'task',
      say: 'Now it floats over a pale part of the page. Where does it end?',
      detail: 'Pick an edge that shows where the header stops without making it heavy.',
      replies: {
        edged: 'A 1px line, faint dark below and a hint of light on top, catches the edge like the rim of a glass. You see where it stops, and it still feels light.',
        shown: 'A 1px line catches the edge like the rim of a glass: you see where it stops, and it still feels light.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does this frosted look belong?',
      options: [
        {
          label: 'On every card on the page',
          reply:
            'When everything is frosted, nothing seems to float: the effect reads only when it’s rare. It also costs the browser work on every frame you scroll.',
        },
        {
          label: 'On a bar or menu that floats over moving content',
          reply:
            'Yes. Things pass beneath it, so the frost shows depth while the tint keeps it readable. That’s where it earns its cost.',
        },
        {
          label: 'Behind a long paragraph of text',
          reply:
            'Long reading needs a calm, solid surface. Anything moving behind the words, even blurred, makes them harder to read.',
        },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called backdrop blur.',
    plain:
      'A see-through surface that blurs whatever is behind it, with a little tint so text on it stays readable and a thin edge so you can see where it stops. Used sparingly, it makes a bar or menu feel like it floats above the page.',
    alsoCalled: ['Glassmorphism', 'Frosted glass', 'Acrylic', 'Translucent material'],
    seenIn: 'The top bar of macOS and iOS apps, floating headers on product sites, and control centres on phones.',
  },
  prompt:
    'Make the floating header frosted glass: background-color rgba(247,247,242,0.72), backdrop-filter: blur(16px) saturate(1.3) with the -webkit- prefix, a 1px bottom border at about 14% ink and a 1px inset white highlight on top. Check text contrast over the busiest content that can scroll beneath it, and fall back to a solid background when backdrop-filter is unsupported or prefers-reduced-transparency is set. Use the effect only on floating surfaces such as headers, menus and sheets, never on every card or behind long text.',
};
