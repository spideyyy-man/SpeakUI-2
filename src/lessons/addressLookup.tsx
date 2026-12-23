import { useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Find = 'fields' | 'lookup';
type Missing = 'stuck' | 'manual';

const FIELDS = ['House number or name', 'Street', 'Town', 'County', 'Postcode'];
const FOUND = ['10 Orchard Rise, Leeds', '11 Orchard Rise, Leeds', '12 Orchard Rise, Leeds', '15 Orchard Rise, Leeds'];

/** A new-build hallway: stacked moving boxes, a rolled rug, a bare bulb. */
function Boxes({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {([
            [30, 300, 80, 70],
            [40, 240, 64, 60],
            [118, 320, 56, 50],
            [540, 290, 90, 80],
            [556, 230, 70, 60],
          ] as const).map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={i === 3 ? '#F5E642' : '#C8C8C0'} strokeWidth="3" />
              <path d={`M${x + w / 2} ${y} v${h / 3}`} fill="none" stroke="#F7F7F2" strokeWidth="6" />
            </g>
          ))}
          <path d="M644 370 v-90 a14 14 0 0 1 28 0 v90Z" fill="#333333" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function AddressLookupStage({ beat, done, showMe }: StageProps) {
  const [find, setFind] = useState<Find>('fields');
  const [missing, setMissing] = useState<Missing>('stuck');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { find: () => setFind('lookup'), missing: () => setMissing('manual') });
  const finding = beat === 'find';
  const missingBeat = beat === 'missing';
  const fields = finding && find === 'fields';
  const stuck = missingBeat && missing === 'stuck';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Boxes>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Snooze &amp; Co · Checkout</p>
          <div className="flex flex-1 flex-col px-3 py-2 text-[10px]">
            <p className="m-0 font-display text-[14px] font-bold">Where should we deliver?</p>
            {fields ? (
              <div className="mt-1.5 flex flex-col gap-1.5">
                {FIELDS.map((f) => (
                  <label key={f} className="block">
                    <span className="font-semibold">{f}</span>
                    <span className="mt-0.5 block h-6 border-2 border-[#101010]" />
                  </label>
                ))}
              </div>
            ) : (
              <>
                <p className="m-0 mt-1.5 font-semibold">Postcode</p>
                <div className="mt-0.5 flex gap-1">
                  <span className="flex h-7 flex-1 items-center border-2 border-[#101010] px-1.5 font-mono text-[11px]">LS6 4PL</span>
                  <span className="flex items-center gap-1 bg-[#101010] px-2 font-semibold text-[#F7F7F2]">
                    <Search aria-hidden="true" className="h-3 w-3" />
                    Find
                  </span>
                </div>
                <p className="m-0 mt-2 font-mono text-[9px] text-[#333333]">{FOUND.length} addresses found</p>
                <ul className="m-0 mt-1 list-none border-2 border-[#101010] p-0">
                  {FOUND.map((a, i) => (
                    <li key={a} className={`border-b border-[#C8C8C0] px-2 py-1.5 last:border-b-0 ${finding && i === 2 ? 'bg-[#F5E642] font-semibold' : ''}`}>
                      {a}
                    </li>
                  ))}
                </ul>
                {missingBeat || named ? (
                  stuck ? (
                    <p className="m-0 mt-2 font-mono text-[11px] leading-tight text-[#333333]">Plot 14 isn’t in the list. No other way in.</p>
                  ) : (
                    <p className="m-0 mt-2 font-semibold underline">Can’t see it? Type the address yourself</p>
                  )
                ) : (
                  <p className="m-0 mt-2 font-mono text-[11px] leading-tight text-[#333333]">One tap fills in the street, town and county.</p>
                )}
              </>
            )}
            <p className="m-0 mt-auto bg-[#101010] py-2 text-center text-[11px] font-semibold text-[#F7F7F2]">Continue to payment</p>
          </div>
          {named && <Tag className="absolute right-2 top-[58px]">Postcode in, pick your door</Tag>}
        </div>
      </Boxes>
      {finding && (
        <Toggles<Find>
          label="Dilys enters her address"
          options={[
            { id: 'fields', label: 'In five empty boxes' },
            { id: 'lookup', label: 'Postcode, then pick from a list' },
          ]}
          value={find}
          onPick={(next) => {
            setFind(next);
            if (next === 'lookup') pass('lookup');
            else setHint('Five boxes on a phone keyboard. She spells the street wrong, and the van goes to the wrong Orchard Rise.');
          }}
        />
      )}
      {missingBeat && (
        <Toggles<Missing>
          label="Her address isn’t in the list"
          options={[
            { id: 'stuck', label: 'The list is the only way' },
            { id: 'manual', label: 'A link to type it in herself' },
          ]}
          value={missing}
          onPick={(next) => {
            setMissing(next);
            if (next === 'manual') pass('manual');
            else setHint('Plot 14 is too new for the list. With no other way in, she can’t buy the bed at all.');
          }}
        />
      )}
      {(finding || missingBeat) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const addressLookupLesson: Lesson = {
  slug: 'address-lookup',
  Stage: AddressLookupStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'Dilys is buying a bed on her phone, sitting on a box in her new house. She needs it delivered.',
      detail: 'Decide how she gives her address.',
      replies: {
        lookup: 'She types her postcode and taps Find. A short list of the houses on her street appears; one tap fills in everything, spelled right.',
        shown: 'Asking for the postcode, then offering the matching addresses to pick from, is faster than typing and gets the spelling right.',
      },
    },
    {
      id: 'missing',
      step: 'Missing',
      kind: 'task',
      say: 'But her house is so new it isn’t in the list yet.',
      detail: 'Decide what she can do.',
      replies: {
        manual: '“Can’t see it? Type the address yourself” opens the ordinary boxes, with the street and town already filled in from the postcode.',
        shown: 'Always offer a way to type the address by hand. Lists of addresses are never complete.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does finding an address from a postcode help most?',
      options: [
        { label: 'Checkouts, sign-ups and delivery forms in one country', reply: 'Yes. Fewer typos and failed deliveries.' },
        { label: 'A form people fill in from all over the world', reply: 'Formats differ; use a search that knows each country, or plain fields.' },
        { label: 'Asking just for a town', reply: 'One box is enough.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an address lookup.',
    plain: 'Typing a postcode and picking your address from a list of matches, instead of filling in every line, with a link to enter it by hand if it’s missing.',
    alsoCalled: ['Postcode lookup', 'Address finder', 'Address autocomplete'],
    seenIn: 'Checkouts at John Lewis, Argos and Ocado, Royal Mail, and most UK and Dutch delivery forms.',
  },
  prompt:
    'Replace the address fields at checkout with an address lookup: a postcode input and Find button that calls our address API and lists matching addresses (max 50, scrollable) as radio options. Picking one fills the hidden fields and shows them for review. Always show “Can’t see it? Type the address yourself”, which reveals the full fields pre-filled with what we know.',
};
