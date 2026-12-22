import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Ink = 'grey' | 'alpha';
type Off = 'same' | 'faded' | 'hidden';
const SURFACES = [
  { bg: '#F7F7F2', name: 'Paper' },
  { bg: '#F5E642', name: 'Signal' },
  { bg: '#E8E8E2', name: 'Stone' },
];
const PHOTO =
  'radial-gradient(circle at 72% 30%, #F7F7F2 0 12%, transparent 13%), radial-gradient(circle at 25% 80%, #F5E642 0 18%, transparent 19%), repeating-linear-gradient(115deg, #E8E8E2 0 14px, #A5A59D 14px 22px, #F7F7F2 22px 34px)';

function Labels({ ink, named }: { ink: Ink; named: boolean }) {
  return (
    <div className="relative w-full grid grid-cols-3 gap-2">
      {SURFACES.map((s) => (
        <div
          key={s.name}
          className="p-4 min-h-[112px] flex flex-col justify-between ring-1 ring-[#101010]/10 shadow-[0_8px_18px_-10px_rgba(16,16,16,0.5)]"
          style={{ background: s.bg, color: '#101010' }}
        >
          <p className="m-0 font-display text-[17px] font-bold">{s.name}</p>
          <p className="m-0 text-[12px] leading-snug" style={{ color: ink === 'alpha' ? 'rgba(16,16,16,0.62)' : '#A5A59D' }}>
            12 items · updated today
          </p>
        </div>
      ))}
      {named && <Tag className="absolute -top-3 right-2">Ink at 62%</Tag>}
    </div>
  );
}

