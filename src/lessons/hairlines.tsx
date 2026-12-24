import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

const ROWS = ['Notifications', 'Privacy', 'Language', 'Storage', 'Help'];
const TILES = ['#F7F7F2', '#E8E8E2', '#F5E642', '#E8E8E2', '#F7F7F2', '#A5A59D'];
const TILE = 96;
const ZOOM = 4;
type Weight = '1' | '2' | '3';
type Seam = 'own' | 'none' | 'shared';
type Ring = 'none' | 'touch' | 'gap';

const RINGS: Record<Ring, string> = {
  none: 'none',
  touch: '0 0 0 2px #101010',
  gap: '0 0 0 2px #F7F7F2, 0 0 0 4px #101010',
};

function Settings({ weight, strength, named }: { weight: number; strength: number; named: boolean }) {
  return (
    <div className="relative w-full">
    <ul aria-label="Settings" className="m-0 p-0 list-none w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      {ROWS.map((r, i) => (
        <li key={r} className="flex items-center justify-between px-4 min-h-[50px] text-[15px]" style={{ borderTop: i ? `${weight}px solid rgba(16,16,16,${strength / 100})` : 'none' }}>
          {r}
          <span aria-hidden="true" className="text-[#333333]">›</span>
        </li>
      ))}
    </ul>
    {named && <Tag className="absolute right-10 top-[42px]">1px at {strength}%</Tag>}
    </div>
  );
}

function Tiles({ seam, scale = 1 }: { seam: Seam; scale?: number }) {
  const line = 'rgba(16,16,16,0.45)';
  return (
    <div
      className="grid grid-cols-3"
      style={{
        width: TILE * 3 + (seam === 'shared' ? 4 : 0),
        gap: seam === 'shared' ? 1 : 0,
        background: seam === 'shared' ? line : 'transparent',
        border: seam === 'shared' ? `1px solid ${line}` : 'none',
        transform: scale === 1 ? undefined : `scale(${scale})`,
        transformOrigin: '0 0',
      }}
    >
      {TILES.map((c, i) => (
        <span key={i} className="block" style={{ height: TILE, background: c, boxShadow: seam === 'own' ? `inset 0 0 0 1px ${line}` : undefined}} />
      ))}
    </div>
  );
}

