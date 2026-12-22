import { useState, type ReactNode } from 'react';
import { Send, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Paste = 'bare' | 'card';
type Remove = 'locked' | 'dismiss';

/** Fells: two peaks, a cairn, a stile and a wooden signpost. */
function Fells({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g {...ink}>
          <path d="M0 330 L120 150 L200 250 L300 120 L420 300 L520 180 L700 330 V440 H0Z" fill="#A5A59D" strokeWidth="3" />
          <path d="M280 150 l20 -30 l20 30" fill="#F7F7F2" strokeWidth="2" />
          <path d="M0 380 Q350 340 700 380 V440 H0Z" fill="#C8C8C0" strokeWidth="3" />
          <path d="M60 400 v-70 M40 340 h44 l8 8 l-8 8 h-44Z" fill="#F5E642" strokeWidth="3" />
          <path d="M620 400 l-14 -6 l4 -14 l-12 -10 l10 -14 l16 2 l12 12 l-2 16 l10 10Z" fill="#333333" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function LinkPreviewStage({ beat, done, showMe }: StageProps) {
  const [paste, setPaste] = useState<Paste>('bare');
  const [remove, setRemove] = useState<Remove>('locked');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { paste: () => setPaste('card'), remove: () => setRemove('dismiss') });
  const pasting = beat === 'paste';
  const removing = beat === 'remove';
  const card = !pasting || paste === 'card';
  const cross = !pasting && (!removing || remove === 'dismiss');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Fells>
        <div className="relative mx-auto max-w-[320px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Fell Walkers · Saturday</p>
          <div className="px-3 py-2.5 text-[11px] leading-snug">
            <p className="m-0">
              <span className="block font-semibold">Freya</span>
              Here’s the route for Saturday, meet 8am at the car park:
            </p>
            {card ? (
              <div className="relative mt-1.5 flex border-2 border-[#101010] bg-[#E8E8E2]">
                <svg viewBox="0 0 60 60" className="h-[62px] w-[62px] shrink-0 border-r-2 border-[#101010]" aria-hidden="true">
                  <rect width="60" height="60" fill="#C8C8C0" />
                  <path d="M0 48 L18 22 L28 34 L40 14 L60 48 V60 H0Z" fill="#333333" />
                  <path d="M36 20 l4 -6 l4 6" fill="#F7F7F2" />
                  <circle cx="48" cy="12" r="5" fill="#F5E642" />
                </svg>
                <span className="min-w-0 px-2 py-1.5">
                  <span className="block truncate font-semibold">Scafell Pike by the Corridor Route</span>
                  <span className="block">7.5 km · 5 hours · steep, rocky</span>
                  <span className="block font-mono text-[10px] text-[#333333]">trailnotes.example</span>
                </span>
                {cross && (
                  <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#101010] bg-[#F7F7F2]">
                    <X aria-hidden="true" className="h-3 w-3" />
                  </span>
                )}
              </div>
            ) : (
              <p className="m-0 mt-1 break-all font-mono text-[10px] underline">https://trailnotes.example/routes/lake-district/scafell-pike-corridor-route-from-seathwaite?ref=share&amp;utm_source=app</p>
            )}
            {removing && (
              <p className="m-0 mt-2 font-mono text-[10px] text-[#333333]">{remove === 'locked' ? 'Pub booking link → a huge card for the pub’s home page' : 'Pub link sent plain, card removed'}</p>
            )}
          </div>
          <p className="m-0 flex items-center justify-between border-t-2 border-[#101010] px-3 py-1.5 text-[11px]">
            <span>Message Fell Walkers</span>
            <Send aria-hidden="true" className="h-3.5 w-3.5" />
          </p>
          {named && <Tag className="absolute right-2 top-1">Title, picture, site, and a ×</Tag>}
        </div>
      </Fells>
      {pasting && (
        <Toggles<Paste>
          label="Freya pastes the route’s link"
          options={[
            { id: 'bare', label: 'The address, as it is' },
            { id: 'card', label: 'A small card: picture, title, site' },
          ]}
          value={paste}
          onPick={(next) => {
            setPaste(next);
            if (next === 'card') pass('card');
            else setHint('Two lines of letters and question marks. Nobody can tell it’s a route, or which mountain, without opening it.');
          }}
        />
      )}
      {removing && (
        <Toggles<Remove>
          label="Next she pastes the pub’s booking link, just for the time"
          options={[
            { id: 'locked', label: 'The card always goes with it' },
            { id: 'dismiss', label: 'A small × removes the card first' },
          ]}
          value={remove}
          onPick={(next) => {
            setRemove(next);
            if (next === 'dismiss') pass('dismiss');
            else setHint('A giant photo of a pint fills the chat, and the 8am meeting point scrolls out of sight.');
          }}
        />
      )}
      {(pasting || removing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const linkPreviewLesson: Lesson = {
  slug: 'link-preview',
  Stage: LinkPreviewStage,
  beats: [
    {
      id: 'paste',
      step: 'Paste',
      kind: 'task',
      say: 'Freya organises a walking group. She pastes the link to Saturday’s route into the group chat.',
      detail: 'Decide what appears with the link.',
      replies: {
        card: 'A small card with a photo, the route’s title, its length, and the site’s name. Everyone knows what they’re in for before they tap.',
        shown: 'A small card with the page’s picture, title and site tells people where a link goes before they open it.',
      },
    },
    {
      id: 'remove',
      step: 'Remove',
      kind: 'task',
      say: 'Next she pastes the pub’s booking link, only so people can see the time.',
      detail: 'Decide whether she can drop the card.',
      replies: {
        dismiss: 'A small × on the card before sending. The link goes plain, and the chat stays tidy.',
        shown: 'A way to remove the card before sending keeps people in charge of what the message looks like.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should a pasted link turn into a card?',
      options: [
        { label: 'Chats, posts and comments', reply: 'Yes. People see what’s behind a link before they decide to open it.' },
        { label: 'Inside a paragraph of a long article', reply: 'A card in the middle of a sentence breaks the reading. Keep inline links plain.' },
        { label: 'A password reset email', reply: 'Plain links people can check matter more there than pictures.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a link preview.',
    plain: 'A small card that appears when a link is shared, with the page’s picture, title, description and site name, so people know where it goes. Good ones can be removed before sending.',
    alsoCalled: ['Link unfurl', 'Rich link', 'Open Graph card'],
    seenIn: 'WhatsApp, Slack, iMessage, LinkedIn and X when a link is pasted.',
  },
  prompt:
    'Add link previews to the chat composer: when a message contains a URL, fetch its Open Graph tags server-side (title, description, image, site name) with a 3-second timeout, and show a compact card under the text with a small × to remove it before sending. Cache previews by URL, fall back to a plain link on failure, and never fetch private-network addresses.',
};
