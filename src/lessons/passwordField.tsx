import { useState, type ReactNode } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Peek = 'twice' | 'plain' | 'eye';
type Rules = 'after' | 'live';

const DOTS = '••••••••••••••••';

function Box({ label, children, end }: { label: string; children: ReactNode; end?: ReactNode }) {
  return (
    <div className="mt-2">
      <span className="block text-[11px] font-semibold">{label}</span>
      <span className="mt-0.5 flex items-center gap-1 border-2 border-[#101010] bg-[#F7F7F2] px-2 py-1.5 text-[13px] min-h-[34px]">
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {end}
      </span>
    </div>
  );
}

const Show = ({ open }: { open: boolean }) => (
  <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-semibold">
    {open ? <EyeOff aria-hidden="true" className="w-4 h-4" /> : <Eye aria-hidden="true" className="w-4 h-4" />}
    {open ? 'Hide' : 'Show'}
  </span>
);

/** Elm Lane allotments: the picket gate, bean poles, a shed and one tall sunflower. */
function Allotment({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V420 H0Z" fill="#A5A59D" />
        <path d="M0 360 q60 -8 120 0 t120 0 M480 372 q60 -8 120 0 t100 0" fill="none" stroke="#333333" strokeWidth="2" />
        <g {...ink}>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${14 + i * 22} 340 V262 l8 -10 l8 10 V340Z`} fill="#F7F7F2" />
          ))}
          <path d="M0 282 H214 M0 316 H214" fill="none" strokeWidth="4" />
          <path d="M470 340 L500 170 L530 340 M490 340 L500 170 L510 340" fill="none" strokeWidth="3" />
          {[200, 230, 260, 290, 318].map((ly, i) => (
            <ellipse key={ly} cx={i % 2 ? 486 : 514} cy={ly} rx="10" ry="6" fill="#E8E8E2" />
          ))}
          <path d="M500 250 v18 M488 300 v16" fill="none" stroke="#F5E642" strokeWidth="4" />
          <path d="M582 340 V238 l52 -34 l52 34 V340Z" fill="#333333" />
          <path d="M616 340 V280 h36 V340Z" fill="#1C1C1A" />
          <path d="M248 340 V196" fill="none" strokeWidth="3" />
          <circle cx="248" cy="186" r="18" fill="#F5E642" />
          <circle cx="248" cy="186" r="7" fill="#333333" />
          <path d="M248 268 q-20 -14 -26 2 q14 6 26 -2Z" fill="#E8E8E2" />
        </g>
      </svg>
      <div className="relative p-3 sm:py-8">{children}</div>
    </div>
  );
}

function PasswordFieldStage({ beat, done, showMe }: StageProps) {
  const [peek, setPeek] = useState<Peek>('twice');
  const [rules, setRules] = useState<Rules>('after');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { peek: () => setPeek('eye'), rules: () => setRules('live') });
  const peeking = beat === 'peek';
  const ruling = beat === 'rules';
  const shownRules: Rules = ruling ? rules : 'live';

  let field: ReactNode;
  if (peeking && peek === 'twice') {
    field = (
      <>
        <Box label="Password">{DOTS}</Box>
        <Box label="Type it again">{DOTS.slice(1)}</Box>
        <p className="m-0 mt-1.5 flex items-center gap-1 text-[11px] font-semibold">
          <X aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
          These don’t match. Which one is wrong?
        </p>
      </>
    );
  } else if (peeking && peek === 'plain') {
    field = (
      <Box label="Password">
        <span className="font-mono">runnerbeans4evre</span>
      </Box>
    );
  } else if (peeking) {
    field = (
      <Box label="Password" end={<Show open />}>
        <span className="font-mono">
          runnerbeans4<span className="bg-[#F5E642]">evre</span>
        </span>
      </Box>
    );
  } else {
    field = (
      <>
        <Box label="Password" end={<Show open={false} />}>
          {DOTS}
        </Box>
        {shownRules === 'after' ? (
          <p className="m-0 mt-2 flex items-start gap-1 bg-[#101010] text-[#F5E642] text-[11px] font-semibold px-2 py-1.5">
            <X aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
            Password does not meet requirements.
          </p>
        ) : (
          <ul className="m-0 mt-2 p-0 list-none flex flex-col gap-1 text-[11px]">
            {['12 or more characters (16 so far)', 'Not a common one like “letmein1”', 'Not your name'].map((rule) => (
              <li key={rule} className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#101010] bg-[#F5E642]">
                  <Check aria-hidden="true" className="w-3 h-3" />
                </span>
                {rule}
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Allotment>
        <div className="relative mx-auto w-[250px] sm:w-[270px] rounded-[24px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010] px-3 pt-4 pb-4">
          <p className="m-0 font-display font-bold text-base leading-tight">Join Elm Lane Allotments</p>
          <Box label="Name">Ada</Box>
          {field}
          <span className="mt-3 block bg-[#101010] text-[#F7F7F2] text-center text-sm font-semibold py-2">Join</span>
          {named && <Tag className="absolute right-3 -top-3">Hidden, with a peek</Tag>}
        </div>
      </Allotment>
      {peeking && (
        <Toggles<Peek>
          label="So Ada can check what she typed"
          options={[
            { id: 'twice', label: 'Type it twice' },
            { id: 'plain', label: 'Always show it' },
            { id: 'eye', label: 'A button to show it' },
          ]}
          value={peek}
          onPick={(next) => {
            setPeek(next);
            if (next === 'eye') pass('eye');
            else if (next === 'plain') setHint('Readable, but so it is for the man reading over her shoulder.');
            else setHint('Two hidden boxes, two chances for the same slip, and no way to see which one is wrong.');
          }}
        />
      )}
      {ruling && (
        <Toggles<Rules>
          label="When Ada learns the rules"
          options={[
            { id: 'after', label: 'After pressing Join' },
            { id: 'live', label: 'Under the box, ticked off while typing' },
          ]}
          value={rules}
          onPick={(next) => {
            setRules(next);
            if (next === 'live') pass('live');
            else setHint('A vague no after the work is done. Which rule? Ada starts guessing.');
          }}
        />
      )}
      {(peeking || ruling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const passwordFieldLesson: Lesson = {
  slug: 'password-field',
  Stage: PasswordFieldStage,
  beats: [
    {
      id: 'peek',
      step: 'Check',
      kind: 'task',
      say: 'Ada is joining the allotment on a bumpy bus. She isn’t sure what her thumbs typed.',
      detail: 'Give her a way to check what she typed, without showing it to the whole bus.',
      replies: {
        eye: 'One tap shows it. Ada spots “evre”, fixes it, and hides it again before her stop.',
        shown: 'A button to show it lets Ada check her typing when she chooses, then hide it again.',
      },
    },
    {
      id: 'rules',
      step: 'Rules',
      kind: 'task',
      say: 'The allotment only accepts long ones. Ada finds out after pressing Join.',
      detail: 'Choose when the rules should appear.',
      replies: {
        live: 'The rules sit right under the box and tick off as she types. No guessing, no second try.',
        shown: 'Listing the rules under the box and ticking them off while typing means nobody has to guess.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a hidden box with a button to show it belong?',
      options: [
        { label: 'Anywhere people type a secret', reply: 'Yes. Signing up, signing in, changing it later: hidden by default, one tap to check.' },
        { label: 'A search box', reply: 'Nothing secret there. Hiding it would only hide typos.' },
        { label: 'An address form', reply: 'Addresses aren’t secret, and people need to see them to check them.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a password field.',
    plain: 'The box where people type a secret. It hides what you type, has a button to show it, and lists its rules while you type.',
    alsoCalled: ['Password input', 'Show password toggle', 'Secure text field'],
    seenIn: 'Every sign-up and sign-in page, from your bank to your email.',
  },
  prompt:
    'Build a password field: input type="password" with a visible label and autocomplete="new-password", plus a show/hide button inside the field (eye icon, aria-label "Show password", aria-pressed) that switches the type without losing focus or cursor position. List the rules under the field before typing (12+ characters, not a common password) and tick each off live. Don’t make people type it twice, never block paste, and work with password managers.',
};
