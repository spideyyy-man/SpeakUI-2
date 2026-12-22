import { motion } from 'framer-motion';
import { MOTION_TOKENS } from '@/lib/motion';

const CORNERS = [
  'top-4 left-4 border-t border-l origin-top-left',
  'top-4 right-4 border-t border-r origin-top-right',
  'bottom-4 left-4 border-b border-l origin-bottom-left',
  'bottom-4 right-4 border-b border-r origin-bottom-right',
];

/** Crop marks and labels that frame the stage like a mounted specimen. Never names the concept before its Name step. */
export function StageFrame({ label, caption = 'Live specimen' }: { label?: string; caption?: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
      {CORNERS.map((c, i) => (
        <motion.span
          key={c}
          className={`absolute w-5 h-5 border-[#F7F7F2]/45 ${c}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ ...MOTION_TOKENS.editorial, delay: 0.15 + i * 0.06 }}
        />
      ))}
      <p className="hidden sm:block absolute top-[1.05rem] left-12 m-0 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5A59D]">
        {caption}
      </p>
      {label && (
        <p className="hidden sm:block absolute bottom-[1.05rem] right-12 m-0 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5A59D]">
          {label}
        </p>
      )}
    </div>
  );
}
