import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Table = 'prop' | 'even';
type Prose = 'even' | 'prop';

const RESULTS = [
  ['1', 'Aisha Khan', '31:11'],
  ['2', 'Tom Reeve', '33:48'],
  ['3', 'Jo Wade', '34:07'],
  ['4', 'Sam Ellis', '37:10'],
  ['5', 'Lena Brook', '41:11'],
  ['6', 'Ade Okoro', '48:09'],
] as const;

/** Digits drawn at the font's own widths, or each in an equal-width cell. */
function Num({ s, even, mark = false }: { s: string; even: boolean; mark?: boolean }) {
  const colon = (i: number) => (
    <span key={i} className={mark ? 'bg-[#F5E642]' : ''}>
      :
    </span>
  );
  if (!even) return <>{[...s].map((ch, i) => (ch === ':' ? colon(i) : <span key={i}>{ch}</span>))}</>;
  return (
    <>
      {[...s].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="inline-block w-[0.62em] text-center">
            {ch}
          </span>
        ) : ch === ':' ? (
          colon(i)
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

/** A fun-run finish: an inflatable arch with flags, cones, a stack of water bottles. */
function Finish({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 384 H700" stroke="#F7F7F2" strokeWidth="4" strokeDasharray="20 14" />
        <g {...ink}>
          <path d="M20 370 V220 q0 -30 30 -30 h0 M150 370 V220 q0 -30 -30 -30" fill="none" stroke="#F5E642" strokeWidth="26" />
          <path d="M20 370 V220 q0 -30 30 -30 h70 q30 0 30 30 V370" fill="none" strokeWidth="3" />
          <path d="M44 198 h82 v22 h-82Z" fill="#101010" strokeWidth="2" />
          <text x="85" y="214" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="700" fill="#F5E642" stroke="none">FINISH</text>
          {[560, 600, 640].map((x) => (
            <path key={x} d={`M${x} 370 l10 -28 l10 28Z`} fill="#F5E642" strokeWidth="2" />
          ))}
          {[0, 1, 2].map((r) =>
            Array.from({ length: 3 - r }, (_, c) => <rect key={`${r}-${c}`} x={570 + c * 16 + r * 8} y={330 - r * 26 - 30} width="12" height="26" rx="3" fill="#F7F7F2" strokeWidth="1.5" />),
          )}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[210px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function TabularFiguresStage({ beat, done, showMe }: StageProps) {
  const [table, setTable] = useState<Table>('prop');
  const [prose, setProse] = useState<Prose>('even');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { table: () => setTable('even'), prose: () => setProse('prop') });
  const tabling = beat === 'table';
  const prosing = beat === 'prose';
  const evenTable = !tabling || table === 'even';
  const evenProse = prosing && prose === 'even';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Finish>
        <div className="relative mx-auto max-w-[280px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between bg-[#101010] px-3 py-1.5 text-[11px] font-semibold text-[#F7F7F2]">
            <span>Ilkley 10k · results</span>
            <span className="font-mono text-[#F5E642]">LIVE</span>
          </p>
          <table className="w-full border-collapse font-display text-[15px]">
            <tbody>
              {RESULTS.map(([pos, who, time]) => (
                <tr key={who} className="border-b border-[#C8C8C0]">
                  <td className="w-6 py-1 pl-3 text-[11px] font-semibold">{pos}</td>
                  <td className="py-1 text-[12px]">{who}</td>
                  <td className="py-1 pr-3 text-right font-bold">
                    <Num s={time} even={evenTable} mark />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!tabling && (
            <p className="m-0 border-t-2 border-[#101010] px-3 py-2 font-display text-[13px] leading-snug">
              <Num s="111" even={evenProse} /> runners finished under the hour, the fastest in <Num s="31:11" even={evenProse} />.
            </p>
          )}
          {named && <Tag className="absolute right-2 -top-3">Equal-width digits, in columns</Tag>}
        </div>
      </Finish>
      {tabling && (
        <Toggles<Table>
          label="The finish times are right-aligned"
          options={[
            { id: 'prop', label: 'Digits as wide as the font draws them' },
            { id: 'even', label: 'Every digit the same width' },
          ]}
          value={table}
          onPick={(next) => {
            setTable(next);
            if (next === 'even') pass('even');
            else setHint('41:11 looks shorter than 48:09, and the colons wander. Runners scanning the column misread who was faster.');
          }}
        />
      )}
      {prosing && (
        <Toggles<Prose>
          label="In the sentence below the table"
          options={[
            { id: 'even', label: 'Same-width digits here too' },
            { id: 'prop', label: 'Digits at their natural widths' },
          ]}
          value={prose}
          onPick={(next) => {
            setProse(next);
            if (next === 'prop') pass('prop');
            else setHint('“1 1 1 runners”: the narrow 1s sit in wide cells, and the number looks like a typo.');
          }}
        />
      )}
      {(tabling || prosing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const tabularFiguresLesson: Lesson = {
  slug: 'tabular-figures',
  Stage: TabularFiguresStage,
  beats: [
    {
      id: 'table',
      step: 'Table',
      kind: 'task',
      say: 'Fatima is putting the Ilkley 10k results up on the big screen at the finish. Runners crowd round to compare times.',
      detail: 'Decide how the digits in the time column are spaced.',
      replies: {
        even: 'Every digit takes the same width, so the colons line up and 41:11 sits exactly under 37:10. Faster times really look smaller.',
        shown: 'Giving every digit the same width lines numbers up in columns, so they can be compared by eye.',
      },
    },
    {
      id: 'prose',
      step: 'Prose',
      kind: 'task',
      say: 'Under the table, a sentence sums up the race.',
      detail: 'Decide how the digits inside the sentence are spaced.',
      replies: {
        prop: 'Natural widths in the sentence: “111 runners” reads as one word again. Equal widths are for columns, not prose.',
        shown: 'Inside running text, digits at their natural widths read better; keep equal widths for tables, prices and clocks.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do same-width digits matter most?',
      options: [
        { label: 'Tables, prices, timers and scores that line up or change', reply: 'Yes. Columns align, and ticking numbers stop wobbling.' },
        { label: 'Numbers inside a sentence', reply: 'There, natural widths read more smoothly.' },
        { label: 'A big year on a poster', reply: 'Spacing a few large digits by eye looks better than equal cells.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are tabular figures.',
    plain: 'Digits that all take the same width, so numbers line up in columns and ticking counters don’t wobble. Most fonts can switch them on.',
    alsoCalled: ['Tabular numbers', 'Monospaced digits', 'Fixed-width numerals'],
    seenIn: 'Bank statements, sports results, flight boards, stopwatches and the numbers in Stripe and Linear.',
  },
  prompt:
    'Use tabular figures wherever numbers line up or change: add font-variant-numeric: tabular-nums (Tailwind tabular-nums) to table cells, prices, timers and counters, and right-align numeric columns so the digits stack. Keep proportional figures in body text, and check the font actually has a tnum feature.',
};
