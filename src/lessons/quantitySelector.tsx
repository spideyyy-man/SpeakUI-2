import { useState, type ReactNode } from 'react';
import { ChevronDown, Minus, Plus, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Control = 'type' | 'list' | 'pair';
type Limit = 'silent' | 'cap';

const PRICE = 2.4;
const LEFT = 14;
const euro = (n: number) => `€${n.toFixed(2)}`;

/** A market stall: striped awning, a chalkboard, trays of buns on the counter. */
function Stall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${i * 70} 0 h70 v46 q-35 20 -70 0Z`} fill={i % 2 ? '#F7F7F2' : '#F5E642'} stroke="#101010" strokeWidth="3" />
        ))}
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 140 h90 v120 h-90Z" fill="#333333" strokeWidth="5" />
          <path d="M40 300 l20 -40 M90 300 l-20 -40" fill="none" strokeWidth="4" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${600 + (i % 2) * 40} ${300 - Math.floor(i / 2) * 26} q20 -26 40 0Z`} fill="#F5E642" strokeWidth="2.5" />
          ))}
          <path d="M586 360 v-60 h108 v60" fill="none" strokeWidth="3" />
        </g>
        <text x="65" y="175" textAnchor="middle" className="font-mono" fontSize="14" fill="#F7F7F2">
          BUNS
        </text>
        <text x="65" y="200" textAnchor="middle" className="font-mono" fontSize="14" fill="#F5E642">
          €2.40
        </text>
      </svg>
      <div className="relative p-3 sm:px-[130px] sm:pt-[74px] sm:pb-[90px]">{children}</div>
    </div>
  );
}

function Pair({ value, capped = false }: { value: number; capped?: boolean }) {
  return (
    <span className="inline-flex items-stretch border-2 border-[#101010]">
      <span className="flex w-9 items-center justify-center border-r-2 border-[#101010]">
        <Minus aria-hidden="true" className="h-4 w-4" />
      </span>
      <span className="flex w-12 items-center justify-center font-mono text-base font-semibold">{value}</span>
      <span className={`flex w-9 items-center justify-center border-l-2 border-[#101010] ${capped ? 'bg-[#E8E8E2] text-[#A5A59D]' : 'bg-[#101010] text-[#F7F7F2]'}`}>
        <Plus aria-hidden="true" className="h-4 w-4" />
      </span>
    </span>
  );
}

