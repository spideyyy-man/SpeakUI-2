import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Welcome = 'packed' | 'airy';
const BODY = 288;
const ORDERS: Array<[string, string, string, number]> = [
  ['4821', 'Ana Sousa', 'Paid', 128],
  ['4820', 'Ravi Menon', 'Paid', 64.5],
  ['4819', 'Mei Lin', 'Refund', 22],
  ['4818', 'Tom Hart', 'Paid', 310],
  ['4817', 'Lea Brandt', 'Unpaid', 89.9],
  ['4816', 'Omar Haddad', 'Paid', 1240],
  ['4815', 'Sofia Ruiz', 'Paid', 45],
  ['4814', 'Kenji Mori', 'Unpaid', 132.75],
  ['4813', 'Nadia Petrov', 'Paid', 18.2],
  ['4812', 'Jonas Berg', 'Paid', 560],
  ['4811', 'Inês Lopes', 'Refund', 72],
  ['4810', 'Yusuf Kaya', 'Paid', 99],
];
const fits = (h: number) => Math.floor(BODY / h);

function Orders({ h, named }: { h: number; named: boolean }) {
  const roomy = h >= 60;
  const cols = 'grid grid-cols-[48px_minmax(0,1fr)_56px_76px] items-center gap-3 px-3';
  return (
    <div role="img" aria-label={`A list of orders showing ${fits(h)} of 40`} className="relative w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className={`${cols} h-8 border-b border-[#101010]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#333333]`}>
        <span>Order</span>
        <span>Customer</span>
        <span>Status</span>
        <span className="text-right">Total</span>
      </div>
      <div className="overflow-hidden" style={{ height: BODY }}>
        {ORDERS.map(([id, who, status, total]) => (
          <div key={id} className={`${cols} border-b border-[#101010]/10`} style={{ height: h }}>
            <span className="font-mono text-[12px] text-[#333333]">#{id}</span>
            <span className="min-w-0">
              <span className={`block truncate font-semibold ${roomy ? 'text-[15px]' : 'text-[13px]'}`}>{who}</span>
              {roomy && <span className="block text-[12px] text-[#333333]">2 items · today</span>}
            </span>
            <span className={`justify-self-start px-1.5 text-[11px] font-semibold border ${status === 'Paid' ? 'border-[#101010]/25' : 'border-[#101010] bg-[#F5E642]'}`}>{status}</span>
            <span className={`text-right tabular-nums ${roomy ? 'text-[15px]' : 'text-[13px]'}`}>€{total.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p className="m-0 h-9 px-3 flex items-center border-t border-[#101010]/20 text-[12px] text-[#333333]">
        Showing {fits(h)} of 40 orders
      </p>
      {named && <Tag className="absolute right-3 bottom-2">Daily list: tight</Tag>}
    </div>
  );
}

function Start({ mode, named }: { mode: Welcome; named: boolean }) {
  return (
    <div className="relative w-full h-[230px] overflow-hidden bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      {mode === 'packed' ? (
        <div className="p-3 text-[11px] leading-tight">
          <p className="m-0 text-[14px] font-bold">Welcome to Ledgerly! Here’s everything you can do:</p>
          <ul className="m-0 mt-2 p-0 list-none grid grid-cols-2 gap-x-3 gap-y-1">
            {['Send invoices', 'Take payments', 'Run payroll', 'File VAT returns', 'Track time off', 'Export reports', 'Connect your bank', 'Invite your team'].map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-1">
            {['Create invoice', 'Connect bank', 'Invite team', 'Take the tour'].map((b, i) => (
              <span key={b} className={`px-2 py-1 border border-[#101010] font-semibold ${i === 0 ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                {b}
              </span>
            ))}
          </div>
          <p className="m-0 mt-2 text-[#333333]">Tip: press Ctrl K to jump anywhere. New: payroll for contractors. Read the changelog, join a webinar or chat with us.</p>
        </div>
      ) : (
        <div className="h-full px-8 flex flex-col items-center justify-center text-center">
          <p className="m-0 font-display text-[26px] font-bold leading-tight">Send your first bill</p>
          <p className="m-0 mt-2 text-[14px] text-[#333333]">It takes about two minutes. Everything else can wait.</p>
          <span className="mt-5 inline-flex items-center h-11 px-5 bg-[#101010] text-[#F7F7F2] text-[14px] font-semibold">Create an invoice</span>
        </div>
      )}
      {named && <Tag className="absolute right-3 top-3">First visit: roomy</Tag>}
    </div>
  );
}

const PARCELS: Array<[number, number]> = [
  [64, 46], [92, 70], [44, 44], [72, 54], [52, 38], [86, 64], [48, 48], [70, 40], [58, 58],
];

/** The shop's packing station: racking full of parcels behind, the bench in front with tape and the label printer. */
function PackingStation({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#141413] px-3 sm:px-10 pt-10 flex flex-col items-center">
      <div aria-hidden="true" className="absolute inset-0">
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="absolute inset-x-0 h-[110px] flex items-end gap-3 px-4 border-b-4 border-[#333333]" style={{ top: 24 + r * 140 }}>
            {PARCELS.map(([w, h], i) => {
              const [pw, ph] = PARCELS[(i + r * 4) % PARCELS.length]!;
              return <span key={i} className="shrink-0 bg-[#A5A59D]/20 border-t-[3px] border-[#A5A59D]/25" style={{ width: (w + pw) / 2, height: (h + ph) / 2 }} />;
            })}
          </div>
        ))}
      </div>
      <div className="relative w-full max-w-[440px] flex flex-col gap-6">{children}</div>
      <div aria-hidden="true" className="relative mt-10 -mx-3 sm:-mx-10 self-stretch h-14 bg-[#262623] border-t-2 border-[#333333]">
        <span className="hidden sm:flex absolute left-[7%] -top-7 w-14 h-14 rounded-full bg-[#F5E642] items-center justify-center">
          <span className="w-6 h-6 rounded-full bg-[#262623]" />
        </span>
        <span className="hidden sm:block absolute right-[5%] -top-10 w-20 h-10 rounded-t-[6px] bg-[#E8E8E2]">
          <span className="absolute left-3 right-3 top-2 h-1.5 bg-[#101010]" />
          <span className="absolute left-4 -top-5 w-12 h-6 bg-[#F7F7F2] bg-[repeating-linear-gradient(90deg,#101010_0_1px,transparent_1px_3px)] bg-[length:70%_50%] bg-no-repeat bg-center" />
        </span>
      </div>
    </div>
  );
}

function DensityStage({ beat, done, showMe }: StageProps) {
  const [h, setH] = useState(72);
  const [mode, setMode] = useState<Welcome>('packed');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'rule';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'rows') setH(40);
    else if (beat === 'welcome') setMode('airy');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <PackingStation>
        {(beat === 'rows' || settled) && <Orders h={settled ? 40 : h} named={named} />}
        {(beat === 'welcome' || settled) && <Start mode={settled ? 'airy' : mode} named={named} />}
      </PackingStation>
      {beat === 'rows' && (
        <Slider
          label="Row height"
          value={h}
          min={24}
          max={88}
          step={4}
          readout={`${h} px`}
          onChange={(v) => {
            setH(v);
            if (v < 32) setHint('Rows touch now: easy to read across into the wrong order.');
            else if (v > 44) setHint(`Only ${fits(v)} orders on screen. You’d scroll all morning.`);
            else pass('rows', 'tight', `${fits(v)} on screen.`);
          }}
        />
      )}
      {beat === 'welcome' && (
        <Toggles
          label="The welcome page shows"
          options={[
            { id: 'packed', label: 'Everything at once' },
            { id: 'airy', label: 'One idea, with room' },
          ]}
          value={mode}
          onPick={(v) => {
            setMode(v);
            if (v === 'airy') pass('welcome', 'airy');
            else setHint('Everything shouts at once. A newcomer can’t tell where to start.');
          }}
        />
      )}
      {(beat === 'rows' || beat === 'welcome') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const densityLesson: Lesson = {
  slug: 'content-density-balance',
  Stage: DensityStage,
  beats: [
    {
      id: 'rows',
      step: 'Rows',
      kind: 'task',
      say: 'You check 40 orders every morning. This list shows four at a time.',
      detail: 'Set the row height so you can scan more without misreading.',
      replies: {
        tight: 'Short rows, one line each, numbers lined up on the right: your eye runs down the list instead of your thumb.',
        shown: 'Rows about 40 px tall, one line each, numbers lined up: your eye runs down the list instead of your thumb.',
      },
    },
    {
      id: 'welcome',
      step: 'Welcome',
      kind: 'task',
      say: 'Same app, but this is someone’s very first visit.',
      detail: 'Choose what the welcome page shows.',
      replies: {
        airy: 'One idea and one button, with room around them. A newcomer knows what to do first; the rest can come later.',
        shown: 'One idea and one button, with room around them: a newcomer knows what to do first.',
      },
    },
    {
      id: 'rule',
      step: 'Rule',
      kind: 'choice',
      say: 'So how much should one screen hold?',
      options: [
        { label: 'It depends on who’s looking, and how often', reply: 'Yes. Daily tools for people who know them can be tight; first visits and learning need room.' },
        { label: 'As much as fits', reply: 'Great for a list you check daily, tiring on a first visit. It depends on who’s looking.' },
        { label: 'Always plenty of space', reply: 'Lovely on a welcome page, slow on a list you scan every morning. It depends on who’s looking.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called content density.',
    plain:
      'How much one screen holds. Tools people use all day can be tight, with short rows and lined-up numbers, so they scan more at once. First visits and learning pages need room, one idea at a time. It’s a dial you set for who’s looking.',
    alsoCalled: ['Information density', 'Compact mode', 'Comfortable mode', 'Scannability', 'Data density'],
    seenIn: 'The Compact and Comfortable settings in Gmail, Linear’s tight issue lists, and Stripe’s dashboard tables beside its roomy home page.',
  },
  prompt:
    'Set density per screen, not globally. For data-heavy views people use daily (tables, inboxes, admin lists), use 36–44px rows, 13–14px text, one line per row, tabular-nums for right-aligned figures and inline status badges, and offer a Compact/Comfortable toggle stored per user. For onboarding, empty states and marketing or learning pages, use low density: one heading, one sentence and one primary action per view with generous spacing. Never go below ~32px rows on pointer devices or 44px touch targets on touch screens.',
};
