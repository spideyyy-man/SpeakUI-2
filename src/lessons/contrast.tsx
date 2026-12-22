import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type RGB = [number, number, number];
const INK: RGB = [16, 16, 16];
const PAPER: RGB = [247, 247, 242];
const css = ([r, g, b]: RGB) => `rgb(${r},${g},${b})`;
/** The caption's grey: `L` percent of the way from ink to paper. */
const grey = (L: number): RGB => INK.map((c, i) => Math.round(c + (PAPER[i]! - c) * (L / 100))) as RGB;

// WCAG 2 relative luminance and contrast ratio.
const channel = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]: RGB) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
export const contrastRatio = (a: RGB, b: RGB) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
// Rounded down, so 4.46 never shows as a passing 4.5.
const fmt = (r: number) => (Math.floor(r * 10) / 10).toFixed(1);

const AA = 4.5;
const LIGHT_QUIET = 25; // darker than this, the caption is as loud as the title
const DARK_QUIET = 80;

const INVOICES = [
  { name: 'Studio rent', overdue: false },
  { name: 'Paper stock', overdue: true },
  { name: 'Print run', overdue: false },
  { name: 'Framing', overdue: true },
  { name: 'Courier', overdue: false },
];

function Card({ dark, L, named }: { dark: boolean; L: number; named: boolean }) {
  const bg = dark ? INK : PAPER;
  const cap = grey(L);
  return (
    <div className="relative w-full p-5 border" style={{ background: css(bg), color: css(dark ? PAPER : INK), borderColor: dark ? '#333333' : 'transparent' }}>
      <p className="m-0 font-display text-xl font-bold">Studio rent, March</p>
      <p className="m-0 mt-1 text-[14px]" style={{ color: css(cap) }}>
        Paid on 3 March from the main account · ref 4471
      </p>
      {named && <Tag className="absolute right-3 -top-3">{fmt(contrastRatio(cap, bg))} : 1</Tag>}
    </div>
  );
}

