import type { ComponentType } from 'react';

/**
 * A lesson teaches one concept through one live demo (its Stage) and a short run of beats.
 * Each beat asks one question or gives one task; the learner moves on by acting.
 * Lessons are code, keyed by concept slug: the database never stores executable content.
 */

export interface StageProps {
  /** Id of the beat on screen. The stage stays mounted across beats, so the demo can evolve. */
  beat: string;
  /** Report that the learner did this beat's task. `outcome` picks the reply; `note` is appended to it. */
  done: (outcome: string, note?: string) => void;
  /** Goes up by one each time the learner presses "Show me"; the stage then solves the task and calls done('shown'). */
  showMe: number;
  reducedMotion: boolean;
}

interface BeatBase {
  id: string;
  /** One or two words for the step rail. */
  step: string;
}

export type Beat =
  | (BeatBase & { kind: 'next'; say: string; detail?: string })
  | (BeatBase & {
      kind: 'choice';
      say: string;
      detail?: string;
      options: Array<{ label: string; reply: string }>;
    })
  | (BeatBase & {
      kind: 'task';
      say: string;
      /** What to do, in plain words. */
      detail: string;
      /** Reply per outcome the stage reports; include 'shown' for "Show me". */
      replies: Record<string, string>;
    })
  | (BeatBase & { kind: 'name' })
  | (BeatBase & { kind: 'use' })
  | (BeatBase & { kind: 'save' });

export interface Lesson {
  slug: string;
  beats: Beat[];
  Stage: ComponentType<StageProps>;
  name: {
    /** The reveal line, e.g. "That's called button hierarchy." */
    say: string;
    /** One plain sentence, no jargon. */
    plain: string;
    alsoCalled: string[];
    /** Where the learner has already met it. */
    seenIn: string;
  };
  /** A natural-language instruction for an AI coding agent. */
  prompt: string;
}
