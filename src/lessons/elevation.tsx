import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ListPlus, Share2, Disc3, Trash2, Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

/** A grey `L` percent of the way from near-black to warm white. */
const grey = (L: number) => {
  const mix = (a: number, b: number) => Math.round(a + (b - a) * (L / 100));
  return `rgb(${mix(16, 247)},${mix(16, 247)},${mix(16, 242)})`;
};
type Lift = 'same' | 'shadow' | 'lighter';
const TRACKS = ['Low Tide', 'Lanterns', 'The Long Climb', 'Noon Bells', 'Boats Return'];
const MENU = [
  { label: 'Add to playlist', Icon: ListPlus },
  { label: 'Share', Icon: Share2 },
  { label: 'Go to album', Icon: Disc3 },
  { label: 'Remove', Icon: Trash2 },
];

function Player({ card, menu, menuShadow, light, named }: { card: string; menu: string; menuShadow: string; light?: boolean; named?: boolean }) {
  const ink = light ? '#101010' : '#F7F7F2';
  const soft = light ? '#333333' : '#A5A59D';
  return (
    <div aria-label="Music app" role="img" className="relative w-full h-[300px] p-4 overflow-hidden" style={{ background: light ? '#F7F7F2' : grey(0), color: ink }}>
      <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: soft }}>
        Harbour Sessions
      </p>
      <div className="relative mt-3 w-[78%] p-3" style={{ background: card, boxShadow: light ? '0 1px 2px rgba(16,16,16,0.12), 0 4px 12px -4px rgba(16,16,16,0.16)' : undefined }}>
        {TRACKS.map((t, i) => (
          <p key={t} className="m-0 flex items-center gap-3 h-9 text-[13px]">
            <span className="w-4 font-mono text-[11px]" style={{ color: soft }}>
              {i === 2 ? <Play className="w-3 h-3" style={{ color: '#F5E642' }} /> : i + 1}
            </span>
            {t}
          </p>
        ))}
        {named && <Tag className="absolute left-3 -bottom-3">Card · one step up</Tag>}
      </div>
      <div className="absolute right-4 top-[104px] w-[54%] py-1.5" style={{ background: menu, boxShadow: menuShadow }}>
        {MENU.map(({ label, Icon }) => (
          <p key={label} className="m-0 flex items-center gap-2.5 h-9 px-3 text-[13px]">
            <Icon className="w-3.5 h-3.5" style={{ color: soft }} aria-hidden="true" />
            {label}
          </p>
        ))}
        {named && <Tag className="absolute right-3 -top-3">Menu · two steps up</Tag>}
      </div>
      {named && <Tag className="absolute left-4 bottom-3">Page</Tag>}
    </div>
  );
}

const Vent = () => (
  <div aria-hidden="true" className="hidden md:flex shrink-0 w-16 h-24 rounded-[12px] bg-[#1C1C1A] p-2.5 flex-col justify-between ring-1 ring-[#F7F7F2]/5">
    {[0, 1, 2, 3, 4].map((i) => (
      <span key={i} className="h-1 rounded-full bg-[#333333]" />
    ))}
  </div>
);

/** The player on a car's centre screen: the road through the windscreen above, vents either side, buttons under it. */
function Dashboard({ day, children }: { day: boolean; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] overflow-hidden border-2 border-[#333333]" style={{ background: day ? '#E8E8E2' : '#141413' }}>
      <svg aria-hidden="true" viewBox="0 0 700 120" preserveAspectRatio="none" className="block w-full h-[80px] sm:h-[120px]">
        <rect y="64" width="700" height="56" fill={day ? '#C8C8C0' : '#1C1C1A'} />
        <path d="M338 64 H362 L590 120 H110Z" fill={day ? '#A5A59D' : '#333333'} />
        <path d="M350 68 V74 M350 82 V94 M350 104 V120" stroke="#F5E642" strokeWidth="3" />
        {day ? (
          <circle cx="560" cy="30" r="16" fill="#F5E642" />
        ) : (
          [80, 150, 250, 450, 540, 640].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 22 : 40} r="1.6" fill="#F7F7F2" opacity="0.7" />)
        )}
      </svg>
      <div className="relative -mt-3 rounded-t-[40px] sm:rounded-t-[80px] bg-[#101010] px-3 sm:px-8 pt-6 pb-6 flex flex-col items-center">
        <div className="w-full flex items-center justify-center gap-6">
          <Vent />
          <div className="w-full max-w-[420px] p-2 rounded-[16px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10">{children}</div>
          <Vent />
        </div>
        <div aria-hidden="true" className="mt-4 flex items-center gap-3">
          {[0, 1].map((i) => (
            <span key={i} className="w-9 h-3 rounded-full bg-[#262623]" />
          ))}
          <span className="w-0 h-0 border-x-[9px] border-x-transparent border-b-[15px] border-b-[#F5E642]" />
          {[2, 3].map((i) => (
            <span key={i} className="w-9 h-3 rounded-full bg-[#262623]" />
          ))}
        </div>
      </div>
    </div>
  );
}

