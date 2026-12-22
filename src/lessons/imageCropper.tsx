import { useState, type ReactNode } from 'react';
import { Move } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Frame = 'corners' | 'auto' | 'fixed';

/** Ada's photo: a person in a park, standing a little left of centre. */
function Portrait() {
  return (
    <svg viewBox="0 0 200 150" className="block h-full w-full" aria-hidden="true">
      <rect width="200" height="150" fill="#E8E8E2" />
      <path d="M0 110 Q60 96 120 108 T200 100 V150 H0Z" fill="#A5A59D" />
      <circle cx="160" cy="40" r="22" fill="#C8C8C0" />
      <path d="M150 150 v-60 M150 96 l-14 -10 M150 106 l12 -12" stroke="#333333" strokeWidth="5" fill="none" />
      <path d="M60 150 q0 -44 28 -50 h24 q28 6 28 50Z" fill="#333333" stroke="#101010" strokeWidth="2" />
      <circle cx="100" cy="66" r="24" fill="#F7F7F2" stroke="#101010" strokeWidth="2.5" />
      <path d="M76 62 q2 -28 24 -28 q24 0 24 28 q-10 -12 -24 -12 q-14 0 -24 12Z" fill="#101010" />
      <circle cx="91" cy="68" r="2.5" fill="#101010" />
      <circle cx="109" cy="68" r="2.5" fill="#101010" />
      <path d="M93 78 q7 6 14 0" fill="none" stroke="#101010" strokeWidth="2" />
    </svg>
  );
}

/** A library front desk: shelves behind, a card printer, a stamp. */
function Library({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        {[60, 130, 200].map((sy) => (
          <g key={sy}>
            <path d={`M0 ${sy} H700`} stroke="#A5A59D" strokeWidth="5" />
            {Array.from({ length: 34 }, (_, i) => (
              <rect key={i} x={6 + i * 20.4} y={sy - 40 + (i % 4) * 3} width="14" height={40 - (i % 4) * 3} fill={i % 5 === 0 ? '#333333' : '#E8E8E2'} />
            ))}
          </g>
        ))}
        <path d="M0 330 H700 V440 H0Z" fill="#333333" />
        <g {...ink}>
          <path d="M560 330 v-40 h100 v40Z M576 290 v-10 h68 v10Z" fill="#E8E8E2" strokeWidth="3" />
          <path d="M590 300 h40 v8 h-40Z" fill="#F5E642" strokeWidth="2" />
          <path d="M60 330 v-16 h30 v16Z M66 314 v-14 h18 v14Z" fill="#F7F7F2" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-[70px] sm:pb-[100px]">{children}</div>
    </div>
  );
}

