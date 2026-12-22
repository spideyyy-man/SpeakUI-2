import { readdirSync, readFileSync } from 'node:fs';
import { AdminConceptUpsertSchema, type AdminConceptUpsertInput, type DomainSlug } from '../../shared/types.js';
import type { DatabaseAdapter } from '../db/client.js';
import { generateOpaqueToken, hashPassword } from '../security/crypto.js';
import { upsertConceptRecord } from '../services/conceptService.js';
import { uiComponentConcepts } from './domain1_uiComponents.js';
import { motionAnimationConcepts } from './domain2_motionAnimation.js';
import { visualEffectsConcepts } from './domain3_visualEffects.js';
import { layoutPrinciplesConcepts } from './domain4_layoutPrinciples.js';

export const CANONICAL_DOMAINS: Array<{
  slug: DomainSlug;
  name: string;
  description: string;
  displayOrder: number;
  icon: string;
}> = [
  {
    slug: 'ui-components',
    name: 'UI Components',
    description: 'The interactive building blocks of digital interfaces—menus, buttons, dialogs, inputs, and navigation shells.',
    displayOrder: 1,
    icon: 'Layers',
  },
  {
    slug: 'motion-animation',
    name: 'Motion & Animation',
    description: 'How interfaces respond, transition, and convey spatial continuity through easing, springs, and choreography.',
    displayOrder: 2,
    icon: 'Sparkles',
  },
  {
    slug: 'visual-effects',
    name: 'Visual Effects & Styling',
    description: 'Optical depth, shadows, backdrop blur, surface luminance, gradients, grain, and masking.',
    displayOrder: 3,
    icon: 'Sliders',
  },
  {
    slug: 'layout-principles',
    name: 'Layout & Design Principles',
    description: 'Structural composition—visual hierarchy, whitespace, grid systems, flexbox, typography, and contrast.',
    displayOrder: 4,
    icon: 'LayoutGrid',
  },
];

/** Concepts added with `npm run lesson`, one JSON file each. Drafts (isPublished: false) never reach the database. */
const ADDED_CONCEPTS = new URL('./concepts/', import.meta.url);
const addedConcepts: AdminConceptUpsertInput[] = readdirSync(ADDED_CONCEPTS)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(new URL(file, ADDED_CONCEPTS), 'utf8')) as { isPublished?: boolean })
  .filter((concept) => concept.isPublished)
  .map((concept) => AdminConceptUpsertSchema.parse(concept));

export const ALL_SEED_CONCEPTS: AdminConceptUpsertInput[] = [
  ...uiComponentConcepts,
  ...motionAnimationConcepts,
  ...visualEffectsConcepts,
  ...layoutPrinciplesConcepts,
  ...addedConcepts,
];

export async function seedDatabaseIfEmpty(
  db: DatabaseAdapter,
  options?: { forceUpsertAll?: boolean }
): Promise<{ domainsSeeded: number; conceptsSeeded: number }> {
  return db.withTransaction(async (tx) => {
    for (const d of CANONICAL_DOMAINS) {
      await tx.query(
        `INSERT INTO domains (slug, name, description, display_order, icon, is_active)
         VALUES ($1, $2, $3, $4, $5, TRUE)
         ON CONFLICT (slug)
         DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           display_order = EXCLUDED.display_order,
           icon = EXCLUDED.icon`,
        [d.slug, d.name, d.description, d.displayOrder, d.icon]
      );
    }

    const existingRes = await tx.query<{ slug: string }>(`SELECT slug FROM concepts`);
    const existing = new Set(existingRes.rows.map((row) => row.slug));

    let conceptsSeeded = 0;
    for (const concept of ALL_SEED_CONCEPTS) {
      // Concepts already stored are left alone, so edits made in the admin studio survive a restart.
      if (existing.has(concept.slug) && !options?.forceUpsertAll) continue;
      await upsertConceptRecord(tx, concept);
      conceptsSeeded += 1;
    }

    // Ensure default editorial admin account exists
    // In production the password comes from ADMIN_INITIAL_PASSWORD, otherwise it is random
    const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@speakui.local').trim().toLowerCase();
    const adminPass =
      process.env.ADMIN_INITIAL_PASSWORD ??
      (process.env.NODE_ENV === 'production' ? generateOpaqueToken(24) : 'SpeakUI-Admin-2026!');
    const existingAdmin = await tx.query<{ id: string }>(`SELECT id FROM users WHERE email = $1`, [
      adminEmail,
    ]);
    if (!existingAdmin.rows[0]) {
      const pwHash = await hashPassword(adminPass);
      await tx.query(
        `INSERT INTO users (email, password_hash, display_name, experience_level, onboarding_completed, email_verified, role)
         VALUES ($1, $2, 'Editorial Curator', 'designer', TRUE, TRUE, 'admin')`,
        [adminEmail, pwHash]
      );
    }

    return {
      domainsSeeded: CANONICAL_DOMAINS.length,
      conceptsSeeded,
    };
  });
}