function ElevationStage({ beat, done, showMe }: StageProps) {
  const [lift, setLift] = useState<Lift>('same');
  const [cardL, setCardL] = useState(0);
  const [menuL, setMenuL] = useState(0);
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
    if (beat === 'lift') setLift('lighter');
    else if (beat === 'steps') {
      setCardL(5);
      setMenuL(11);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const judge = (c: number, m: number) => {
    if (c < 3) setHint('The card sinks into the page. Lift it a step.');
    else if (m < c + 3) setHint('The menu sits on top of the card, so it should be a step lighter than the card.');
    else if (m > 24) setHint('That’s a grey slab now. Keep each step small.');
    else pass('steps', 'stepped');
  };

  if (beat === 'lift') {
    const menu = lift === 'lighter' ? grey(10) : grey(0);
    const shadow = lift === 'shadow' ? '0 24px 48px rgba(0,0,0,0.9)' : 'none';
    return (
      <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
        <Dashboard day={false}>
          <Player card={grey(0)} menu={menu} menuShadow={shadow} />
        </Dashboard>
        <Toggles
          label="Make the menu stand out with"
          options={[
            { id: 'same', label: 'Nothing' },
            { id: 'shadow', label: 'A deeper shadow' },
            { id: 'lighter', label: 'A lighter surface' },
          ]}
          value={lift}
          onPick={(v) => {
            setLift(v);
            if (v === 'lighter') pass('lift', 'lighter');
            else if (v === 'shadow') setHint('A shadow darkens what’s under it, and a black page can’t get any darker.');
            else setHint('The menu and the list underneath read as one block of text.');
          }}
        />
        <Hint>{hint}</Hint>
      </div>
    );
  }

  if (beat === 'light') {
    return (
      <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
        <Dashboard day>
          <Player light card="#FFFFFF" menu="#FFFFFF" menuShadow="0 2px 4px rgba(16,16,16,0.12), 0 16px 32px -8px rgba(16,16,16,0.28)" />
        </Dashboard>
      </div>
    );
  }

  const c = named ? Math.max(cardL, 3) : cardL;
  const m = named ? Math.min(Math.max(menuL, c + 3), 24) : menuL;
  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Dashboard day={false}>
        <Player card={grey(c)} menu={grey(m)} menuShadow="0 16px 32px rgba(0,0,0,0.5)" named={named} />
      </Dashboard>
      {beat === 'steps' && (
        <>
          <Slider
            label="Card lightness"
            value={cardL}
            min={0}
            max={40}
            readout={`+${cardL}`}
            onChange={(v) => {
              setCardL(v);
              judge(v, menuL);
            }}
          />
          <Slider
            label="Menu lightness"
            value={menuL}
            min={0}
            max={40}
            readout={`+${menuL}`}
            onChange={(v) => {
              setMenuL(v);
              judge(cardL, v);
            }}
          />
          <Hint>{hint}</Hint>
        </>
      )}
    </div>
  );
}

export const elevationLesson: Lesson = {
  slug: 'layering-elevation-depth',
  Stage: ElevationStage,
  beats: [
    {
      id: 'lift',
      step: 'Lift',
      kind: 'task',
      say: 'A menu just opened. Where does it end?',
      detail: 'Make the menu stand apart from the track list underneath it.',
      replies: {
        lighter: 'In the dark, a surface that’s closer to you catches more light. One step lighter and the menu clearly floats above the list.',
        shown: 'A slightly lighter surface: in the dark, whatever is closer to you catches more light.',
      },
    },
    {
      id: 'steps',
      step: 'Steps',
      kind: 'task',
      say: 'Now build the whole stack: page, card, menu.',
      detail: 'Set how light the card and the menu are, so each layer sits clearly above the one below it.',
      replies: {
        stepped: 'Page, card, menu: each layer a small step lighter than the one beneath. You can tell what’s on top without a single border.',
        shown: 'Small, even steps: page, then card a little lighter, then menu a little lighter again.',
      },
    },
    {
      id: 'light',
      step: 'Light',
      kind: 'choice',
      say: 'Same app in the light theme. What lifts the menu here?',
      options: [
        { label: 'A soft shadow underneath', reply: 'Yes. On a light page every surface is white, so the shadow does the lifting; in the dark, lighter surfaces take over that job.' },
        { label: 'A darker surface', reply: 'Look again: the menu is just as white as the card. Its shadow does the lifting; in the dark, lighter surfaces take over that job.' },
        { label: 'A thick border', reply: 'There’s no border at all: the menu is as white as the card, and its shadow does the lifting.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called elevation.',
    plain:
      'How high a surface seems to sit above the page. On light themes, shadows show it. On dark themes, where shadows disappear, each higher layer is a small step lighter, like a surface catching more light the closer it gets.',
    alsoCalled: ['Surface layering', 'Depth', 'Z-axis', 'Surface tint', 'Tonal elevation'],
    seenIn: 'Material Design’s dark theme, Spotify and YouTube menus, macOS sheets and every dropdown that floats over a page.',
  },
  prompt:
    'Define elevation tokens per theme. Light theme: keep surfaces white and express levels with shadows (level 1: 0 1px 2px rgba(0,0,0,.12); level 3: 0 16px 32px -8px rgba(0,0,0,.28)). Dark theme: shadows barely show, so lighten the surface one step per level (e.g. page #101010, card #1C1C1A, menu #2A2A27) and keep a faint shadow only for separation. Never use pure black for raised dark surfaces, keep text contrast at least 4.5:1 on every level, and map each component (card, popover, modal, toast) to one fixed level.',
};
