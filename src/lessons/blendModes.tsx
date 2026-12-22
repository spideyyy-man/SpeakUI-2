import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Treat = 'none' | 'grey' | 'ink';
type Mode = 'normal' | 'screen' | 'multiply';

/** Three photos from three photographers: same greys, each shot with its own look. */
const SHOTS: Array<{ id: string; caption: string; look: CSSProperties; cast?: boolean; art: ReactNode }> = [
  {
    id: 'yard',
    caption: 'The boatyard',
    look: { filter: 'brightness(1.3) contrast(0.55)' },
    art: (
      <>
        <rect width="120" height="150" fill="#A5A59D" />
        <rect x="30" y="34" width="44" height="96" fill="#333333" />
        {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={38 + c * 16} y={44 + r * 22} width="10" height="12" fill="#E8E8E2" />))}
        <rect x="74" y="70" width="30" height="60" fill="#E8E8E2" />
        <rect y="128" width="120" height="22" fill="#101010" />
      </>
    ),
  },
  {
    id: 'maker',
    caption: 'Rosa, sailmaker',
    look: { filter: 'brightness(0.7) contrast(1.7)' },
    art: (
      <>
        <rect width="120" height="150" fill="#E8E8E2" />
        <path d="M18 150 Q60 92 102 150 Z" fill="#333333" />
        <circle cx="60" cy="62" r="24" fill="#A5A59D" />
        <path d="M36 58 Q60 24 84 58 Q72 42 60 42 Q48 42 36 58 Z" fill="#101010" />
      </>
    ),
  },
  {
    id: 'loft',
    caption: 'The loft',
    look: {},
    cast: true,
    art: (
      <>
        <rect width="120" height="150" fill="#333333" />
        <path d="M44 150 L50 112 L70 112 L76 150 Z" fill="#A5A59D" />
        <ellipse cx="46" cy="84" rx="10" ry="26" fill="#E8E8E2" transform="rotate(-24 46 84)" />
        <ellipse cx="74" cy="80" rx="10" ry="28" fill="#F7F7F2" transform="rotate(22 74 80)" />
        <ellipse cx="60" cy="72" rx="9" ry="30" fill="#E8E8E2" />
      </>
    ),
  },
];
const BLEND: Record<Mode, CSSProperties['mixBlendMode']> = { normal: 'normal', screen: 'screen', multiply: 'multiply' };

function Page({ treat, mode, named }: { treat: Treat; mode: Mode; named: boolean }) {
  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] p-4 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className="flex items-baseline justify-between border-b-2 border-[#101010] pb-1">
        <span className="font-display text-xl font-bold">Harbour</span>
        <span className="px-1.5 bg-[#F5E642] font-mono text-[10px] uppercase tracking-[0.14em]">Issue 12</span>
      </div>
      <p className="m-0 mt-3 font-display text-[22px] font-bold leading-tight">The quiet makers</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {SHOTS.map((s) => (
          <figure key={s.id} className="m-0">
            <div className="relative isolate aspect-[4/5] overflow-hidden">
              <svg
                viewBox="0 0 120 150"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label={`Photo: ${s.caption}`}
                className="block w-full h-full"
                style={treat === 'none' ? s.look : { filter: 'grayscale(1) contrast(1.15)' }}
              >
                {s.art}
              </svg>
              {treat === 'none' && s.cast && <span aria-hidden="true" className="absolute inset-0 bg-[#F5E642] opacity-50 mix-blend-multiply" />}
              {treat === 'ink' && <span aria-hidden="true" className="absolute inset-0 bg-[#F5E642]" style={{ mixBlendMode: BLEND[mode] }} />}
            </div>
            <figcaption className="mt-1 text-[11px] text-[#333333]">{s.caption}</figcaption>
          </figure>
        ))}
      </div>
      {named && <Tag className="absolute right-3 bottom-8">Grey photo × yellow ink</Tag>}
    </div>
  );
}

