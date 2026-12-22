import { useReducedMotion } from 'framer-motion';
import type { Transition, Variants } from 'framer-motion';

/**
 * SpeakUI Central Motion Language
 * Five families: Drop, Shift, Reveal, Follow, Settle.
 * Shared across Discover, Explore, Inventory, Calendar, and Concept Laboratory.
 */
export const MOTION_EASE = {
  micro: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
  settle: [0.23, 1, 0.32, 1] as [number, number, number, number],
  shift: [0.32, 0.72, 0, 1] as [number, number, number, number],
  drop: [0.16, 1, 0.3, 1] as [number, number, number, number],
  editorial: [0.19, 1, 0.22, 1] as [number, number, number, number],
};

export const MOTION_TOKENS: Record<
  'micro' | 'drop' | 'shift' | 'reveal' | 'settle' | 'editorial' | 'followSpring' | 'indicatorSpring',
  Transition
> = {
  micro: {
    duration: 0.15,
    ease: MOTION_EASE.micro,
  },
  drop: {
    type: 'spring',
    stiffness: 310,
    damping: 26,
    mass: 1.05,
  },
  shift: {
    duration: 0.44,
    ease: MOTION_EASE.shift,
  },
  reveal: {
    duration: 0.42,
    ease: MOTION_EASE.editorial,
  },
  settle: {
    duration: 0.24,
    ease: MOTION_EASE.settle,
  },
  editorial: {
    duration: 0.56,
    ease: MOTION_EASE.editorial,
  },
  followSpring: {
    type: 'spring',
    stiffness: 180,
    damping: 22,
    mass: 0.8,
  },
  indicatorSpring: {
    type: 'spring',
    stiffness: 440,
    damping: 34,
  },
};

export function createStaggerContainer(reducedMotion: boolean, stagger = 0.045, delay = 0.04): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1 },
      visible: { opacity: 1 },
    };
  }
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };
}

export function createStaggerItem(reducedMotion: boolean, offsetY = 14): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1, y: 0 },
      visible: { opacity: 1, y: 0 },
    };
  }
  return {
    hidden: { opacity: 0, y: offsetY },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.34,
        ease: MOTION_EASE.settle,
      },
    },
  };
}

export function useSpeakMotionSafe(userReducedPref = false): boolean {
  const osReduced = useReducedMotion();
  return Boolean(osReduced || userReducedPref);
}
