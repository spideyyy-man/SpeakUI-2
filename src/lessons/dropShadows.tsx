import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag, stageToggle } from './kit';

/**
 * Two layers, as under a ceiling light: a tight dark edge where the card meets the page, and a wide soft spread below it.
 * Higher means the spread falls further, grows wider and gets fainter. `lean` (-1 to 1) moves the light left or right.
 */
function lifted(h: number, lean = 0, layers: 'both' | 'contact' | 'ambient' = 'both'): string {
  if (h <= 0) return 'none';
  const dx = -lean * h * 8;
  const contact = `${(dx * 0.25).toFixed(1)}px ${h}px ${h * 2}px rgba(16,16,16,${(0.3 - h * 0.04).toFixed(2)})`;
  const ambient = `${dx.toFixed(1)}px ${h * 6}px ${h * 12}px rgba(16,16,16,${(0.12 + h * 0.03).toFixed(2)})`;
  return layers === 'contact' ? contact : layers === 'ambient' ? ambient : `${contact}, ${ambient}`;
}
/** The common mistake: one even blur on every side, like a sticker with a halo. */
const HALO = '0 0 32px 6px rgba(16,16,16,0.4)';
const PRESSED = 'inset 0 2px 4px rgba(16,16,16,0.28), inset 0 1px 1px rgba(16,16,16,0.18), 0 1px 0 #F7F7F2';
const MENU_HEIGHT = 3;
const MAX_HEIGHT = 4;

type Look = 'raised' | 'flat' | 'pressed';
const LOOKS: Array<{ id: Look; label: string }> = [
  { id: 'raised', label: 'Raised' },
  { id: 'flat', label: 'Flat' },
  { id: 'pressed', label: 'Pressed in' },
];

/** A lamp hanging over the mat; `x` is its position across, in percent. */
function Lamp({ x }: { x: number }) {
  return (
    <span aria-hidden="true" className="absolute top-0 z-10 -translate-x-1/2 flex flex-col items-center transition-[left] duration-150" style={{ left: `${x}%` }}>
      <span className="w-0.5 h-4 sm:h-6 bg-[#101010]" />
      <span className="w-12 h-6 rounded-t-full bg-[#101010]" />
      <span className="-mt-px w-5 h-2.5 rounded-b-full bg-[#F5E642]" />
    </span>
  );
}

