import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/** Title card shown when you arrive in another world; its tiles flip away to reveal the page. */
const CARDS: Record<string, { word: string; line: string; bg: string; fg: string; grid?: boolean }> = {
  discover: { word: 'Discover', line: 'The translation', bg: '#F5E642', fg: '#101010' },
  explore: { word: 'Explore', line: 'The night gallery', bg: '#101010', fg: '#F7F7F2' },
  practice: { word: 'Practice', line: 'Say it back', bg: '#101010', fg: '#F7F7F2' },
  paths: { word: 'Paths', line: 'The route map', bg: '#F7F7F2', fg: '#101010' },
  inventory: { word: 'Inventory', line: 'Your lexicon', bg: '#F7F7F2', fg: '#101010' },
  calendar: { word: 'Calendar', line: 'The almanac', bg: '#E8E8E2', fg: '#101010' },
  lab: { word: 'Lab', line: 'The drafting table', bg: '#F7F7F2', fg: '#101010', grid: true },
  insights: { word: 'Insights', line: 'What you have learned', bg: '#101010', fg: '#F5E642' },
};

const HOLD = 0.18; // seconds the card is fully readable
const WAVE = 0.32; // spread of the flip wave across the screen
const FLIP = 0.42; // one tile's flip

interface Run {
  id: number;
  card: (typeof CARDS)[string];
  vw: number;
  vh: number;
  tiles: Array<{ c: number; r: number; delay: number }>;
  tw: number;
  th: number;
}

export function WorldTransition({ worldKey, disabled }: { worldKey: string | undefined; disabled: boolean }) {
  const previous = useRef(worldKey);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      origin.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointerdown', onDown, { capture: true, passive: true });
    return () => window.removeEventListener('pointerdown', onDown, { capture: true });
  }, []);

  // Layout effect: the card is in place before the new page's first paint.
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = worldKey;
    const card = worldKey ? CARDS[worldKey] : undefined;
    if (disabled || !from || !card || from === worldKey) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cols = Math.max(3, Math.round(vw / 160));
    const rows = Math.max(4, Math.round(vh / 160));
    const tw = Math.ceil(vw / cols);
    const th = Math.ceil(vh / rows);
    const o = origin.current ?? { x: vw / 2, y: 0 };
    const far = Math.hypot(Math.max(o.x, vw - o.x), Math.max(o.y, vh - o.y));
    const tiles = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = Math.hypot((c + 0.5) * tw - o.x, (r + 0.5) * th - o.y) / far;
        tiles.push({ c, r, delay: HOLD + d * WAVE });
      }
    }
    origin.current = null; // back/forward navigation starts from the top centre
    setRun({ id: Date.now(), card, vw, vh, tiles, tw, th });
  }, [worldKey, disabled]);

  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => setRun(null), (HOLD + WAVE + FLIP) * 1000 + 80);
    return () => window.clearTimeout(t);
  }, [run]);

  if (!run) return null;
  const { card } = run;
  return (
    <div
      key={run.id}
      data-testid="world-transition"
      aria-hidden="true"
      className="fixed inset-0 z-[60] pointer-events-none overflow-hidden"
      style={{ perspective: '1400px' }}
    >
      {run.tiles.map(({ c, r, delay }) => (
        <motion.div
          key={`${c}-${r}`}
          initial={{ rotateX: 0, opacity: 1 }}
          animate={{ rotateX: -92, opacity: 0.25 }}
          transition={{ delay, duration: FLIP, ease: [0.55, 0, 0.8, 0.2] }}
          className="absolute overflow-hidden"
          style={{
            left: c * run.tw,
            top: r * run.th,
            width: run.tw + 1,
            height: run.th + 1,
            transformOrigin: '50% 0%',
            backfaceVisibility: 'hidden',
          }}
        >
          <div
            className="absolute flex flex-col items-center justify-center"
            style={{
              left: -c * run.tw,
              top: -r * run.th,
              width: run.vw,
              height: run.vh,
              background: card.bg,
              color: card.fg,
              backgroundImage: card.grid
                ? 'linear-gradient(rgba(16,16,16,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(16,16,16,0.08) 1px, transparent 1px)'
                : undefined,
              backgroundSize: card.grid ? '24px 24px' : undefined,
            }}
          >
            <span className="font-display font-bold leading-none tracking-[-0.04em]" style={{ fontSize: 'clamp(3.5rem, 9vw, 6rem)' }}>
              {card.word}
            </span>
            <span className="mt-4 text-base sm:text-lg">{card.line}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