/** Outdoors: midday sun with its rays, or night with a moon. Captions have to survive both. */
function Sky({ night, children }: { night: boolean; children: ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[640px] overflow-hidden border-2 border-[#333333] flex justify-center px-4 pt-10"
      style={{
        background: night
          ? '#141413'
          : 'repeating-conic-gradient(from 0deg at 80% 14%, rgba(245,230,66,0.2) 0 7deg, transparent 7deg 20deg), #1C1C1A',
      }}
    >
      {night ? (
        <div aria-hidden="true">
          <span className="absolute right-[14%] top-[10%] w-14 h-14 rounded-full bg-[#E8E8E2]" />
          <span className="absolute right-[12%] top-[8%] w-14 h-14 rounded-full bg-[#141413]" />
          {[
            [12, 14],
            [24, 32],
            [8, 56],
            [70, 40],
            [88, 62],
            [40, 12],
          ].map(([x, y]) => (
            <span key={`${x}-${y}`} className="absolute w-1 h-1 rounded-full bg-[#F7F7F2]/70" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
        </div>
      ) : (
        <span aria-hidden="true" className="absolute left-[80%] top-[14%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-[#F5E642]" />
      )}
      {children}
    </div>
  );
}

/** The studio's banking app on a phone held up in that light; the bottom of the phone runs out of frame. */
function LedgerPhone({ night, children }: { night: boolean; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[340px] -mb-14 p-2 rounded-[40px] bg-[#101010] ring-1 ring-[#F7F7F2]/15 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]">
      <div className={`relative rounded-[32px] overflow-hidden pb-20 ${night ? 'bg-[#1C1C1A] text-[#F7F7F2]' : 'bg-[#E8E8E2] text-[#101010]'}`}>
        <div aria-hidden="true" className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="w-16 h-4 rounded-full bg-[#101010]" />
          <span className="w-5 h-2.5 rounded-[3px] border border-current" />
        </div>
        <div aria-hidden="true" className="px-4 pt-4 pb-3">
          <p className="m-0 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Ledger · Studio account</p>
          <p className="m-0 mt-1 font-display text-2xl font-bold">£2,480.00</p>
        </div>
        <div className="px-3 space-y-3">{children}</div>
        {!night && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,transparent_58%,rgba(247,247,242,0.26)_66%,transparent_80%)]" />
        )}
      </div>
    </div>
  );
}

function ContrastStage({ beat, done, showMe }: StageProps) {
  const [light, setLight] = useState(70);
  const [dark, setDark] = useState<number | null>(null);
  const [view, setView] = useState<'normal' | 'grey'>('normal');
  const [mark, setMark] = useState<'colour' | 'word'>('colour');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const darkL = dark ?? light; // the dark theme starts with the grey that worked on white

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'caption') setLight(38);
    else if (beat === 'dark') setDark(62);
    else if (beat === 'colour') {
      setView('grey');
      setMark('word');
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const tuneLight = (L: number) => {
    setLight(L);
    const r = contrastRatio(grey(L), PAPER);
    if (r < AA) setHint(`Too faint at ${fmt(r)} : 1. On a dim screen or in sunlight it disappears.`);
    else if (L < LIGHT_QUIET) setHint('Readable, but now it’s as loud as the title.');
    else {
      setHint('');
      pass('caption', 'readable', `It sits at ${fmt(r)} : 1.`);
    }
  };
  const tuneDark = (L: number) => {
    setDark(L);
    const r = contrastRatio(grey(L), INK);
    if (r < AA) setHint(`Too faint at ${fmt(r)} : 1. The grey that worked on white sinks into black.`);
    else if (L > DARK_QUIET) setHint('Readable, but as bright as the title.');
    else {
      setHint('');
      pass('dark', 'readable', `It sits at ${fmt(r)} : 1.`);
    }
  };

  if (beat === 'colour') {
    return (
      <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
        <Sky night={false}>
          <LedgerPhone night={false}>
        <ul aria-label="Invoices" className="m-0 p-0 list-none w-full bg-[#333333] divide-y divide-[#101010]/60" style={{ filter: view === 'grey' ? 'grayscale(1)' : 'none' }}>
          {INVOICES.map((inv) => (
            <li key={inv.name} className="flex items-center justify-between gap-3 px-4 min-h-[52px] text-[15px] text-[#F7F7F2]">
              {inv.name}
              {mark === 'colour' ? (
                <span aria-label={inv.overdue ? 'Overdue' : 'Paid'} role="img" className={`w-3.5 h-3.5 rounded-full ${inv.overdue ? 'bg-[#F5E642]' : 'bg-[#E8E8E2]'}`} />
              ) : inv.overdue ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#F5E642] text-[#101010] text-[13px] font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Overdue
                </span>
              ) : (
                <span className="text-[13px] text-[#E8E8E2]">Paid</span>
              )}
            </li>
          ))}
        </ul>
        {mark === 'colour' && (
          <p className="m-0 flex gap-4 px-1 text-[13px] text-[#333333]" style={{ filter: view === 'grey' ? 'grayscale(1)' : 'none' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#F5E642]" aria-hidden="true" /> Overdue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#E8E8E2] ring-1 ring-[#A5A59D]" aria-hidden="true" /> Paid
            </span>
          </p>
        )}
          </LedgerPhone>
        </Sky>
        <div className="flex flex-col items-center gap-3">
          <Toggles
            label="View"
            options={[
              { id: 'normal', label: 'In colour' },
              { id: 'grey', label: 'Without colour' },
            ]}
            value={view}
            onPick={(id) => {
              setView(id);
              setHint(id === 'grey' && mark === 'colour' ? 'Without colour, yellow and pale grey look the same. Which ones are overdue?' : '');
            }}
          />
          <Toggles
            label="Mark overdue with"
            options={[
              { id: 'colour', label: 'Colour only' },
              { id: 'word', label: 'Colour, a word and an icon' },
            ]}
            value={mark}
            onPick={(id) => {
              setMark(id);
              if (id === 'word') {
                setHint('');
                pass('colour', 'marked');
              } else setHint('That’s how it was: only the colour says which is which.');
            }}
          />
        </div>
        <Hint>{hint}</Hint>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[640px] flex flex-col items-center gap-5">
      <Sky night={beat === 'dark'}>
        <LedgerPhone night={beat === 'dark'}>
          {(beat === 'caption' || named) && <Card dark={false} L={named ? Math.min(Math.max(light, LIGHT_QUIET), 43) : light} named={named} />}
          {(beat === 'dark' || named) && <Card dark L={named ? Math.min(Math.max(darkL, 47), DARK_QUIET) : darkL} named={named} />}
        </LedgerPhone>
      </Sky>
      {beat === 'caption' && (
        <Slider label="Caption lightness" value={light} min={0} max={100} readout={`${fmt(contrastRatio(grey(light), PAPER))} : 1`} onChange={tuneLight} />
      )}
      {beat === 'dark' && (
        <Slider label="Caption lightness" value={darkL} min={0} max={100} readout={`${fmt(contrastRatio(grey(darkL), INK))} : 1`} onChange={tuneDark} />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const contrastLesson: Lesson = {
  slug: 'color-contrast-legibility',
  Stage: ContrastStage,
  beats: [
    {
      id: 'caption',
      step: 'Caption',
      kind: 'task',
      say: 'Can you read the small line under the title?',
      detail: 'Adjust the caption until it’s easy to read but still quieter than the title. The number shows how far apart the two greys are.',
      replies: {
        readable:
          'Readable text needs its brightness at least 4.5 times apart from the background: that’s the number you were watching. Above it, the caption is easy to read and still clearly secondary.',
        shown: 'At 4.5 : 1 or more the caption reads easily on any screen and still sits quietly under the title.',
      },
    },
    {
      id: 'dark',
      step: 'Dark',
      kind: 'task',
      say: 'Same card, dark theme. Same grey.',
      detail: 'Fix the caption again for the dark background.',
      replies: {
        readable: 'The grey that worked on white sank into black. Each theme needs its own grey, checked against its own background.',
        shown: 'A lighter grey for dark: each theme needs its own grey, checked against its own background.',
      },
    },
    {
      id: 'colour',
      step: 'Colour',
      kind: 'task',
      say: 'Which invoices are overdue?',
      detail: 'Look at the list without colour, then change how overdue ones are marked so they stand out either way.',
      replies: {
        marked:
          'A word and an icon carry the meaning, and the colour only backs them up. One in twelve men can’t tell some colours apart, and everyone loses colour in sunlight or on a cheap screen.',
        shown: 'A word and an icon carry the meaning, and the colour only backs them up, so it works for everyone, in any light.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called contrast.',
    plain:
      'How far apart the brightness of text and its background are, measured as a ratio. Body text needs at least 4.5 : 1 (large text 3 : 1) to meet WCAG AA, and meaning should never rely on colour alone.',
    alsoCalled: ['Contrast ratio', 'Colour contrast', 'Legibility', 'WCAG AA', 'Accessible colour'],
    seenIn: 'Every accessibility checker, the colour pickers in Figma and browser dev tools, and the legal requirements for public websites.',
  },
  prompt:
    'Check every text and background pair with the WCAG contrast ratio: at least 4.5:1 for body text and 3:1 for large text (24px, or 19px bold) and for UI component boundaries. Define separate secondary-text greys per theme (for example #5C5C58 on #F7F7F2 and #9A9A94 on #101010) and verify each against its own surface. Never use colour alone to carry meaning: pair status colours with a text label and an icon, and test in greyscale.',
};