/** A cutting mat on a desk, lit by the lamp above it: the surface every shadow in this lesson falls on. */
function Desk({ children, className = '', lamp = 50 }: { children: ReactNode; className?: string; lamp?: number }) {
  return (
    <div
      className="relative w-full overflow-hidden bg-[#E8E8E2] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]"
      style={{
        backgroundImage:
          'linear-gradient(rgba(165,165,157,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(165,165,157,0.3) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(55% 75% at ${lamp}% -8%, rgba(247,247,242,0.95), rgba(247,247,242,0) 72%)` }}
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3 bg-[repeating-linear-gradient(90deg,#A5A59D_0_1px,transparent_1px_12px)]" />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-3 bg-[repeating-linear-gradient(180deg,#A5A59D_0_1px,transparent_1px_12px)]" />
      <Lamp x={lamp} />
      <div className={`relative ${className}`}>{children}</div>
    </div>
  );
}

/** A small note card; only its edge treatment changes from step to step. */
function Note({ boxShadow, still, small }: { boxShadow: string; still: boolean; small?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`${small ? 'w-[92px] h-[70px] p-2.5 space-y-1.5' : 'w-[124px] h-[92px] sm:w-[148px] sm:h-[108px] p-3.5 space-y-2'} bg-[#F7F7F2] ${
        still ? '' : 'transition-[box-shadow] duration-300 ease-out'
      }`}
      style={{ boxShadow }}
    >
      <div className="h-2 w-2/3 bg-[#F5E642] border border-[#101010]/20" />
      <div className="h-1.5 w-full bg-[#E8E8E2]" />
      <div className="h-1.5 w-4/5 bg-[#E8E8E2]" />
      {!small && <div className="h-1.5 w-3/5 bg-[#E8E8E2]" />}
    </div>
  );
}

function Captioned({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="m-0 flex flex-col items-center gap-5">
      {children}
      <figcaption className="text-sm font-semibold text-[#333333]">{caption}</figcaption>
    </figure>
  );
}

function SearchField({ look, still }: { look: Look; still: boolean }) {
  const style: CSSProperties =
    look === 'pressed'
      ? { boxShadow: PRESSED, background: '#E8E8E2', borderColor: 'transparent' }
      : look === 'raised'
        ? { boxShadow: lifted(2), background: '#F7F7F2', borderColor: 'transparent' }
        : { boxShadow: 'none', background: '#F7F7F2', borderColor: '#A5A59D' };
  return (
    <label
      className={`flex items-center gap-2.5 px-3.5 min-h-[48px] border-2 ${still ? '' : 'transition-[box-shadow,background-color,border-color] duration-300'}`}
      style={style}
    >
      <Search className="w-4 h-4 shrink-0 text-[#333333]" aria-hidden="true" />
      <input
        type="search"
        aria-label="Search notes"
        placeholder="Search notes"
        className="flex-1 min-w-0 bg-transparent text-[15px] text-[#101010] placeholder:text-[#333333] outline-none"
      />
    </label>
  );
}

function RangeRow({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  readout,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  readout?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="w-full max-w-[360px] space-y-2">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm font-semibold text-[#F7F7F2]">
        {label}
        {readout && <span className="font-mono tabular-nums">{readout}</span>}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--range-progress': `${pct}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

function ShadowStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [lean, setLean] = useState(0);
  const [height, setHeight] = useState(0);
  const [look, setLook] = useState<Look>('raised');
  const [hint, setHint] = useState('');
  const still = reducedMotion;

  useEffect(() => setHint(''), [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'light') setLean(-0.8);
    else if (beat === 'lift') setHeight(MENU_HEIGHT);
    else if (beat === 'press') setLook('pressed');
    else return;
    done('shown');
  }, [showMe, beat, done]);

  const hintLine = (
    <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642]">
      {hint}
    </p>
  );

  if (beat === 'notice') {
    return (
      <div className="w-full max-w-[600px]">
        <Desk className="px-6 pt-20 pb-12 sm:pt-24 sm:pb-16 flex justify-center gap-10 sm:gap-16">
          <Captioned caption="Left">
            <Note boxShadow={HALO} still={still} />
          </Captioned>
          <Captioned caption="Right">
            <Note boxShadow={lifted(MENU_HEIGHT)} still={still} />
          </Captioned>
        </Desk>
      </div>
    );
  }

  if (beat === 'light') {
    return (
      <div className="w-full max-w-[600px] flex flex-col items-center gap-6">
        <Desk lamp={50 + lean * 40} className="h-[300px] sm:h-[340px]">
          <div className="absolute inset-x-0 bottom-14 sm:bottom-16 flex justify-center">
            <Note boxShadow={lifted(MENU_HEIGHT, lean)} still />
          </div>
        </Desk>
        <RangeRow
          id="light-position"
          label="Light position"
          value={lean}
          min={-1}
          max={1}
          step={0.05}
          onChange={(v) => {
            setLean(v);
            if (Math.abs(v) >= 0.5) done('moved');
          }}
        />
      </div>
    );
  }

  if (beat === 'lift') {
    const say = (h: number) =>
      h === MENU_HEIGHT ? 'Same height as the menu.' : h < MENU_HEIGHT ? 'Still lower than the menu.' : 'Now it’s higher than the menu.';
    return (
      <div className="w-full max-w-[600px] flex flex-col items-center gap-6">
        <Desk className="px-6 pt-20 pb-12 sm:pt-24 sm:pb-14 flex justify-center gap-10 sm:gap-16">
          <Captioned caption="Menu">
            <Note boxShadow={lifted(MENU_HEIGHT)} still={still} />
          </Captioned>
          <Captioned caption="Yours">
            <Note boxShadow={lifted(height)} still={still} />
          </Captioned>
        </Desk>
        <RangeRow
          id="card-height"
          label="How high yours floats"
          value={height}
          min={0}
          max={MAX_HEIGHT}
          step={1}
          readout={height === 0 ? 'On the page' : `Level ${height}`}
          onChange={(h) => {
            setHeight(h);
            setHint(say(h));
            if (h === MENU_HEIGHT) done('matched');
          }}
        />
        {hintLine}
      </div>
    );
  }

  if (beat === 'press') {
    return (
      <div className="w-full max-w-[520px] flex flex-col items-center gap-6">
        <Desk className="px-6 pt-16 pb-8 sm:px-10 sm:pt-20 sm:pb-12">
          <div className="bg-[#F7F7F2] p-5 space-y-4" style={{ boxShadow: lifted(1) }}>
            <p className="m-0 font-display text-xl font-bold text-[#101010]">Notes</p>
            <SearchField look={look} still={still} />
            <div aria-hidden="true" className="space-y-2">
              <div className="h-2 w-full bg-[#E8E8E2]" />
              <div className="h-2 w-3/4 bg-[#E8E8E2]" />
            </div>
          </div>
        </Desk>
        <div role="group" aria-label="Search box look" className="inline-flex border-2 border-[#F7F7F2]">
          {LOOKS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={look === l.id}
              onClick={() => {
                setLook(l.id);
                if (l.id === 'pressed') {
                  setHint('');
                  done('pressed');
                } else
                  setHint(
                    l.id === 'raised'
                      ? 'Raised, it looks like a button you could press.'
                      : 'Flat works, but it reads like any other outlined box on the page.'
                  );
              }}
              className={stageToggle(look === l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
        {hintLine}
      </div>
    );
  }

  // name, use, save: the two layers pulled apart, then together, and the opposite pressed into the page
  return (
    <div className="w-full max-w-[600px]">
      <Desk className="px-5 pt-16 pb-10 sm:px-10 sm:pt-20 sm:pb-12 space-y-12">
        <div className="flex justify-center gap-5 sm:gap-10">
          <Captioned caption={<Tag>Contact</Tag>}>
            <Note small boxShadow={lifted(MENU_HEIGHT, 0, 'contact')} still={still} />
          </Captioned>
          <Captioned caption={<Tag>Ambient</Tag>}>
            <Note small boxShadow={lifted(MENU_HEIGHT, 0, 'ambient')} still={still} />
          </Captioned>
          <Captioned caption={<Tag>Drop shadow</Tag>}>
            <Note small boxShadow={lifted(MENU_HEIGHT)} still={still} />
          </Captioned>
        </div>
        <div className="flex flex-col items-center gap-3">
          {/* On a card, as in the Press in step: a well only reads against a lighter surface around it */}
          <div className="w-full max-w-[320px] bg-[#F7F7F2] p-4" style={{ boxShadow: lifted(1) }}>
            <SearchField look="pressed" still={still} />
          </div>
          <Tag>Inner shadow</Tag>
        </div>
      </Desk>
    </div>
  );
}

export const dropShadowsLesson: Lesson = {
  slug: 'drop-inner-shadows',
  Stage: ShadowStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'choice',
      say: 'Which card is really lifted off the page?',
      detail: 'Same card, same paper. Only the darkness around them differs.',
      options: [
        {
          label: 'The left one',
          reply:
            'Look at its edges: it’s dark evenly on every side, like a sticker with a glow. The right one has a crisp dark edge where it nearly touches the page and a soft spread falling downward, the way things look under a ceiling light.',
        },
        {
          label: 'The right one',
          reply:
            'Most people agree. It has a crisp dark edge where it nearly touches the page and a soft spread falling downward, the way things look under a ceiling light. The left one glows evenly on every side, like a sticker.',
        },
        {
          label: 'Neither',
          reply:
            'Both try. The left one is dark evenly on every side, which reads as a glow. The right one has a crisp edge close to the card and a soft spread falling downward, which reads as lifted.',
        },
      ],
    },
    {
      id: 'light',
      step: 'Light',
      kind: 'task',
      say: 'That darkness comes from a light. Move it.',
      detail: 'Drag the Light position slider and watch the patch under the card.',
      replies: {
        moved:
          'The dark patch slides away from the light, exactly as it would on your desk. Interfaces agree to keep the light above the screen, so the patch always falls downward.',
        shown:
          'With the light to the left, the patch falls to the right. Interfaces keep the light above the screen, so the patch always falls downward.',
      },
    },
    {
      id: 'lift',
      step: 'Height',
      kind: 'task',
      say: 'Now lift your card to the height of the menu.',
      detail: 'Use the slider until both cards seem to float at the same height.',
      replies: {
        matched:
          'Matched. Higher things cast a patch that falls further, spreads wider and gets fainter, while the crisp edge underneath fades. That is how a menu looks above a card, and a dialog above both.',
        shown:
          'Level 3, the same as the menu. Higher things cast a patch that falls further, spreads wider and gets fainter.',
      },
    },
    {
      id: 'press',
      step: 'Press in',
      kind: 'task',
      say: 'Now the opposite: make the search box sit into the page.',
      detail: 'Pick the look that says “type here”.',
      replies: {
        pressed:
          'Pressed in: a dark edge along the top inside makes it look carved into the card, like a slot waiting for something. That’s what a search box is.',
        shown: 'Pressed in: a dark edge along the top inside makes it look carved into the card, like a slot waiting to be filled.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are drop shadows and inner shadows.',
    plain:
      'A drop shadow is the dark patch under something raised. Done well it has two layers: a crisp contact edge where it meets the page and a soft ambient spread below. An inner shadow darkens the top inside edge so something looks pressed in.',
    alsoCalled: ['Box shadow', 'Elevation', 'Layered shadow', 'Inset shadow'],
    seenIn: 'Cards, menus and dialogs that float above the page, and search boxes, sliders and switches that sit into it.',
  },
  prompt:
    'Give raised surfaces a two-layer downward box-shadow instead of one soft blur: a tight contact shadow plus a wide ambient one, for example box-shadow: 0 3px 6px rgba(16,16,16,0.18), 0 18px 36px rgba(16,16,16,0.21). Higher surfaces (menus, then dialogs) get a larger offset and blur. Never use a zero-offset shadow that glows on every side. For inputs and slider tracks, use an inset shadow on the top edge, such as inset 0 2px 4px rgba(16,16,16,0.28).',
};
