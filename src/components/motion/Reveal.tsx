import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { MOTION_EASE } from '@/lib/motion';

/** A section eases up into place the first time it scrolls into view (Reveal family). */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.8, ease: MOTION_EASE.editorial, delay }}
    >
      {children}
    </motion.div>
  );
}
