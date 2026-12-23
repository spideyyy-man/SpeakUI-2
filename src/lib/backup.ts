import { z } from 'zod';
import { DomainSlugSchema, ExperienceLevelSchema, ProgressStatusSchema, UserPreferencesSchema } from '@shared/types';
import { parseLog, recordAnswer, type PracticeLog, type PracticeRecord } from './practice';

/** Reading the file that Settings exports. Nothing here changes what is saved; guest.ts does that. */

const MAX_CHARACTERS = 5_000_000;
/** Clocks differ a little between devices. */
const DAY_MS = 86_400_000;

const Moment = z
  .string()
  .refine((s) => !Number.isNaN(Date.parse(s)))
  .transform((s) => new Date(s).toISOString());
const BackupSchema = z.object({
  platform: z.literal('Speak UI'),
  profile: z
    .object({
      displayName: z.string().trim().min(1).max(80),
      experienceLevel: ExperienceLevelSchema.nullable(),
      interests: z.array(DomainSlugSchema),
      preferences: UserPreferencesSchema,
    })
    .nullable()
    .catch(null),
  inventory: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        status: ProgressStatusSchema,
        first_acknowledged_at: Moment,
        last_acknowledged_at: Moment,
        content_version: z.number().int().min(1).catch(1),
      })
    )
    .min(1)
    .max(5000),
  activityHistory: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        action: ProgressStatusSchema,
        // Files exported before this was written do not have it.
        kind: z.enum(['discovery', 'status_correction']).optional(),
        occurred_at: Moment,
        timezone: z.string().min(1).max(80).catch('UTC'),
        content_version: z.number().int().min(1).catch(1),
      })
    )
    .max(100_000),
  practice: z.unknown(),
});
export type Backup = Omit<z.infer<typeof BackupSchema>, 'practice'> & { practice: PracticeLog };

/** The file's content, or an Error with a message for the reader. One bad entry refuses the whole file. */
export function parseBackup(text: string, now: Date): Backup {
  if (text.length > MAX_CHARACTERS) throw new Error('That file is too large to be a SpeakUI export.');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('That file is not a SpeakUI export.');
  }
  const parsed = BackupSchema.safeParse(json);
  if (!parsed.success) {
    const empty = parsed.error.issues.some((i) => i.code === 'too_small' && i.path[0] === 'inventory');
    throw new Error(empty ? 'That export has no words in it.' : 'That file is not a SpeakUI export, or it is damaged.');
  }
  const { inventory, activityHistory, practice } = parsed.data;
  const latest = now.getTime() + DAY_MS;
  const sound =
    inventory.every(
      (w) => w.first_acknowledged_at <= w.last_acknowledged_at && Date.parse(w.last_acknowledged_at) <= latest
    ) &&
    activityHistory.every((e) => Date.parse(e.occurred_at) <= latest) &&
    new Set(inventory.map((w) => w.slug)).size === inventory.length;
  if (!sound) throw new Error('That export has dates or words that cannot be right, so it was not used.');
  return { ...parsed.data, practice: parseLog(JSON.stringify(practice ?? {})) };
}

/** Roughly when a term was last practised: its due date minus the wait that its box gives. */
function practisedAt(r: PracticeRecord): number {
  const start = new Date(2001, 0, 1).getTime();
  const next = recordAnswer({ word: { box: r.box - 1, due: 0 } }, 'word', r.box > 0, start).word!;
  return r.due - (next.due - start);
}

/** Both logs in one; for a term in both, the newer practice counts. */
export function mergePractice(here: PracticeLog, file: PracticeLog): PracticeLog {
  const merged = { ...here };
  for (const [slug, theirs] of Object.entries(file)) {
    const mine = merged[slug];
    if (!mine || practisedAt(theirs) > practisedAt(mine)) merged[slug] = theirs;
  }
  return merged;
}