function ImageCropperStage({ beat, done, showMe }: StageProps) {
  const [frame, setFrame] = useState<Frame>('corners');
  const [zoom, setZoom] = useState(100);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { frame: () => setFrame('fixed'), zoom: () => setZoom(160) });
  const framing = beat === 'frame';
  const zooming = beat === 'zoom';
  const how: Frame = framing ? frame : 'fixed';
  const z = framing ? 160 : zooming ? zoom : 160;
  // Keep the face (at 50%, 44% of the photo) in the middle of the circle as it zooms.
  const scale = z / 100;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Library>
        <div className="relative mx-auto max-w-[360px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Library card · your photo</p>
          <div className="relative mx-3 mt-3 aspect-[4/3] overflow-hidden border-2 border-[#101010] bg-[#E8E8E2]">
            {how === 'auto' ? (
              <span className="absolute inset-0" style={{ transform: 'scale(2.4)', transformOrigin: '78% 64%' }}>
                <Portrait />
              </span>
            ) : (
              <span className="absolute inset-0" style={{ transform: how === 'fixed' ? `scale(${scale})` : undefined, transformOrigin: '50% 44%' }}>
                <Portrait />
              </span>
            )}
            {how === 'fixed' && (
              <>
                <span aria-hidden="true" className="absolute left-1/2 top-[44%] h-[62%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_200px_rgba(16,16,16,0.55)] ring-2 ring-[#F7F7F2]" />
                <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 bg-[#101010] text-[#F7F7F2] px-1.5 py-0.5 text-[10px]">
                  <Move aria-hidden="true" className="h-3 w-3" /> Drag the photo
                </span>
              </>
            )}
            {how === 'corners' && (
              <span aria-hidden="true" className="absolute left-[38%] top-[8%] h-[84%] w-[22%] border-2 border-dashed border-[#101010]">
                {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((c) => (
                  <span key={c} className={`absolute h-2 w-2 bg-[#F5E642] ring-1 ring-[#101010] ${c}`} />
                ))}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 px-3 py-3">
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#101010]">
              <span className="absolute left-[-28px] top-[-10px] h-[77px] w-[103px]" style={{ transform: how === 'auto' ? 'scale(2.4)' : `scale(${scale})`, transformOrigin: how === 'auto' ? '78% 64%' : '50% 44%' }}>
                <Portrait />
              </span>
            </span>
            <span className="text-[11px] leading-tight">
              <span className="block font-semibold">Ada Mensah</span>
              Card 2207 4410
            </span>
          </div>
          {named && <Tag className="absolute right-3 -top-3">Frame still, photo moves</Tag>}
        </div>
      </Library>
      {framing && (
        <Toggles<Frame>
          label="Choosing what’s in the photo"
          options={[
            { id: 'corners', label: 'Drag four corners' },
            { id: 'auto', label: 'The app picks for you' },
            { id: 'fixed', label: 'A still circle, drag the photo under it' },
          ]}
          value={frame}
          onPick={(next) => {
            setFrame(next);
            if (next === 'fixed') pass('fixed');
            else if (next === 'auto') setHint('The app guessed. The card now shows a tree and half a shoulder.');
            else setHint('Ada drags a corner and gets a tall thin strip. The card needs a circle.');
          }}
        />
      )}
      {zooming && (
        <Slider
          label="Zoom"
          value={zoom}
          min={100}
          max={300}
          step={10}
          readout={`${zoom}%`}
          onChange={(next) => {
            setZoom(next);
            if (next >= 140 && next <= 200) pass('face');
            else if (next > 200) setHint('So close that her forehead and chin are cut off.');
            else setHint('A small face in a lot of park. At card size she could be anyone.');
          }}
        />
      )}
      {(framing || zooming) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const imageCropperLesson: Lesson = {
  slug: 'image-cropper',
  Stage: ImageCropperStage,
  beats: [
    {
      id: 'frame',
      step: 'Frame',
      kind: 'task',
      say: 'Ada uploads a photo from the park for her new library card. The card shows a small round picture.',
      detail: 'Choose how she picks the part of the photo that goes on the card.',
      replies: {
        fixed: 'The circle stays still, the right shape already, and she drags the photo under it until her face sits inside.',
        shown: 'A still frame in the final shape, with the photo dragged underneath, means whatever is inside is exactly what the card shows.',
      },
    },
    {
      id: 'zoom',
      step: 'Zoom',
      kind: 'task',
      say: 'Her face is small in the photo. Use the zoom.',
      detail: 'Fill the circle with her face, without cutting it off.',
      replies: {
        face: 'Head and shoulders fill the circle. Recognisable at the size of a stamp.',
        shown: 'Zooming until the head and shoulders fill the frame keeps the face recognisable when small.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where should people choose the crop themselves?',
      options: [
        { label: 'Profile photos and covers in a fixed shape', reply: 'Yes. Avatars, ID cards, cover images: the shape is fixed, so let people place what goes in it.' },
        { label: 'Every photo in a chat', reply: 'Chat photos are sent as they are. A crop step there would only slow people down.' },
        { label: 'Scanned documents', reply: 'Those need edge detection that squares the page, not a round frame.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an image cropper.',
    plain: 'A tool for choosing which part of a photo is kept: a still frame in the final shape, a photo you drag and zoom beneath it, and a live preview.',
    alsoCalled: ['Crop tool', 'Photo cropper', 'Avatar cropper'],
    seenIn: 'Setting a profile photo on WhatsApp, LinkedIn, Slack and Google, and cover images on Facebook.',
  },
  prompt:
    'Build an image cropper for profile photos: show the uploaded image under a fixed circular frame with the outside dimmed, let people drag the image (pointer and arrow keys) and zoom it with a slider from 100% to 300%, never letting the image leave gaps inside the frame. Show a live preview at the real avatar size, and export a 512×512 square crop with canvas on Save.',
};
