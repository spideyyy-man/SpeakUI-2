import { useState, type ReactNode } from 'react';
import { Check, Globe } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Label = 'flags' | 'names';
type Stay = 'home' | 'same';

const FLAGS = [
  ['#101010', '#F5E642', '#333333'],
  ['#333333', '#F7F7F2', '#A5A59D'],
  ['#A5A59D', '#F7F7F2', '#333333'],
  ['#F5E642', '#101010', '#F5E642'],
  ['#333333', '#F5E642', '#333333'],
  ['#C8C8C0', '#101010', '#C8C8C0'],
] as const;

const NAMES = [
  ['Deutsch', 'de'],
  ['Français', 'fr'],
  ['Italiano', 'it'],
  ['English', 'en'],
  ['Português', 'pt'],
] as const;

/** A station concourse: a departures board, a clock, a wheeled suitcase. */
function Concourse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M30 200 h150 v70 h-150Z" fill="#101010" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M42 ${216 + i * 18} h50 M110 ${216 + i * 18} h24`} fill="none" stroke={i === 0 ? '#F5E642' : '#A5A59D'} strokeWidth="4" />
          ))}
          <path d="M105 270 V370" fill="none" strokeWidth="4" />
          <path d="M560 370 v-90 h60 v90Z" fill="#F5E642" strokeWidth="3" />
          <path d="M576 280 v-30 h28 v30" fill="none" strokeWidth="3" />
          <path d="M572 300 h36 M572 340 h36" fill="none" strokeWidth="2" />
          <circle cx="570" cy="374" r="6" fill="#333333" strokeWidth="2" />
          <circle cx="610" cy="374" r="6" fill="#333333" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function LanguageSwitcherStage({ beat, done, showMe }: StageProps) {
  const [label, setLabel] = useState<Label>('flags');
  const [stay, setStay] = useState<Stay>('home');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { label: () => setLabel('names'), stay: () => setStay('same') });
  const labelling = beat === 'label';
  const staying = beat === 'stay';
  const flags = labelling && label === 'flags';
  const menu = labelling || named;
  const pt = !labelling;
  const home = staying && stay === 'home';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Concourse>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 pb-1.5 pt-3">
            <span className="font-display text-[13px] font-bold">Alpenbahn</span>
            <span className={`flex items-center gap-1 border-2 border-[#101010] px-1.5 py-0.5 font-mono text-[9px] ${menu ? 'bg-[#F5E642]' : ''}`}>
              <Globe aria-hidden="true" className="h-3 w-3" /> {pt ? 'PT' : 'DE'}
            </span>
          </p>
          <div className="relative flex-1 px-3 py-3 text-[10px]">
            {home ? (
              <>
                <p className="m-0 font-display text-[16px] font-bold">Bem-vindo à Alpenbahn</p>
                <span className="mt-2 block h-[80px] border-2 border-[#101010] bg-[#C8C8C0]" />
                <p className="m-0 mt-2 text-[#333333]">Comboios panorâmicos pelos Alpes suíços.</p>
              </>
            ) : (
              <>
                <p className="m-0 font-mono text-[9px] text-[#333333]">{pt ? 'Horário' : 'Fahrplan'}</p>
                <p className="m-0 font-display text-[16px] font-bold">{pt ? 'Zurique' : 'Zürich'} → Zermatt</p>
                {[
                  ['08:02', '11:13'],
                  ['09:02', '12:13'],
                  ['10:02', '13:13'],
                ].map(([a, b]) => (
                  <p key={a} className="m-0 mt-1.5 flex justify-between border-b border-[#C8C8C0] py-1 font-mono">
                    <span>
                      {a} → {b}
                    </span>
                    <span className="text-[#333333]">{pt ? 'mudança em Visp' : 'umsteigen in Visp'}</span>
                  </p>
                ))}
              </>
            )}
            {menu && (
              <div className="absolute right-2 top-0 w-[150px] border-2 border-[#101010] bg-[#F7F7F2] p-1.5 shadow-[3px_3px_0_rgba(16,16,16,0.25)]">
                {flags ? (
                  <div className="grid grid-cols-3 gap-1.5 p-1">
                    {FLAGS.map((f, i) => (
                      <span key={i} className="flex h-[26px] flex-col border border-[#101010]">
                        {f.map((c, j) => (
                          <span key={j} className="flex-1" style={{ background: c }} />
                        ))}
                      </span>
                    ))}
                  </div>
                ) : (
                  NAMES.map(([n, code]) => (
                    <p key={code} lang={code} className={`m-0 flex items-center justify-between px-1.5 py-1 ${code === 'pt' ? 'bg-[#F5E642] font-semibold' : ''}`}>
                      {n}
                      {code === (pt ? 'pt' : 'de') && <Check aria-hidden="true" className="h-3 w-3" />}
                    </p>
                  ))
                )}
              </div>
            )}
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {flags ? 'Which flag means Portuguese?' : home ? 'Dropped on the home page. Where was Zermatt?' : pt ? 'Same timetable, now in Portuguese' : 'Português, spelled the way he reads it'}
          </p>
          {named && <Tag className="absolute left-2 bottom-11">Languages named in themselves</Tag>}
        </div>
      </Concourse>
      {labelling && (
        <Toggles<Label>
          label="The list of languages shows"
          options={[
            { id: 'flags', label: 'A grid of country flags' },
            { id: 'names', label: 'Each language written in its own words' },
          ]}
          value={label}
          onPick={(next) => {
            setLabel(next);
            if (next === 'names') pass('names');
            else setHint('Switzerland alone speaks four languages. Is Portuguese Portugal’s flag or Brazil’s? He gives up and uses a translation app.');
          }}
        />
      )}
      {staying && (
        <Toggles<Stay>
          label="After he picks Português, he lands"
          options={[
            { id: 'home', label: 'On the home page, now in Portuguese' },
            { id: 'same', label: 'On the same timetable, now in Portuguese' },
          ]}
          value={stay}
          onPick={(next) => {
            setStay(next);
            if (next === 'same') pass('same');
            else setHint('He’s dropped on the home page and has to search for Zurich to Zermatt all over again.');
          }}
        />
      )}
      {(labelling || staying) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const languageSwitcherLesson: Lesson = {
  slug: 'language-switcher',
  Stage: LanguageSwitcherStage,
  beats: [
    {
      id: 'label',
      step: 'Label',
      kind: 'task',
      say: 'Hugo is from Lisbon, on a work trip to Zurich. The Swiss rail site guessed where he was and opened in German.',
      detail: 'Decide how the list of languages is shown.',
      replies: {
        names: '“Português” sits in the list, spelled the way Hugo reads it. He finds it in a second, even with the rest of the page in German.',
        shown: 'List each language in its own name, like Deutsch or Português, not as flags. Flags are countries, not languages.',
      },
    },
    {
      id: 'stay',
      step: 'Stay',
      kind: 'task',
      say: 'He picks Português while looking at the Zermatt timetable.',
      detail: 'Decide where he ends up.',
      replies: {
        same: 'The Zermatt timetable reloads in Portuguese: same journey, same times. He carries on planning.',
        shown: 'Change the language in place: keep people on the same page, and remember their choice.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should people choose the site’s language?',
      options: [
        { label: 'In the header of any site with visitors who read different languages', reply: 'Yes. Easy to find, even on a page you can’t read.' },
        { label: 'Nowhere: just guess from their location', reply: 'Location isn’t language. Always let people choose.' },
        { label: 'Only at the very bottom of the footer', reply: 'People who can’t read the page won’t scroll that far to find it.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a language switcher.',
    plain: 'A control, usually in the header, that lists each language in its own name and changes the site’s language while keeping you on the same page.',
    alsoCalled: ['Language picker', 'Locale selector', 'Language menu'],
    seenIn: 'SBB, IKEA, Wikipedia, Airbnb and the European Union’s websites.',
  },
  prompt:
    'Add a language switcher to the header: a button with a globe icon and the current language code that opens a list of languages written in their own names (Deutsch, Français, Italiano, English, Português), each with a lang attribute. Switching keeps the user on the equivalent page (/de/fahrplan → /pt/horario), saves the choice in a cookie, and never forces a redirect by location.',
};