function Poster({ shade, named }: { shade: number; named: boolean }) {
  return (
    <div className="relative w-full h-[230px] overflow-hidden" style={{ background: PHOTO }}>
      <span aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(to top, rgba(16,16,16,${shade / 100}) 0%, rgba(16,16,16,${(shade / 100) * 0.6}) 45%, transparent 80%)` }} />
      <div className="absolute left-5 right-5 bottom-5 text-[#F7F7F2]">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em]">Exhibition</p>
        <p className="m-0 font-display text-[26px] font-bold leading-tight">Light on the water</p>
        <p className="m-0 text-[13px]">Until 30 June · Hall 2</p>
      </div>
      {named && <Tag className="absolute right-3 top-3">Shade at {shade}%</Tag>}
    </div>
  );
}

function Checkout({ off, named }: { off: Off; named: boolean }) {
  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] p-5 flex flex-col gap-3 ring-1 ring-[#101010]/10 shadow-[0_10px_24px_-12px_rgba(16,16,16,0.5)]">
      <p className="m-0 flex items-center gap-2 text-[14px]">
        <span aria-hidden="true" className="w-4 h-4 border-2 border-[#101010]" />I agree to the hire terms
      </p>
      <div className="flex items-center gap-3 min-h-[44px]">
        {off !== 'hidden' && (
          <button
            type="button"
            aria-disabled="true"
            className="min-h-[44px] px-5 bg-[#101010] text-[#F7F7F2] text-sm font-semibold cursor-not-allowed"
            style={{ opacity: off === 'faded' ? 0.4 : 1 }}
          >
            Book the hall
          </button>
        )}
        <span className="text-[12px] text-[#333333]">Tick the box to continue</span>
      </div>
      {named && <Tag className="absolute right-3 -top-3">Unavailable at 40%</Tag>}
    </div>
  );
}

/** A designer's light table: glowing gridded glass, a sheet of tracing paper taped down, a loupe in the corner. */
function LightTable({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[680px] p-3 sm:p-4 rounded-[12px] bg-[#333333] shadow-[0_0_120px_-30px_rgba(247,247,242,0.45)]">
      <div
        className="relative overflow-hidden rounded-[4px] px-4 sm:px-12 pt-12 pb-10 flex justify-center"
        style={{
          background:
            'linear-gradient(90deg, rgba(165,165,157,0.28) 1px, transparent 1px) 0 0 / 20px 20px, linear-gradient(rgba(165,165,157,0.28) 1px, transparent 1px) 0 0 / 20px 20px, radial-gradient(ellipse at 50% 45%, #F7F7F2 30%, #E8E8E2 100%)',
        }}
      >
        <div aria-hidden="true">
          <span className="absolute left-[8%] right-[10%] top-[7%] bottom-[9%] -rotate-2 bg-[#F7F7F2]/55 ring-1 ring-[#A5A59D]/40" />
          <span className="absolute left-[6%] top-[5%] w-16 h-5 -rotate-12 bg-[#F5E642]/70" />
          <span className="absolute right-[8%] bottom-[7%] w-16 h-5 -rotate-6 bg-[#F5E642]/70" />
          <div className="absolute inset-x-0 top-0 h-5 flex items-start border-b border-[#101010]/30">
            {Array.from({ length: 40 }, (_, i) => (
              <span key={i} className="flex-1 border-l border-[#101010]/35" style={{ height: i % 5 ? 6 : 12 }} />
            ))}
          </div>
          <div className="hidden md:block absolute right-3 bottom-5 w-14 h-14">
            <span className="absolute inset-0 rounded-full border-[5px] border-[#101010] bg-[#F7F7F2]/25" />
            <span className="absolute -right-4 -bottom-2 w-8 h-2.5 rotate-45 rounded-full bg-[#101010]" />
          </div>
        </div>
        <div className="relative w-full max-w-[440px] flex flex-col items-center gap-6">{children}</div>
      </div>
    </div>
  );
}

function OpacityStage({ beat, done, showMe }: StageProps) {
  const [ink, setInk] = useState<Ink>('grey');
  const [shade, setShade] = useState(0);
  const [off, setOff] = useState<Off>('same');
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
    if (beat === 'ink') setInk('alpha');
    else if (beat === 'shade') setShade(55);
    else if (beat === 'off') setOff('faded');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-5">
      <LightTable>
        {(beat === 'ink' || named) && <Labels ink={named ? 'alpha' : ink} named={named} />}
        {(beat === 'shade' || named) && <Poster shade={named ? Math.min(Math.max(shade, 35), 75) : shade} named={named} />}
        {(beat === 'off' || named) && <Checkout off={named ? 'faded' : off} named={named} />}
      </LightTable>
      {beat === 'ink' && (
        <Toggles
          label="Small text colour"
          options={[
            { id: 'grey', label: 'Solid grey' },
            { id: 'alpha', label: 'See-through black' },
          ]}
          value={ink}
          onPick={(v) => {
            setInk(v);
            if (v === 'alpha') pass('ink', 'alpha');
            else setHint('Solid grey looks washed out on white and like dirt on the yellow.');
          }}
        />
      )}
      {beat === 'shade' && (
        <Slider
          label="Shade behind the words"
          value={shade}
          min={0}
          max={100}
          readout={`${shade}%`}
          onChange={(v) => {
            setShade(v);
            if (v < 35) setHint('The headline still breaks up over the bright parts of the photo.');
            else if (v > 75) setHint('The words read, but the photo has gone.');
            else pass('shade', 'shaded');
          }}
        />
      )}
      {beat === 'off' && (
        <Toggles
          label="While the box is unticked, the button"
          options={[
            { id: 'same', label: 'Looks normal' },
            { id: 'faded', label: 'Fades back' },
            { id: 'hidden', label: 'Disappears' },
          ]}
          value={off}
          onPick={(v) => {
            setOff(v);
            if (v === 'faded') pass('off', 'faded');
            else if (v === 'hidden') setHint('Now there’s no sign a button is coming, or what it will do.');
            else setHint('It looks just as pressable as any other button, so people press it and nothing happens.');
          }}
        />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const opacityLesson: Lesson = {
  slug: 'opacity-transparency',
  Stage: OpacityStage,
  beats: [
    {
      id: 'ink',
      step: 'Ink',
      kind: 'task',
      say: 'The small text looks wrong on one of these cards.',
      detail: 'Change the colour of the small text so it sits well on all three.',
      replies: {
        alpha: 'See-through black takes on a little of whatever is behind it, so it looks right on white, yellow and grey alike. One colour, every surface.',
        shown: 'See-through black takes on a little of each background, so one colour looks right on every surface.',
      },
    },
    {
      id: 'shade',
      step: 'Shade',
      kind: 'task',
      say: 'Can you read the headline on this poster?',
      detail: 'Darken the photo behind the words until they read clearly, without losing the photo.',
      replies: {
        shaded: 'A see-through dark layer behind the words evens out the bright and dark bits of the photo. Fading it towards the top keeps the rest of the picture.',
        shown: 'A see-through dark layer, fading towards the top, evens out the photo behind the words and keeps the rest of the picture.',
      },
    },
    {
      id: 'off',
      step: 'Unavailable',
      kind: 'task',
      say: 'You can’t book until you tick the box.',
      detail: 'Choose how the button looks while it can’t be used yet.',
      replies: {
        faded: 'Faded back, it’s clearly there but resting, and the line beside it says why. People know what’s coming and what to do first.',
        shown: 'Faded to about 40%: clearly there but resting, with a line beside it saying why.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called opacity.',
    plain:
      'How see-through something is. See-through ink adapts to any surface, a see-through dark layer (a scrim) makes words readable over photos, and fading a control back shows it can’t be used yet.',
    alsoCalled: ['Transparency', 'Alpha', 'Scrim', 'Overlay', 'Disabled state', 'Tinted alpha'],
    seenIn: 'Secondary text in Apple’s and Google’s apps, headlines over photos on Netflix and news sites, and every greyed-out button.',
  },
  prompt:
    'Use alpha instead of fixed greys for secondary text and dividers (e.g. rgba(16,16,16,0.62) on light surfaces, rgba(247,247,242,0.62) on dark) so they adapt to tinted backgrounds, and check each combination still reaches 4.5:1. Put text over images on a gradient scrim (linear-gradient to top from rgba(0,0,0,0.55) to transparent) rather than a flat overlay. Show unavailable controls at about 40% opacity with aria-disabled="true" and a visible reason nearby, instead of hiding them.',
};
