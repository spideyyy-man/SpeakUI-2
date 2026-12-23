import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Start = 'straight' | 'dip';

/** A sorting office corner: a pillar box, stacked parcels tied with string. */
function Sorting({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M60 370 V230 q0 -30 40 -30 q40 0 40 30 V370Z" fill="#333333" strokeWidth="3" />
          <path d="M60 236 h80" fill="none" stroke="#F5E642" strokeWidth="6" />
          <path d="M80 256 h40" fill="none" stroke="#F7F7F2" strokeWidth="5" />
          <path d="M54 370 h92 v-12 h-92Z" fill="#101010" strokeWidth="2" />
          {[
            [540, 300, 90, 70, '#C8C8C0'],
            [560, 250, 60, 50, '#F7F7F2'],
            [636, 320, 50, 50, '#F5E642'],
          ].map(([x, y, w, h, f]) => (
            <g key={String(x)}>
              <rect x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(f)} strokeWidth="2.5" />
              <path d={`M${Number(x) + Number(w) / 2} ${y} v${h} M${x} ${Number(y) + Number(h) / 2} h${w}`} fill="none" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function Curve({ back }: { back: number }) {
  const d = back * 0.45;
  const path = back ? `M10 40 H40 Q50 ${40 + d * 1.6} 62 ${40 + d} C100 40 130 26 190 6` : 'M10 40 H62 C100 40 130 26 190 6';
  return (
    <svg viewBox="0 0 200 60" className="block h-[50px] w-full" aria-hidden="true">
      <path d="M10 40 H190" fill="none" stroke="#A5A59D" strokeWidth="1" strokeDasharray="3 3" />
      <path d={path} fill="none" stroke="#101010" strokeWidth="2.5" strokeLinecap="round" />
      {back > 0 && <circle cx="56" cy={40 + d} r="4" fill="#F5E642" stroke="#101010" strokeWidth="1.5" />}
      <text x="190" y="56" textAnchor="end" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#333333">
        time →
      </text>
    </svg>
  );
}

function AnticipationStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [start, setStart] = useState<Start>('straight');
  const [pull, setPull] = useState(30);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { start: () => setStart('dip'), dip: () => setPull(8) });
  const starting = beat === 'start';
  const dipping = beat === 'dip';
  const straight = starting && start === 'straight';
  const back = straight ? 0 : dipping ? pull : 8;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Sorting>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">
            <span>Postbox</span>
            <span className="font-mono text-[9px] font-normal">To: Gran, Whitby</span>
          </p>
          <div className="relative h-[140px] overflow-hidden border-b border-[#C8C8C0]">
            <motion.div
              key={`${back}-${reducedMotion}`}
              className="absolute left-1/2 top-[16px] -ml-[85px] flex h-[106px] w-[170px] border-2 border-[#101010] bg-[#F7F7F2] shadow-[3px_3px_0_rgba(16,16,16,0.2)]"
              initial={{ x: 0 }}
              animate={reducedMotion ? { x: -back } : { x: back ? [0, 0, -back, 260] : [0, 0, 260] }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : back
                    ? { duration: 1.6, times: [0, 0.3, 0.5, 1], ease: ['linear', 'easeOut', 'easeIn'], repeat: Infinity, repeatDelay: 0.8 }
                    : { duration: 1.1, times: [0, 0.35, 1], ease: ['linear', 'easeIn'], repeat: Infinity, repeatDelay: 0.8 }
              }
            >
              <svg viewBox="0 0 80 100" className="h-full w-[80px] border-r border-[#C8C8C0]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <rect width="80" height="100" fill="#E8E8E2" />
                <circle cx="56" cy="26" r="10" fill="#F5E642" />
                <path d="M0 60 H80 V100 H0Z" fill="#A5A59D" />
                <path d="M0 66 q10 -4 20 0 t20 0 t20 0 t20 0" fill="none" stroke="#F7F7F2" strokeWidth="2" />
              </svg>
              <div className="flex flex-1 flex-col gap-1 p-2 text-[9px]">
                <span className="ml-auto h-5 w-4 border border-[#101010] bg-[#F5E642]" />
                <span>Wish you were here. Chips on the pier!</span>
                <span className="mt-auto font-mono">x Yasmin</span>
              </div>
            </motion.div>
          </div>
          <div className="px-3 pt-3">
            <span className="flex items-center justify-center gap-1.5 bg-[#F5E642] py-2 text-[11px] font-semibold">
              <Send aria-hidden="true" className="h-3.5 w-3.5" /> Send postcard
            </span>
            <p className="m-0 mt-3 font-mono text-[11px] leading-tight uppercase text-[#333333]">Where the card is, over time</p>
            <Curve back={back} />
          </div>
          <p className="m-0 mt-auto border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {straight
              ? 'Gone in a blink. Did it send?'
              : dipping && pull < 4
                ? 'The dip is too small to see'
                : dipping && pull > 12
                  ? 'Swings back so far it looks cancelled'
                  : 'A small dip back, then away. Clearly sent.'}
          </p>
          {named && <Tag className="absolute right-2 top-[42px]">Dips back, then goes</Tag>}
        </div>
      </Sorting>
      {starting && (
        <Toggles<Start>
          label="When Yasmin taps Send, the card"
          options={[
            { id: 'straight', label: 'Shoots straight off the screen' },
            { id: 'dip', label: 'Dips back a touch, then flies off' },
          ]}
          value={start}
          onPick={(next) => {
            setStart(next);
            if (next === 'dip') pass('dip');
            else setHint('It vanishes in a blink. Three testers tap Send again, and Gran gets three postcards.');
          }}
        />
      )}
      {dipping && (
        <Slider
          label="How far it dips back first"
          value={pull}
          min={0}
          max={40}
          step={2}
          readout={`${pull} px`}
          onChange={(v) => {
            setPull(v);
            if (v >= 4 && v <= 12) pass('gentle');
            else if (v < 4) setHint('So small nobody sees it. The card still seems to vanish.');
            else setHint('It swings back so far it looks like the send was cancelled.');
          }}
        />
      )}
      {(starting || dipping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const anticipationLesson: Lesson = {
  slug: 'anticipation',
  Stage: AnticipationStage,
  beats: [
    {
      id: 'start',
      step: 'Start',
      kind: 'task',
      say: 'Yasmin is designing a postcard app. When you tap Send, the card flies off the screen to the right.',
      detail: 'Decide how the card sets off.',
      replies: {
        dip: 'The card dips back a few pixels, then whooshes off. Eyes catch the movement, follow it out, and know it went.',
        shown: 'A small move the opposite way just before the main motion readies the eye, so the action reads clearly.',
      },
    },
    {
      id: 'dip',
      step: 'Dip',
      kind: 'task',
      say: 'Now set the size of that little move back.',
      detail: 'Noticeable, but not a second action.',
      replies: {
        gentle: 'A dip of a few pixels, over about a tenth of a second: just enough to read as “getting ready”, then it’s gone.',
        shown: 'Keep it small and quick, a few pixels and about a tenth of a second, so it prepares the move without becoming one.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a little move back before the main one help?',
      options: [
        { label: 'Sending, dismissing, launching: one big move people should notice', reply: 'Yes. It prepares the eye for the main movement.' },
        { label: 'Every hover and small toggle', reply: 'On tiny actions it makes the whole interface feel sluggish.' },
        { label: 'A loading spinner', reply: 'It has no single start; it just keeps going.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called anticipation.',
    plain: 'A small movement in the opposite direction just before the main one, like an arm drawing back before a throw, which prepares the eye and makes the motion read clearly.',
    alsoCalled: ['Wind-up', 'Anticipatory motion', 'Pull-back'],
    seenIn: 'Telegram’s paper plane, game menus, Apple’s app launch bounce, and Disney’s 12 principles of animation.',
  },
  prompt:
    'Add anticipation to the Send animation: on tap, move the card −8px on x over about 100ms with ease-out, then send it off-screen to the right over 350ms with ease-in (Framer Motion keyframes x: [0, -8, 400] with times [0, 0.2, 1]). Keep the dip to 4–12px, use it only on the main action, and jump straight to the end state when prefers-reduced-motion is set.',
};
