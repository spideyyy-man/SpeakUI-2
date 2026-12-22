import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Shape = 'flat' | 'nested';
type Found = 'search' | 'path';

interface Node {
  name: string;
  kids?: Node[];
}
const SEEDS: Node[] = [
  { name: 'Ferns', kids: [{ name: 'Forest', kids: [{ name: 'Lady fern' }, { name: 'Male fern' }] }, { name: 'Wetland', kids: [{ name: 'Royal fern' }] }] },
  { name: 'Grasses', kids: [{ name: 'Meadow', kids: [{ name: 'Quaking grass' }] }] },
  { name: 'Orchids', kids: [{ name: 'Alpine', kids: [{ name: 'Vanilla orchid' }] }] },
];

/** A seed vault inside a mountain: a frosted tunnel, and the cabinet of drawers. */
function Vault({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 360" preserveAspectRatio="none" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 V140 Q350 -120 700 140 V360Z" fill="#333333" />
        <path d="M60 360 V170 Q350 -50 640 170 V360Z" fill="none" stroke="#A5A59D" strokeWidth="2" strokeDasharray="3 12" />
        <path d="M24 360 V150 Q350 -90 676 150 V360" fill="none" stroke="#C8C8C0" strokeWidth="3" strokeDasharray="2 18" />
      </svg>
      <div className="relative flex items-stretch justify-center gap-4 p-3 sm:py-8">
        <svg viewBox="0 0 130 250" className="hidden sm:block w-[130px]" aria-hidden="true">
          <g {...ink}>
            <rect x="2" y="2" width="126" height="246" fill="#C8C8C0" />
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r}>
                <rect x="10" y={10 + r * 47} width="110" height="40" fill={r === 0 ? '#F5E642' : '#E8E8E2'} />
                <rect x="46" y={18 + r * 47} width="38" height="10" fill="#F7F7F2" />
                <path d={`M56 ${40 + r * 47} h18`} strokeWidth="4" />
              </g>
            ))}
          </g>
        </svg>
        <div className="relative w-full sm:w-[400px] border-2 border-[#101010] bg-[#F7F7F2] text-[#101010]">{children}</div>
      </div>
    </div>
  );
}