/** The magazine lying open on a café table: the facing page with its pull quote, a coffee, an old cup ring. */
function CafeTable({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[760px] overflow-hidden border-2 border-[#333333] bg-[#262623] px-3 sm:px-8 py-10 flex justify-center">
      <div aria-hidden="true" className="hidden xl:block">
        <span className="absolute left-[3%] bottom-[7%] w-20 h-20 rounded-full border-[3px] border-[#A5A59D]/25" />
        <span className="absolute -right-6 top-[36%] w-20 h-20 rounded-full bg-[#E8E8E2] flex items-center justify-center">
          <span className="w-14 h-14 rounded-full bg-[#F7F7F2] ring-4 ring-[#C8C8C0] flex items-center justify-center">
            <span className="w-9 h-9 rounded-full bg-[#333333]" />
          </span>
        </span>
      </div>
      <div className="relative w-full max-w-[420px] xl:max-w-[640px] flex shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
        <div className="w-full xl:w-[420px] shrink-0">{children}</div>
        <div aria-hidden="true" className="hidden xl:flex flex-1 flex-col gap-2 bg-[#F7F7F2] p-4 text-[#101010] bg-[linear-gradient(90deg,rgba(16,16,16,0.14),transparent_22px)]">
          <p className="m-0 mt-8 font-display text-[20px] font-bold leading-tight">“We still sew every sail by hand.”</p>
          {[92, 100, 86, 100, 74, 96, 100, 60].map((w, i) => (
            <span key={i} className="block h-1.5 bg-[#A5A59D]/60" style={{ width: `${w}%` }} />
          ))}
          <span className="mt-auto self-end font-mono text-[10px] text-[#333333]">13</span>
        </div>
      </div>
    </div>
  );
}

function BlendStage({ beat, done, showMe }: StageProps) {
  const [treat, setTreat] = useState<Treat>('none');
  const [mode, setMode] = useState<Mode>('normal');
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
    if (beat === 'unify') setTreat('ink');
    else if (beat === 'mode') setMode('multiply');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[760px] flex flex-col items-center gap-5">
      <CafeTable>
        <Page treat={beat === 'unify' ? treat : 'ink'} mode={beat === 'unify' ? 'multiply' : beat === 'mode' ? mode : 'multiply'} named={named} />
      </CafeTable>
      {beat === 'unify' && (
        <Toggles
          label="Give all three photos"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'grey', label: 'The same black and white' },
            { id: 'ink', label: 'Two inks: black and yellow' },
          ]}
          value={treat}
          onPick={(v) => {
            setTreat(v);
            if (v === 'ink') pass('unify', 'one');
            else if (v === 'grey') setHint('Closer, but grey and lifeless beside the yellow masthead.');
            else setHint('One washed out, one dark, one yellowed: three stories, not one.');
          }}
        />
      )}
      {beat === 'mode' && (
        <Toggles
          label="Lay the yellow over each photo by"
          options={[
            { id: 'normal', label: 'Painting over it' },
            { id: 'screen', label: 'Screen: lightening' },
            { id: 'multiply', label: 'Multiply: like ink' },
          ]}
          value={mode}
          onPick={(v) => {
            setMode(v);
            if (v === 'multiply') pass('mode', 'ink');
            else if (v === 'screen') setHint('Everything goes pale: the darks lift toward yellow and the photos wash out.');
            else setHint('Flat yellow paint: the photos underneath are gone.');
          }}
        />
      )}
      {(beat === 'unify' || beat === 'mode') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const blendModesLesson: Lesson = {
  slug: 'blend-modes-duotone',
  Stage: BlendStage,
  beats: [
    {
      id: 'unify',
      step: 'Match',
      kind: 'task',
      say: 'Three photographers shot this story. Their photos don’t look like one set.',
      detail: 'Give all three the same treatment.',
      replies: {
        one: 'Turned grey, then printed in one yellow ink, all three now share the same two colours: one story, in the magazine’s own colours.',
        shown: 'Grey first, then one yellow ink over each: all three share the same two colours, in the magazine’s own palette.',
      },
    },
    {
      id: 'mode',
      step: 'Mix',
      kind: 'task',
      say: 'How the yellow meets the photo matters.',
      detail: 'Choose how the yellow layer mixes with the photo under it.',
      replies: {
        ink: 'Multiply only darkens: white takes the yellow, black stays black, like a second ink printed over the first.',
        shown: 'Multiply darkens: white takes the yellow and black stays black, like a second ink printed on top.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'choice',
      say: 'When is this worth doing?',
      options: [
        { label: 'When pictures from many sources should look like one set', reply: 'Yes. One treatment ties a mixed bag of photos together and puts them in your colours.' },
        { label: 'On product photos in a shop', reply: 'A shopper needs to see the jacket’s real colour. Keep true colour where colour is the point.' },
        { label: 'On every image, always', reply: 'It flattens photos whose colour matters. Use it where many sources need to look like one.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are blend modes and duotone.',
    plain:
      'A blend mode decides how a layer mixes with what’s under it: multiply darkens like ink, screen lightens like light. Turn photos grey, multiply one brand colour over them, and pictures from anywhere become one two-colour set, called a duotone.',
    alsoCalled: ['mix-blend-mode', 'Multiply', 'Screen', 'Colour overlay', 'Two-tone', 'Tinted photo'],
    seenIn: 'Spotify’s campaign and playlist covers, magazine features, and editorial sites that print every photo in one brand colour.',
  },
  prompt:
    'Unify photography from mixed sources with a CSS duotone: wrap each image in a container with isolation: isolate, apply filter: grayscale(1) contrast(1.1) to the image, and lay an absolutely positioned pseudo-element filled with the brand accent over it with mix-blend-mode: multiply (accent in the highlights, black kept in the shadows), or use screen with a dark fill for a light-on-dark variant. Keep alt text on the image, never apply it to product photos where true colour matters, and check that text over treated images keeps 4.5:1 contrast.',
};