function QuantitySelectorStage({ beat, done, showMe }: StageProps) {
  const [control, setControl] = useState<Control>('type');
  const [limit, setLimit] = useState<Limit>('silent');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { control: () => setControl('pair'), limit: () => setLimit('cap') });
  const picking = beat === 'control';
  const limiting = beat === 'limit';
  const how: Control = picking ? control : 'pair';
  const capped = !picking && (!limiting || limit === 'cap');
  const count = picking ? 12 : capped ? LEFT : 20;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Stall>
        <div className="relative mx-auto max-w-[340px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[11px]">rosesbakery.example/order</p>
          <div className="px-3 py-3">
            <p className="m-0 font-display font-bold text-lg leading-tight">Cinnamon buns</p>
            <p className="m-0 text-xs">{euro(PRICE)} each · baked this morning</p>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="relative">
                {how === 'type' && (
                  <span className="flex h-9 w-20 items-center border-2 border-[#101010] px-2 font-mono text-base">
                    12<span className="ml-px inline-block h-5 w-0.5 bg-[#101010]" />
                  </span>
                )}
                {how === 'list' && (
                  <>
                    <span className="flex h-9 w-24 items-center justify-between border-2 border-[#101010] px-2 font-mono text-base">
                      12 <ChevronDown aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <ul className="absolute z-10 left-0 top-full m-0 mt-0.5 w-24 list-none border-2 border-[#101010] bg-[#F7F7F2] p-0 font-mono text-xs">
                      {[9, 10, 11, 12, 13, 14].map((n) => (
                        <li key={n} className={`px-2 py-0.5 ${n === 12 ? 'bg-[#F5E642]' : ''}`}>
                          {n}
                        </li>
                      ))}
                      <li className="px-2 py-0.5 text-[#333333]">… 100</li>
                    </ul>
                  </>
                )}
                {how === 'pair' && <Pair value={count} capped={capped} />}
              </div>
              <p className="m-0 text-right text-xs">
                {count} × {euro(PRICE)}
                <span className="block font-display font-bold text-lg">{euro(count * PRICE)}</span>
              </p>
            </div>
            {capped && <p className="m-0 mt-2 text-xs font-semibold">Only {LEFT} left today</p>}
            {limiting && !capped && (
              <p className="m-0 mt-2 flex items-start gap-1 border-2 border-[#101010] px-2 py-1 text-xs">
                <X aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0" /> At checkout: sorry, we only have {LEFT}. Please start again.
              </p>
            )}
            <span className="mt-3 block bg-[#101010] text-[#F7F7F2] py-2 text-center text-xs font-semibold">Add to order</span>
          </div>
          {named && <Tag className="absolute right-3 -top-3">One tap per bun, with a limit</Tag>}
        </div>
      </Stall>
      {picking && (
        <Toggles<Control>
          label="Changing how many"
          options={[
            { id: 'type', label: 'A box to type in' },
            { id: 'list', label: 'A list from 1 to 100' },
            { id: 'pair', label: 'A − and a + either side' },
          ]}
          value={control}
          onPick={(next) => {
            setControl(next);
            if (next === 'pair') pass('pair');
            else if (next === 'list') setHint('One more bun means opening a list of a hundred numbers and finding 13.');
            else setHint('On a phone: tap the tiny box, wait for the keyboard, delete 12, type 13, close the keyboard.');
          }}
        />
      )}
      {limiting && (
        <Toggles<Limit>
          label="When the + passes 14"
          options={[
            { id: 'silent', label: 'It keeps counting' },
            { id: 'cap', label: 'It stops, and says why' },
          ]}
          value={limit}
          onPick={(next) => {
            setLimit(next);
            if (next === 'cap') pass('cap');
            else setHint('Twenty buns, a name, a card number… and only then the news that there are fourteen.');
          }}
        />
      )}
      {(picking || limiting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const quantitySelectorLesson: Lesson = {
  slug: 'quantity-selector',
  Stage: QuantitySelectorStage,
  beats: [
    {
      id: 'control',
      step: 'Count',
      kind: 'task',
      say: 'Rose’s bakery takes orders online. Tom is buying buns for the office and keeps changing his mind: 12, then 13, then 12.',
      detail: 'Choose how he changes the number.',
      replies: {
        pair: 'One tap on + for 13, one tap on − for 12. Big targets, no keyboard, and the total updates as he taps.',
        shown: 'A − and a + either side of the number change it one at a time, with no keyboard and no list.',
      },
    },
    {
      id: 'limit',
      step: 'Limit',
      kind: 'task',
      say: 'Only fourteen buns are left today. Tom taps + a few more times.',
      detail: 'Decide what happens when he reaches the last bun.',
      replies: {
        cap: 'The + greys out at 14 and a line says “Only 14 left today”. Tom knows before he pays, not after.',
        shown: 'Stopping at the limit and saying why tells people at once, instead of at checkout.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a number with − and + fit best?',
      options: [
        { label: 'Small counts changed by one or two', reply: 'Yes. Buns in a basket, guests in a booking, portions in a recipe.' },
        { label: 'A price like 1,249.50', reply: 'That would take a thousand taps. Let people type it.' },
        { label: 'Picking a year of birth', reply: 'Too many steps from any starting point. Typing or a list works better.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a quantity selector.',
    plain: 'A number with a − button and a + button either side, for small counts changed one at a time. It stops at the limits and says why.',
    alsoCalled: ['Quantity stepper', 'Spin button', 'Plus-minus counter'],
    seenIn: 'Shopping baskets in most online shops, guest counts on Airbnb, and serving sizes in recipe apps.',
  },
  prompt:
    'Build a quantity selector: a number between a − and a + button, each at least 44px, with the number also editable by typing. Clamp it between 1 and the stock left, disable the button at each limit and show why (“Only 14 left today”), update the line total as it changes, and use role="spinbutton" with aria-valuemin, aria-valuemax and aria-valuenow so arrow keys work.',
};