function TreeViewStage({ beat, done, showMe }: StageProps) {
  const [shape, setShape] = useState<Shape>('flat');
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<Found>('search');
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      find: () => {
        setShape('nested');
        setOpen(['Ferns', 'Wetland']);
      },
      where: () => setFound('path'),
    }
  );
  const finding = beat === 'find';
  const look: Shape = finding ? shape : 'nested';
  const opened = finding ? open : beat === 'where' && found === 'search' ? [] : ['Ferns', 'Wetland'];

  const press = (node: Node) => {
    const next = open.includes(node.name) ? open.filter((n) => n !== node.name) : [...open, node.name];
    setOpen(next);
    if (next.includes('Ferns') && next.includes('Wetland')) pass('found');
    else if (node.name === 'Ferns' && next.includes('Ferns')) setHint('Good, ferns. Royal fern grows in wet ground.');
    else if (next.includes(node.name)) setHint(node.name === 'Forest' ? 'Those grow under trees. Royal fern likes wet ground.' : `No ferns under ${node.name.toLowerCase()}.`);
    else setHint('');
  };

  const row = (node: Node, depth: number): ReactNode => {
    const isOpen = opened.includes(node.name);
    const target = node.name === 'Royal fern';
    const inside = (
      <>
        {node.kids ? <ChevronRight aria-hidden="true" className={`w-4 h-4 shrink-0 ${isOpen ? 'rotate-90' : ''}`} /> : <span aria-hidden="true" className="w-4 shrink-0 h-0.5 bg-[#A5A59D]" />}
        <span className={node.kids ? 'font-semibold' : ''}>{node.name}</span>
      </>
    );
    const look = `flex items-center gap-2 w-full min-h-[40px] pr-3 text-left text-[15px] ${target ? 'bg-[#F5E642] font-semibold' : ''}`;
    return (
      <li key={node.name}>
        {node.kids && finding ? (
          <button type="button" aria-expanded={isOpen} onClick={() => press(node)} className={`${look} min-h-[44px] hover:bg-[#E8E8E2]`} style={{ paddingLeft: 12 + depth * 22 }}>
            {inside}
          </button>
        ) : (
          <span className={look} style={{ paddingLeft: 12 + depth * 22 }}>
            {inside}
          </span>
        )}
        {node.kids && isOpen && <ul className="m-0 p-0 list-none">{node.kids.map((k) => row(k, depth + 1))}</ul>}
      </li>
    );
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Vault>
        <p className="m-0 flex items-center justify-between px-3 h-11 border-b-2 border-[#101010] bg-[#E8E8E2] text-sm font-semibold">
          <span className="font-display font-bold text-base">Seed vault</span>
          {beat === 'where' ? <span className="border-2 border-[#101010] bg-[#F7F7F2] px-2 py-0.5">royal</span> : <span>1,400 jars</span>}
        </p>
        <div className="min-h-[248px]">
          {look === 'flat' ? (
            <ul className="m-0 py-1.5 px-0 list-none columns-2 gap-0">
              {['Alpine clover', 'Bog cotton', 'Broom', 'Cord grass', 'Downy oat', 'Elder', 'Field poppy', 'Foxglove', 'Gorse', 'Heather', 'Ivy', 'Knapweed', 'Lady fern', 'Linden', 'Male fern', 'Mallow'].map((n) => (
                <li key={n} className="px-3 h-[29px] flex items-center text-[13px] sm:text-sm">
                  {n}
                </li>
              ))}
            </ul>
          ) : beat === 'where' && found === 'search' ? (
            <ul className="m-0 p-0 list-none">
              {['Royal fern', 'Royal helleborine', 'Royal mallow'].map((n) => (
                <li key={n} className={`px-3 h-[44px] flex items-center text-[15px] border-b border-[#C8C8C0] ${n === 'Royal fern' ? 'bg-[#F5E642] font-semibold' : ''}`}>
                  {n}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="m-0 p-0 list-none">{SEEDS.map((n) => row(n, 0))}</ul>
          )}
        </div>
        {named && <Tag className="absolute right-3 -bottom-3">Deeper means inside</Tag>}
      </Vault>
      {finding && (
        <Toggles<Shape>
          label="How the jars are listed"
          options={[
            { id: 'flat', label: 'All 1,400, A to Z' },
            { id: 'nested', label: 'Groups inside groups' },
          ]}
          value={shape}
          onPick={(next) => {
            setShape(next);
            setHint(next === 'flat' ? 'These are the first sixteen. R is a long way off.' : 'Three groups to start with. Open the ones that fit.');
          }}
        />
      )}
      {beat === 'where' && (
        <Toggles<Found>
          label="What a search shows"
          options={[
            { id: 'search', label: 'Only the names' },
            { id: 'path', label: 'The jar in its place' },
          ]}
          value={found}
          onPick={(next) => {
            setFound(next);
            if (next === 'path') pass('path');
            else setHint('You know it exists. Which drawer do you open?');
          }}
        />
      )}
      {(finding || beat === 'where') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const treeViewLesson: Lesson = {
  slug: 'tree-view',
  Stage: TreeViewStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'Somewhere among 1,400 jars is the royal fern.',
      detail: 'Change how the jars are listed, then open your way down to it.',
      replies: {
        found: 'Two presses past 1,400 jars. Each one hid everything that couldn’t be it.',
        shown: 'Ferns, then Wetland, and there it is. Each step hides everything that couldn’t be it.',
      },
    },
    {
      id: 'where',
      step: 'Place',
      kind: 'task',
      say: 'You searched for “royal”. Where is the jar?',
      detail: 'Choose an answer that leads you to the drawer.',
      replies: {
        path: 'Found, and still in its place: Ferns, Wetland. Next time you won’t need to search.',
        shown: 'Showing the jar in its place also tells you the way: Ferns, then Wetland.',
      },
    },
    {
      id: 'use-it',
      step: 'Where',
      kind: 'choice',
      say: 'What is worth listing like this?',
      options: [
        { label: 'Folders inside folders', reply: 'Yes. Things sit inside other things, and the indent shows exactly what belongs to what.' },
        { label: 'Five pages of a small website', reply: 'Five links fit on one line. Hiding them in groups only adds presses.' },
        { label: 'Messages, newest first', reply: 'What matters there is when, not what’s inside what. A plain list by time is better.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a tree view.',
    plain: 'A list where items can hold other items. You open a branch to see what’s inside, and each level moves a little to the right.',
    alsoCalled: ['File tree', 'Nested list', 'Folder tree'],
    seenIn: 'Folders in Windows Explorer and Finder, files in VS Code, and pages in Notion’s sidebar.',
  },
  prompt:
    'Build a tree view for nested folders following the ARIA tree pattern: role="tree" and "treeitem" with aria-expanded and aria-level. Indent each level by 16–20px with a faint guide line, and put a chevron that turns 90° in front of anything that can open. Arrow keys move up and down, Right opens or goes in, Left closes or goes out, and typing jumps to a name. Remember which branches are open, load large branches when they’re opened, and when a search matches something deep, open its parents and highlight it in place. Rows are 32px with a mouse and 44px on touch.',
};
