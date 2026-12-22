import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { MOTION_EASE } from '@/lib/motion';

interface KineticTextProps {
  text: string;
  className?: string;
  /** Seconds before the first word moves. */
  delay?: number;
  /** Wait until the text scrolls into view instead of playing on mount. */
  inView?: boolean;
}

const word = {
  hidden: { y: '115%' },
  shown: { y: '0%', transition: { duration: 0.72, ease: MOTION_EASE.editorial } },
};

/**
 * Headline words rise into place from behind a mask (the Reveal family at display size).
 * The text stays plain inline text, so headings keep their accessible name; reduced motion
 * (via MotionConfig) drops the transform and the words simply appear.
 */
export function KineticText({ text, className, delay = 0, inView = false }: KineticTextProps) {
  const words = text.split(' ');
  const trigger = inView
    ? { whileInView: 'shown', viewport: { once: true, amount: 0.5 } }
    : { animate: 'shown' };
  return (
    <motion.span
      className={className}
      initial="hidden"
      {...trigger}
      transition={{ staggerChildren: Math.min(0.06, 0.5 / words.length), delayChildren: delay }}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          {/* The padding/negative margin pair lets descenders through the mask without changing line height. */}
          <span className="inline-block overflow-hidden align-bottom py-[0.12em] -my-[0.12em]">
            <motion.span className="inline-block" variants={word}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </motion.span>
  );
}