/** An engineering drawing sheet, a document made of lines of set weights: double border, centring marks, title block. */
function Drawing({ part, sheet, children }: { part: string; sheet: string; children: ReactNode }) {
  return (
    <div className="relative w-full bg-[#E8E8E2] text-[#101010] p-2.5 sm:p-3 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className="border-2 border-[#101010] p-1.5">
        <div className="relative border border-[#101010] px-4 sm:px-10 pt-10 pb-28 sm:pb-24 flex justify-center">
          <span aria-hidden="true" className="absolute left-1/2 -top-[9px] -translate-x-1/2 w-0 h-0 border-x-[6px] border-x-transparent border-t-[8px] border-t-[#101010]" />
          <span aria-hidden="true" className="absolute top-1/2 -left-[9px] -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-l-[8px] border-l-[#101010]" />
          <span aria-hidden="true" className="absolute top-1/2 -right-[9px] -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-[#101010]" />
          {children}
          <dl aria-hidden="true" className="absolute right-0 bottom-0 m-0 grid grid-cols-[auto_auto] border-l border-t border-[#101010] font-mono text-[9px] uppercase tracking-[0.1em]">
            {[
              ['Part', part],
              ['Lines', '0.25 · 0.5 · 1.0'],
              ['Sheet', sheet],
              ['Scale', '1 : 1'],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="px-2 py-1 border-b border-r border-[#101010]/40 text-[#333333]">{k}</dt>
                <dd className="m-0 px-2 py-1 border-b border-[#101010]/40 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function HairStage({ beat, done, showMe }: StageProps) {
  const [weight, setWeight] = useState<Weight>('3');
  const [strength, setStrength] = useState(100);
  const [seam, setSeam] = useState<Seam>('own');
  const [ring, setRing] = useState<Ring>('none');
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
    if (beat === 'weight') {
      setWeight('1');
      setStrength(12);
    } else if (beat === 'seam') setSeam('shared');
    else if (beat === 'ring') setRing('gap');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const judgeLines = (w: Weight, s: number) => {
    if (s < 6) setHint('The rows run together now. The line has to be just visible.');
    else if (w !== '1') setHint('Thick lines box every row in. Go thinner.');
    else if (s > 25) setHint('Thinner, but still louder than the words. Fade it.');
    else pass('weight', 'quiet');
  };

  const s = named ? Math.min(Math.max(strength, 8), 25) : strength;

  const sheet = named ? '1–3 / 3' : beat === 'seam' ? '2 / 3' : beat === 'ring' ? '3 / 3' : '1 / 3';
  const part = named ? 'All three' : beat === 'seam' ? 'Swatch tiles' : beat === 'ring' ? 'Pay button' : 'Settings list';

  return (
    <div className="w-full max-w-[580px] flex flex-col items-center gap-5">
      <Drawing part={part} sheet={sheet}>
        <div className="w-full max-w-[400px] flex flex-col items-center gap-8">
      {(beat === 'weight' || named) && <Settings weight={named ? 1 : Number(weight)} strength={s} named={named} />}
      {(beat === 'seam' || named) && (
        <div className="relative flex items-end gap-4">
          <div aria-label="Colour samples" role="img" className="shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
            <Tiles seam={named ? 'shared' : seam} />
          </div>
          {beat === 'seam' && (
            <div aria-hidden="true" className="absolute -right-3 -top-6 w-28 h-28 rounded-full overflow-hidden border-2 border-[#F5E642] bg-[#101010] shadow-lg">
              <div className="absolute" style={{ left: 56 - TILE * ZOOM, top: 56 - TILE * ZOOM }}>
                <Tiles seam={seam} scale={ZOOM} />
              </div>
            </div>
          )}
          {named && <Tag className="absolute -right-2 -top-3">One shared line</Tag>}
        </div>
      )}
      {(beat === 'ring' || named) && (
        <div className="relative w-full flex items-center justify-end gap-3 bg-[#F7F7F2] p-5 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
          <span className="mr-auto font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Checkout</span>
          <span className="inline-flex items-center px-4 min-h-[44px] border border-[#101010]/30 text-[#101010] text-sm font-semibold">Back</span>
          <span className="inline-flex items-center px-4 min-h-[44px] bg-[#101010] text-[#F7F7F2] text-sm font-semibold" style={{ boxShadow: RINGS[named ? 'gap' : ring] }}>
            Pay £24
          </span>
          <Tag className="absolute right-3 -top-3">{named ? 'Offset ring' : 'Reached with Tab'}</Tag>
        </div>
      )}
        </div>
      </Drawing>
      {beat === 'weight' && (
        <>
          <Toggles
            label="Line weight"
            options={[
              { id: '1', label: '1 px' },
              { id: '2', label: '2 px' },
              { id: '3', label: '3 px' },
            ]}
            value={weight}
            onPick={(w) => {
              setWeight(w);
              judgeLines(w, strength);
            }}
          />
          <Slider
            label="Line strength"
            value={strength}
            min={0}
            max={100}
            readout={`${strength}%`}
            onChange={(v) => {
              setStrength(v);
              judgeLines(weight, v);
            }}
          />
        </>
      )}

      {beat === 'seam' && (
        <Toggles
          label="Where tiles meet"
          options={[
            { id: 'own', label: 'Each tile has its own line' },
            { id: 'none', label: 'No lines' },
            { id: 'shared', label: 'One shared line' },
          ]}
          value={seam}
          onPick={(v) => {
            setSeam(v);
            if (v === 'shared') pass('seam', 'shared');
            else if (v === 'none') setHint('Now the two pale tiles melt into each other.');
            else setHint('Look in the circle: inside, two lines sit side by side, twice as thick as the outer edge.');
          }}
        />
      )}

      {beat === 'ring' && (
        <Toggles
          label="Focus ring"
          options={[
            { id: 'none', label: 'No ring' },
            { id: 'touch', label: 'Ring touching the button' },
            { id: 'gap', label: 'Ring with a gap' },
          ]}
          value={ring}
          onPick={(v) => {
            setRing(v);
            if (v === 'gap') pass('ring', 'gap');
            else if (v === 'touch') setHint('A dark ring on a dark button just makes the button look bigger.');
            else setHint('Someone using a keyboard can’t tell which button they’re on.');
          }}
        />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const hairlinesLesson: Lesson = {
  slug: 'borders-hairlines',
  Stage: HairStage,
  beats: [
    {
      id: 'weight',
      step: 'Lines',
      kind: 'task',
      say: 'This settings list looks like a spreadsheet.',
      detail: 'Adjust the lines between the rows until they separate the rows without competing with the words.',
      replies: {
        quiet: 'One pixel at low strength: you notice the rows, not the lines. The words lead and the lines just keep order.',
        shown: 'One pixel at about 12% strength: you notice the rows, not the lines.',
      },
    },
    {
      id: 'seam',
      step: 'Seams',
      kind: 'task',
      say: 'Something is off where these tiles meet.',
      detail: 'Compare the lines inside the grid with the lines round its edge, then fix how the tiles meet.',
      replies: {
        shared: 'Now every line is the same thickness. When each tile draws its own edge, two lines stack wherever they touch.',
        shown: 'One shared line: every line is the same thickness, instead of doubling wherever two tiles touch.',
      },
    },
    {
      id: 'ring',
      step: 'Focus',
      kind: 'task',
      say: 'You tabbed to Pay. Can you see that you’re on it?',
      detail: 'Choose an outline that shows the keyboard is on this button.',
      replies: {
        gap: 'A sliver of page colour between button and ring keeps them apart, so the ring reads on dark buttons and light ones alike.',
        shown: 'A ring with a small gap: the sliver of page colour keeps the ring apart from any button.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are hairlines and focus rings.',
    plain:
      'Hairlines are 1px lines at low strength that separate things without shouting, shared rather than doubled where two surfaces meet. A focus ring outlines the control the keyboard is on, and a small gap (an offset) lets it read against any button.',
    alsoCalled: ['Dividers', 'Separators', '1px borders', 'Focus outline', 'Focus-visible ring', 'Outline offset'],
    seenIn: 'Settings lists in iOS and Android, Linear and Notion tables, and every keyboard-friendly form.',
  },
  prompt:
    'Use 1px hairline borders at low alpha (e.g. rgba(16,16,16,0.12) on light, rgba(247,247,242,0.12) on dark) for dividers and card edges; never stack two borders where elements meet: use border-collapse, a shared gap-px grid, or border on one side only. Give every interactive element a :focus-visible ring of 2px with a 2px offset (outline: 2px solid; outline-offset: 2px, or box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--ink)) that has at least 3:1 contrast with its surroundings.',
};
