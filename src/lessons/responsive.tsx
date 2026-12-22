import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Cols = 'three' | 'fit' | 'one';
type Touch = 'small' | 'big';
const BREAK = 560;
const ITEMS = [
  ['Walnut side table', '€240'],
  ['Ash dining chair', '€180'],
  ['Linen floor cushion', '€65'],
  ['Brass reading lamp', '€150'],
  ['Wool rug, natural', '€310'],
  ['Oak bookshelf', '€420'],
];
const CHIPS = ['All', 'Chairs', 'Tables', 'Lamps', 'Rugs'];
const TONES = ['#E8E8E2', '#A5A59D', '#F5E642', '#333333', '#E8E8E2', '#A5A59D'];

function Site({ w, cols, touch, named }: { w: number; cols: Cols; touch: Touch; named: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(400);
  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = Math.min(1, (avail - 32) / w); // 32: room for the device's bezel
  const narrow = w < BREAK;
  // The frame turns into whatever device is that wide.
  const kind = w >= 900 ? 'desk' : narrow ? 'phone' : 'tab';
  const frame =
    kind === 'desk'
      ? 'p-2 rounded-[10px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10'
      : kind === 'tab'
        ? 'p-3 rounded-[22px] bg-[#101010] ring-1 ring-[#F7F7F2]/15'
        : 'px-2 pb-2 pt-6 rounded-[28px] bg-[#101010] ring-1 ring-[#F7F7F2]/15';
  const chipH = touch === 'big' ? 44 : 28;
  const grid = cols === 'three' ? 'repeat(3, minmax(0, 1fr))' : cols === 'one' ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(150px, 1fr))';
  return (
    <div ref={outer} className="relative w-full flex flex-col items-center">
      <div
        aria-hidden="true"
        className="relative h-6 mb-3 bg-[#F5E642] text-[#101010]"
        style={{
          width: w * k,
          backgroundImage: 'linear-gradient(90deg, #101010 1px, transparent 1px)',
          backgroundSize: `${k * 100}px 45%`,
          backgroundRepeat: 'repeat-x',
          backgroundPosition: 'left bottom',
        }}
      >
        <span className="absolute right-1 top-0.5 font-mono text-[10px] font-semibold">{w} px</span>
      </div>
      <div className={`relative ${frame}`}>
        {kind === 'phone' && <span aria-hidden="true" className="absolute left-1/2 top-2 w-14 h-3 -translate-x-1/2 rounded-full bg-[#333333]" />}
      <div role="img" aria-label={`Furniture shop at ${w} pixels wide`} className="relative h-[310px] overflow-hidden bg-[#F7F7F2]" style={{ width: w * k }}>
        <div className="text-[#101010]" style={{ width: w, transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <div className="flex items-center justify-between px-4 h-14 border-b border-[#101010]/10">
            <span className="font-display text-lg font-bold">Oak &amp; Ash</span>
            {narrow && cols !== 'three' ? (
              <span className="inline-flex items-center gap-1.5 h-11 px-3 border border-[#101010]/30 text-[14px] font-semibold">
                <Menu className="w-4 h-4" aria-hidden="true" /> Menu
              </span>
            ) : (
              <span className="flex gap-5 text-[14px] font-semibold">
                <span>Shop</span>
                <span>Journal</span>
                <span>Visit</span>
                <span>Basket (2)</span>
              </span>
            )}
          </div>
          <div className="flex gap-2 px-4 py-3 overflow-hidden">
            {CHIPS.map((c, i) => (
              <span
                key={c}
                className={`shrink-0 inline-flex items-center px-3 text-[13px] font-semibold border ${i === 0 ? 'bg-[#101010] text-[#F7F7F2] border-[#101010]' : 'border-[#101010]/30'}`}
                style={{ height: chipH }}
              >
                {c}
              </span>
            ))}
          </div>
          <div className="grid gap-3 px-4" style={{ gridTemplateColumns: grid }}>
            {ITEMS.map(([name, price], i) => (
              <div key={name} className="min-w-0">
                <span className="block h-[72px]" style={{ background: TONES[i] }} />
                <p className="m-0 mt-1.5 text-[15px] font-semibold leading-tight [overflow-wrap:anywhere]">{name}</p>
                <p className="m-0 text-[13px] text-[#333333]">{price}</p>
              </div>
            ))}
          </div>
        </div>
        {named && <Tag className="absolute right-2 bottom-2">Under {BREAK}px: menu button</Tag>}
      </div>
      </div>
      {kind === 'desk' && (
        <>
          <span aria-hidden="true" className="w-16 h-6 bg-[#262623]" />
          <span aria-hidden="true" className="w-40 h-2 rounded-full bg-[#262623]" />
        </>
      )}
    </div>
  );
}

function ResponsiveStage({ beat, done, showMe }: StageProps) {
  const [w, setW] = useState(1024);
  const [cols, setCols] = useState<Cols>('three');
  const [touch, setTouch] = useState<Touch>('small');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    if (beat === 'touch') setW(375);
  }, [beat]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'squeeze') setW(375);
    else if (beat === 'reflow') setCols('fit');
    else if (beat === 'touch') setTouch('big');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const width = (
    <Slider
      label="Screen width"
      value={w}
      min={320}
      max={1200}
      step={8}
      readout={`${w} px`}
      onChange={(v) => {
        setW(v);
        if (beat === 'squeeze' && v <= 420) pass('squeeze', 'broke');
      }}
    />
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      {/* The shop on a shop counter, on whichever device is that wide */}
      <div className="w-full border-2 border-[#333333] bg-[#141413] px-3 sm:px-6 pt-6">
        <Site w={named ? 390 : w} cols={named ? 'fit' : cols} touch={named ? 'big' : touch} named={named} />
        <div aria-hidden="true" className="-mx-3 sm:-mx-6 mt-0 h-5 bg-[#262623] border-t-2 border-[#333333]" />
      </div>
      {(beat === 'squeeze' || beat === 'reflow') && width}
      {beat === 'reflow' && (
        <Toggles
          label="Product columns"
          options={[
            { id: 'three', label: 'Always 3' },
            { id: 'one', label: 'Always 1' },
            { id: 'fit', label: 'As many as fit' },
          ]}
          value={cols}
          onPick={(v) => {
            setCols(v);
            if (v === 'fit') pass('reflow', 'fit');
            else if (v === 'one') setHint(w > 700 ? 'On a wide screen that’s one huge card per row.' : 'Fine on a phone. Now drag the width out: one huge card per row.');
            else setHint('Squeeze the width: three slivers, and the names break mid-word.');
          }}
        />
      )}
      {beat === 'touch' && (
        <Toggles
          label="Filter buttons on a phone"
          options={[
            { id: 'small', label: '28 px tall, like desktop' },
            { id: 'big', label: 'At least 44 px tall' },
          ]}
          value={touch}
          onPick={(v) => {
            setTouch(v);
            if (v === 'big') pass('touch', 'big');
            else setHint('A fingertip is about 44 px wide: at 28 it lands on two buttons at once.');
          }}
        />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const responsiveLesson: Lesson = {
  slug: 'responsive-breakpoints',
  Stage: ResponsiveStage,
  beats: [
    {
      id: 'squeeze',
      step: 'Squeeze',
      kind: 'task',
      say: 'This shop looks fine on a laptop. Now pick up your phone.',
      detail: 'Drag the screen width down to phone size and watch the products.',
      replies: {
        broke: 'Three columns on a phone: every card is a sliver and the names snap mid-word. The layout was drawn for one width only.',
        shown: 'At phone width, three columns turn every card into a sliver and names snap mid-word.',
      },
    },
    {
      id: 'reflow',
      step: 'Reflow',
      kind: 'task',
      say: 'Let the layout adapt instead.',
      detail: 'Choose how many columns of products to show, then drag the width from wide to narrow.',
      replies: {
        fit: 'Each card now keeps a sensible minimum width, so the grid fits as many as there’s room for: three, then two, then one. And below 560 px the links fold into a Menu button.',
        shown: 'As many as fit: three, then two, then one, and below 560 px the links fold into a Menu button.',
      },
    },
    {
      id: 'touch',
      step: 'Touch',
      kind: 'task',
      say: 'On a phone, you tap with a finger, not a pointer.',
      detail: 'Size the filter buttons for a thumb.',
      replies: {
        big: 'Forty-four pixels is about a fingertip. Small screens need bigger targets, not just smaller everything.',
        shown: 'At least 44 px tall: about a fingertip. Small screens need bigger targets, not just smaller everything.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called responsive design.',
    plain:
      'One layout that rearranges itself for any screen. Grids reflow to fit the space, and at set widths, called breakpoints, bigger changes happen: links fold into a menu, columns stack, and touch targets grow.',
    alsoCalled: ['Breakpoints', 'Fluid layout', 'Reflow', 'Media queries', 'Mobile-first', 'Adaptive layout'],
    seenIn: 'Any site you open on both your laptop and your phone, from shops to news to this app.',
  },
  prompt:
    'Build mobile-first: start from a single column at 320px and add complexity with min-width media queries or container queries. Use fluid grids such as grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)) so cards reflow without a breakpoint per column count, and reserve breakpoints for structural changes (collapse the nav into a menu button under ~560px, move sidebars below content under ~900px). Make every touch target at least 44×44px on touch devices, avoid horizontal scrolling at 320px, and test at 320, 390, 768, 1024 and 1440 widths.',
};
