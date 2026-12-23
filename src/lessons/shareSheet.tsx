import { useState, type ReactNode } from 'react';
import { Check, Copy, Link, Mail, MessageCircle, Share } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Way = 'icons' | 'native';
type Laptop = 'nothing' | 'copy';

const BRANDS = ['W', 'X', 'f', 'P', 'in', 'R', 'T', 'S', 'M', 'Tb', 'V', 'Q'];

/** A flat viewing: an estate agent’s sign, a bare window with blinds, a radiator. */
function Viewing({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M40 200 h110 v120 h-110Z" fill="#F7F7F2" strokeWidth="4" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M44 ${212 + i * 12} h102`} fill="none" stroke="#C8C8C0" strokeWidth="3" />
          ))}
          <path d="M40 340 h110 v20 h-110Z" fill="#C8C8C0" strokeWidth="2" />
          <path d="M600 370 V230" fill="none" strokeWidth="5" />
          <path d="M600 240 h70" fill="none" strokeWidth="4" />
          <path d="M610 248 h56 v40 h-56Z" fill="#F5E642" strokeWidth="3" />
          <path d="M620 262 h36 M620 274 h24" fill="none" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function ShareSheetStage({ beat, done, showMe }: StageProps) {
  const [way, setWay] = useState<Way>('icons');
  const [laptop, setLaptop] = useState<Laptop>('nothing');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { way: () => setWay('native'), laptop: () => setLaptop('copy') });
  const waying = beat === 'way';
  const laptopping = beat === 'laptop';
  const icons = waying && way === 'icons';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Viewing>
        {laptopping ? (
          <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
            <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">roomly.example/flat/hackney-wick-2-bed</p>
            <div className="flex gap-2.5 p-3 text-[10px]">
              <span className="h-[70px] w-[90px] shrink-0 border-2 border-[#101010] bg-[#C8C8C0]" />
              <div className="flex flex-1 flex-col gap-1">
                <p className="m-0 text-[12px] font-semibold">2-bed flat, Hackney Wick</p>
                <p className="m-0 font-mono">£1,850 pcm · canal view</p>
                <div className="mt-auto flex flex-col items-start">
                  <span className="flex items-center gap-1 border-2 border-[#101010] px-2 py-0.5 font-semibold">
                    {laptop === 'copy' ? <Link aria-hidden="true" className="h-3 w-3" /> : <Share aria-hidden="true" className="h-3 w-3" />}
                    {laptop === 'copy' ? 'Copy link' : 'Share'}
                  </span>
                  {laptop === 'copy' && (
                    <span className="mt-1 flex items-center gap-1 whitespace-nowrap bg-[#101010] px-2 py-1 text-[#F7F7F2]">
                      <Check aria-hidden="true" className="h-3 w-3 text-[#F5E642]" />
                      Link copied
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
              {laptop === 'copy' ? 'Nothing to open on this laptop, so the button copies instead' : 'Clicked Share. Nothing happened.'}
            </p>
          </div>
        ) : (
          <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
            <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Roomly</p>
            <span className="mx-3 mt-2 block h-[84px] border-2 border-[#101010] bg-[#C8C8C0]" />
            <p className="m-0 mx-3 mt-1.5 text-[12px] font-semibold">2-bed flat, Hackney Wick</p>
            <p className="m-0 mx-3 font-mono text-[10px]">£1,850 pcm · canal view</p>
            {icons ? (
              <div className="mx-3 mt-2">
                <p className="m-0 text-[9px] font-semibold">Share on</p>
                <div className="mt-1 grid grid-cols-6 gap-1">
                  {BRANDS.map((b) => (
                    <span key={b} className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#101010] font-mono text-[8px] font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
                <p className="m-0 mt-1 font-mono text-[11px] leading-tight text-[#333333]">Twelve logos. Not the app she uses.</p>
              </div>
            ) : (
              <>
                <span className="mx-3 mt-2 flex items-center gap-1 self-start border-2 border-[#101010] px-2 py-0.5 text-[10px] font-semibold">
                  <Share aria-hidden="true" className="h-3 w-3" /> Share
                </span>
                <div className="absolute inset-x-0 bottom-0 rounded-t-[14px] border-t-2 border-[#101010] bg-[#E8E8E2] px-3 pb-3 pt-1.5 text-[9px] shadow-[0_-6px_0_rgba(16,16,16,0.15)]">
                  <span className="mx-auto block h-1 w-8 rounded-full bg-[#A5A59D]" />
                  <p className="m-0 mt-1.5 font-semibold">2-bed flat, Hackney Wick · roomly.example</p>
                  <div className="mt-2 flex gap-2.5">
                    {['Jas', 'Mum', 'Flat hunt'].map((p, i) => (
                      <span key={p} className="flex flex-col items-center gap-0.5">
                        <span className={`h-8 w-8 rounded-full border-2 border-[#101010] ${i === 0 ? 'bg-[#F5E642]' : 'bg-[#C8C8C0]'}`} />
                        {p}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-3 border-t border-[#C8C8C0] pt-2">
                    {(
                      [
                        [MessageCircle, 'Messages'],
                        [Mail, 'Mail'],
                        [Copy, 'Copy'],
                      ] as const
                    ).map(([I, l]) => (
                      <span key={l} className="flex flex-col items-center gap-0.5">
                        <I aria-hidden="true" className="h-4 w-4" />
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
        {named && <Tag className="absolute right-[30%] top-2">The phone’s own way to share</Tag>}
      </Viewing>
      {waying && (
        <Toggles<Way>
          label="Mirela wants to send this flat to Jas"
          options={[
            { id: 'icons', label: 'A row of app logos on the page' },
            { id: 'native', label: 'One button that opens her phone’s own list' },
          ]}
          value={way}
          onPick={(next) => {
            setWay(next);
            if (next === 'native') pass('native');
            else setHint('Twelve logos, and not the one she and Jas actually message on. She screenshots the page instead.');
          }}
        />
      )}
      {laptopping && (
        <Toggles<Laptop>
          label="On a laptop with no such list"
          options={[
            { id: 'nothing', label: 'The button does nothing' },
            { id: 'copy', label: 'It copies the link and says so' },
          ]}
          value={laptop}
          onPick={(next) => {
            setLaptop(next);
            if (next === 'copy') pass('copy');
            else setHint('She clicks Share at work. Nothing happens, so she assumes the site is broken.');
          }}
        />
      )}
      {(waying || laptopping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const shareSheetLesson: Lesson = {
  slug: 'share-sheet',
  Stage: ShareSheetStage,
  beats: [
    {
      id: 'way',
      step: 'Phone',
      kind: 'task',
      say: 'Mirela is flat hunting on her phone and finds a 2-bed by the canal. She wants Jas to see it before the viewing slots go.',
      detail: 'Decide how she sends it.',
      replies: {
        native: 'One Share button opens her phone’s own panel: Jas at the top, then her apps. Two taps and it’s in their chat.',
        shown: 'Handing sharing to the phone’s own panel shows the people and apps each person actually uses.',
      },
    },
    {
      id: 'laptop',
      step: 'Laptop',
      kind: 'task',
      say: 'Later she opens the same listing at work, on a laptop.',
      detail: 'Decide what the button does there.',
      replies: {
        copy: 'Where there’s no panel to open, the button copies the link and says “Link copied”. It always does something useful.',
        shown: 'Where the device can’t open its own sharing panel, fall back to copying the link, and confirm it.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is handing sharing to the device right?',
      options: [
        { label: 'Listings, articles, recipes, events: anything people pass on', reply: 'Yes. Let the device offer the right people and apps.' },
        { label: 'Posting to your own brand’s account', reply: 'That’s a link to follow you, not sharing.' },
        { label: 'Private pages behind a login', reply: 'The link won’t open for anyone else. Offer an invite instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a share sheet.',
    plain: 'The phone’s own sharing panel, opened by a single Share button, showing the person’s recent contacts and apps; on computers without one, the button copies the link instead.',
    alsoCalled: ['Native share', 'Share menu', 'Web Share'],
    seenIn: 'Share buttons on iPhone and Android in Airbnb, Rightmove, BBC News and Google Maps.',
  },
  prompt:
    'Replace the row of social icons with one Share button. On click, call navigator.share({ title, text, url }) when navigator.canShare exists; otherwise copy the URL with navigator.clipboard.writeText and show “Link copied” for 2 seconds. Ignore AbortError when the person closes the sheet, and use the platform share icon for each OS.',
};
