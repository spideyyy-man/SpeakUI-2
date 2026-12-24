import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createDatabaseAdapter, runMigrations, type DatabaseAdapter } from '../server/db/client.js';
import { createApp } from '../server/app.js';
import { ALL_SEED_CONCEPTS, seedDatabaseIfEmpty } from '../server/seed/index.js';
import {
  AdminConceptUpsertSchema,
  PlaygroundConfigurationInputSchema,
  getPriorityBucket,
} from '../shared/types.js';
import { selectWeightedConcept } from '../server/services/discoveryEngine.js';

describe('SpeakUI — Unit & Integration Suite (PostgreSQL + API)', () => {
  let db: DatabaseAdapter;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    process.env.DISABLE_RATE_LIMIT = 'true';
    process.env.SESSION_SECRET = 'vitest-session-secret-speak-ui-2026';
    process.env.EXPOSE_AUTH_PREVIEW_TOKENS = 'true';
    db = createDatabaseAdapter({ pgliteDir: 'memory://' });
    await runMigrations(db);
    await seedDatabaseIfEmpty(db);
    app = createApp(db);
  });

  afterAll(async () => {
    await db.close();
  });

  describe('1. Content Library & Playground Schema Validation', () => {
    it('validates every seed concept across all 4 domains', () => {
      expect(ALL_SEED_CONCEPTS.length).toBeGreaterThanOrEqual(45);
      const slugs = new Set<string>();
      const domains = new Set<string>();

      for (const concept of ALL_SEED_CONCEPTS) {
        const parsed = AdminConceptUpsertSchema.parse(concept);
        expect(slugs.has(parsed.slug)).toBe(false);
        slugs.add(parsed.slug);
        domains.add(parsed.domainSlug);
      }

      expect(domains.size).toBe(4);
    });

    it('has one lesson file for every seed concept', () => {
      const dir = path.resolve('src/lessons');
      const source = readdirSync(dir).map((file) => readFileSync(path.join(dir, file), 'utf8')).join('\n');
      const missing = ALL_SEED_CONCEPTS.map((c) => c.slug).filter((slug) => !source.includes(`slug: '${slug}'`));
      expect(missing).toEqual([]);
    });

    it('adds concepts missing from a database already in use, without touching the stored ones', async () => {
      const used = createDatabaseAdapter({ pgliteDir: 'memory://' });
      try {
        await runMigrations(used);
        expect((await seedDatabaseIfEmpty(used)).conceptsSeeded).toBe(ALL_SEED_CONCEPTS.length);
        const [added, edited] = ALL_SEED_CONCEPTS;
        await used.query('DELETE FROM concepts WHERE slug = $1', [added!.slug]);
        await used.query('UPDATE concepts SET title = $1 WHERE slug = $2', ['Edited in the studio', edited!.slug]);

        expect((await seedDatabaseIfEmpty(used)).conceptsSeeded).toBe(1);
        const rows = await used.query<{ slug: string; title: string }>(
          'SELECT slug, title FROM concepts WHERE slug = ANY($1)',
          [[added!.slug, edited!.slug]]
        );
        expect(Object.fromEntries(rows.rows.map((r) => [r.slug, r.title]))).toEqual({
          [added!.slug]: added!.title,
          [edited!.slug]: 'Edited in the studio',
        });
      } finally {
        await used.close();
      }
    });

    it('rejects invalid playground configurations (missing default or out-of-bounds slider)', () => {
      const badRange = PlaygroundConfigurationInputSchema.safeParse({
        rendererType: 'dropdown-lab',
        configuration: {},
        defaultProperties: { optionCount: 99, triggerLabel: 'Open' },
        supportedControls: [
          { key: 'optionCount', label: 'Count', type: 'slider', min: 2, max: 10 },
          { key: 'triggerLabel', label: 'Trigger', type: 'text' },
        ],
      });
      expect(badRange.success).toBe(false);
    });

    it('favors foundational Priority 1 concepts over specialized Priority 5 concepts', () => {
      expect(getPriorityBucket(95)).toBe(1);
      expect(getPriorityBucket(75)).toBe(2);
      expect(getPriorityBucket(55)).toBe(3);
      expect(getPriorityBucket(35)).toBe(4);
      expect(getPriorityBucket(20)).toBe(5);

      const candidates = [
        { id: '1', slug: 'foundational-a', domainSlug: 'ui-components' as const, importanceScore: 96 },
        { id: '2', slug: 'niche-z', domainSlug: 'visual-effects' as const, importanceScore: 22 },
      ];
      const poolWithCommon = [
        ...candidates,
        { id: '3', slug: 'common-b', domainSlug: 'motion-animation' as const, importanceScore: 78 },
      ];
      for (let i = 0; i < 25; i++) {
        const picked = selectWeightedConcept(poolWithCommon, { rng: () => 0.99 });
        expect(picked?.slug).not.toBe('niche-z');
      }
    });
  });

  describe('2. Authentication, Onboarding, Discovery & Transactional Acknowledgement', () => {
    const agentA = request.agent(null as unknown as ReturnType<typeof createApp>);
    let userAVerifyToken = '';
    let firstConceptId = '';
    let firstConceptSlug = '';

    it('registers a user with default light theme, completes onboarding, verifies email, and guards calendar deduplication', async () => {
      const clientA = request.agent(app);
      Object.assign(agentA, clientA);

      const regRes = await clientA.post('/api/auth/register').send({
        email: 'maya@example.com',
        password: 'SecurePassword123!',
        displayName: 'Maya Lin',
      });
      expect(regRes.status).toBe(201);
      expect(regRes.body.user.email).toBe('maya@example.com');
      expect(regRes.body.user.preferences.theme).toBe('light');
      expect(regRes.body.user.onboardingCompleted).toBe(false);
      userAVerifyToken = regRes.body.verificationPreviewToken;
      expect(typeof userAVerifyToken).toBe('string');

      // Duplicate email rejected
      const dupRes = await request(app).post('/api/auth/register').send({
        email: 'MAYA@example.com',
        password: 'SecurePassword123!',
        displayName: 'Duplicate',
      });
      expect(dupRes.status).toBe(409);

      // Onboarding
      const onbRes = await clientA.post('/api/auth/onboarding').send({
        displayName: 'Maya Chen',
        experienceLevel: 'developer',
        interests: ['ui-components', 'motion-animation'],
      });
      expect(onbRes.status).toBe(200);
      expect(onbRes.body.user.onboardingCompleted).toBe(true);

      // Email verification
      const verRes = await clientA.post('/api/auth/verify-email').send({ token: userAVerifyToken });
      expect(verRes.status).toBe(200);
      expect(verRes.body.user.emailVerified).toBe(true);

      // Persist session check
      const meRes = await clientA.get('/api/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.displayName).toBe('Maya Chen');

      // Stable discovery selection across refreshes
      const disc1 = await clientA.get('/api/discovery/current?timezone=Asia/Kolkata');
      expect(disc1.status).toBe(200);
      expect(disc1.body.completedAll).toBe(false);
      expect(disc1.body.concept).toBeTruthy();
      firstConceptId = disc1.body.concept.id;
      firstConceptSlug = disc1.body.concept.slug;

      const disc2 = await clientA.get('/api/discovery/current?timezone=Asia/Kolkata');
      expect(disc2.status).toBe(200);
      expect(disc2.body.concept.id).toBe(firstConceptId);

      // Acknowledge with Idempotency-Key (Learned it) and verify replay safety
      const idemKey = 'idem-key-test-0001';
      const ack1 = await clientA.post('/api/discovery/acknowledge').send({
        conceptId: firstConceptId,
        action: 'learned',
        timezone: 'Asia/Kolkata',
        idempotencyKey: idemKey,
      });
      expect(ack1.status).toBe(200);
      expect(ack1.body.idempotentReplay).toBe(false);
      expect(ack1.body.nextDiscovery.concept.id).not.toBe(firstConceptId);

      const ackReplay = await clientA.post('/api/discovery/acknowledge').send({
        conceptId: firstConceptId,
        action: 'learned',
        timezone: 'Asia/Kolkata',
        idempotencyKey: idemKey,
      });
      expect(ackReplay.status).toBe(200);
      expect(ackReplay.body.idempotentReplay).toBe(true);

      // Acknowledge a second concept on the SAME day with 'already_known'
      const secondConceptId = ack1.body.nextDiscovery.concept.id;
      const ack2 = await clientA.post('/api/discovery/acknowledge').send({
        conceptId: secondConceptId,
        action: 'already_known',
        timezone: 'Asia/Kolkata',
      });
      expect(ack2.status).toBe(200);
      expect(ack2.body.nextDiscovery.progressSummary.totalAcknowledged).toBe(2);
      expect(ack2.body.nextDiscovery.progressSummary.learnedCount).toBe(1);
      expect(ack2.body.nextDiscovery.progressSummary.alreadyKnownCount).toBe(1);
      expect(ack2.body.nextDiscovery.progressSummary.acknowledgedToday).toBe(2);

      // Inventory check + revisiting does NOT create duplicate activity history
      const statsBefore = await clientA.get('/api/statistics?timezone=Asia/Kolkata');
      const recentCountBefore = statsBefore.body.recentActivity.length;

      const revisitRes = await clientA.get(`/api/inventory/${firstConceptSlug}`);
      expect(revisitRes.status).toBe(200);
      expect(revisitRes.body.inventoryMeta.status).toBe('learned');
      expect(revisitRes.body.concept.variations.length).toBeGreaterThanOrEqual(2);

      const statsAfter = await clientA.get('/api/statistics?timezone=Asia/Kolkata');
      expect(statsAfter.body.recentActivity.length).toBe(recentCountBefore);

      // Status correction updates inventory status WITHOUT double-counting daily calendar activity (Audit C.2)
      const patchStatus = await clientA
        .patch(`/api/inventory/${firstConceptSlug}/status`)
        .send({ status: 'already_known', timezone: 'Asia/Kolkata' });
      expect(patchStatus.status).toBe(200);
      expect(patchStatus.body.status).toBe('already_known');

      const invFiltered = await clientA.get('/api/inventory?status=already_known');
      expect(invFiltered.body.summary.alreadyKnownCount).toBe(2);
      expect(invFiltered.body.summary.learnedCount).toBe(0);

      const nowKolkata = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const [yStr, mStr] = nowKolkata.split('-');
      const calAfterPatch = await clientA.get(
        `/api/calendar?year=${Number(yStr)}&month=${Number(mStr)}&timezone=Asia/Kolkata`
      );
      const todayEntry = calAfterPatch.body.days.find(
        (d: { date: string }) => d.date === nowKolkata
      );
      expect(todayEntry).toBeTruthy();
      expect(todayEntry.totalEvents).toBe(2);

      // Escaped ILIKE wildcard search returns 0 rows safely instead of matching all rows (Audit C.9)
      const wildcardSearch = await clientA.get('/api/inventory?search=%25_literal_nonexistent');
      expect(wildcardSearch.status).toBe(200);
      expect(wildcardSearch.body.items.length).toBe(0);

      // Invalid pagination parameters return HTTP 400 instead of 500 (Audit C.1)
      const badInvPage = await clientA.get('/api/inventory?page=abc');
      expect(badInvPage.status).toBe(400);
      const badConceptsLimit = await clientA.get('/api/concepts?limit=abc');
      expect(badConceptsLimit.status).toBe(400);
    });

    it('never returns a reset token unless preview tokens are switched on', async () => {
      delete process.env.EXPOSE_AUTH_PREVIEW_TOKENS;
      try {
        const res = await request(app).post('/api/auth/forgot-password').send({ email: 'maya@example.com' });
        expect(res.body.issued).toBe(true);
        expect(res.body.resetPreviewToken).toBeUndefined();
      } finally {
        process.env.EXPOSE_AUTH_PREVIEW_TOKENS = 'true';
      }
    });

    it('rejects identical password on change-password and revokes other sessions (Audit C.5)', async () => {
      const session1 = request.agent(app);
      const session2 = request.agent(app);

      await session1.post('/api/auth/register').send({
        email: 'security@example.com',
        password: 'InitialPassword123!',
        displayName: 'Sec Ops',
      });

      const login2 = await session2.post('/api/auth/login').send({
        email: 'security@example.com',
        password: 'InitialPassword123!',
      });
      expect(login2.status).toBe(200);

      // Same password rejected with 400
      const samePw = await session1.post('/api/auth/change-password').send({
        currentPassword: 'InitialPassword123!',
        newPassword: 'InitialPassword123!',
      });
      expect(samePw.status).toBe(400);

      // Distinct new password succeeds, keeps session1 alive, and revokes session2
      const changeOk = await session1.post('/api/auth/change-password').send({
        currentPassword: 'InitialPassword123!',
        newPassword: 'RotatedPassword456!',
      });
      expect(changeOk.status).toBe(200);

      const me1 = await session1.get('/api/auth/me');
      expect(me1.body.user?.email).toBe('security@example.com');

      const me2 = await session2.get('/api/auth/me');
      expect(me2.body.user).toBeNull();
    });

    it('surfaces contextual overlap notice when a related base concept was acknowledged', async () => {
      const client = request.agent(app);
      await client.post('/api/auth/register').send({
        email: 'alex@example.com',
        password: 'SecurePassword123!',
        displayName: 'Alex Rivera',
      });

      const dropdownRes = await client.get('/api/concepts/dropdown-menu');
      expect(dropdownRes.status).toBe(200);

      await client.post('/api/discovery/acknowledge').send({
        conceptId: dropdownRes.body.concept.id,
        action: 'learned',
        timezone: 'UTC',
      });

      const megaRes = await client.get('/api/concepts/mega-menu-command');
      expect(megaRes.status).toBe(200);
      expect(megaRes.body.concept.relatedAcknowledged).toBeTruthy();
      expect(megaRes.body.concept.relatedAcknowledged.slug).toBe('dropdown-menu');
    });

    it('enforces cross-user isolation and timezone-accurate calendar boundaries', async () => {
      const clientB = request.agent(app);
      const regB = await clientB.post('/api/auth/register').send({
        email: 'isolated@example.com',
        password: 'SecurePassword123!',
        displayName: 'Isolated User',
      });
      const userBId = regB.body.user.id as string;

      const invB = await clientB.get('/api/inventory');
      expect(invB.body.summary.totalConcepts).toBe(0);

      const btnRes = await clientB.get('/api/concepts/interactive-button');
      const btnId = btnRes.body.concept.id as string;
      await db.query(
        `INSERT INTO activity_history (user_id, concept_id, action, event_kind, occurred_at, timezone, content_version)
         VALUES ($1, $2, 'learned', 'discovery', '2026-05-10T21:30:00Z'::timestamptz, 'UTC', 1)`,
        [userBId, btnId]
      );

      const calKolkata = await clientB.get(
        '/api/calendar?year=2026&month=5&timezone=Asia/Kolkata'
      );
      expect(calKolkata.body.days[0]?.date).toBe('2026-05-11');

      const calNewYork = await clientB.get(
        '/api/calendar?year=2026&month=5&timezone=America/New_York'
      );
      expect(calNewYork.body.days[0]?.date).toBe('2026-05-10');

      const adminDenied = await clientB.get('/api/admin/concepts');
      expect(adminDenied.status).toBe(403);
    });

    it('lists the inventory A–Z in dictionary order, not capitals first', async () => {
      const client = request.agent(app);
      const reg = await client.post('/api/auth/register').send({
        email: 'lexicon-order@example.com',
        password: 'SecurePassword123!',
        displayName: 'Lexicon Order',
      });
      const userId = reg.body.user.id as string;
      // "CSS Grid…" sorts before "Clipping…" and "Content…" in byte order
      for (const slug of ['css-grid-systems', 'content-density-balance', 'clipping-image-masking']) {
        const res = await client.get(`/api/concepts/${slug}`);
        await db.query(
          `INSERT INTO user_concept_progress (user_id, concept_id, status) VALUES ($1, $2, 'learned')`,
          [userId, res.body.concept.id as string]
        );
      }

      const inv = await client.get('/api/inventory?sort=alphabetical');
      const titles = (inv.body.items as Array<{ title: string }>).map((i) => i.title);
      expect(titles).toEqual([
        'Clipping Paths & Fade Masks',
        'Content Density & Scannability',
        'CSS Grid & Two-Dimensional Composition',
      ]);
    });

    it('allows authenticated admin to manage concepts and clears stale discovery pointers on unpublish (Audit C.4)', async () => {
      const adminClient = request.agent(app);
      const loginAdmin = await adminClient.post('/api/auth/login').send({
        email: 'admin@speakui.local',
        password: 'SpeakUI-Admin-2026!',
      });
      expect(loginAdmin.status).toBe(200);
      expect(loginAdmin.body.user.role).toBe('admin');

      const listRes = await adminClient.get('/api/admin/concepts');
      expect(listRes.status).toBe(200);
      expect(listRes.body.concepts.length).toBe(ALL_SEED_CONCEPTS.length);

      // Member loads a current discovery concept, then Admin unpublishes it -> Member immediately gets a different concept
      const memberClient = request.agent(app);
      await memberClient.post('/api/auth/register').send({
        email: 'pointer@example.com',
        password: 'SecurePassword123!',
        displayName: 'Pointer Checker',
      });
      const initialDisc = await memberClient.get('/api/discovery/current');
      const activeConceptId = initialDisc.body.concept.id as string;

      const unpubRes = await adminClient
        .patch(`/api/admin/concepts/${activeConceptId}/publish`)
        .send({ isPublished: false });
      expect(unpubRes.status).toBe(200);

      const nextDisc = await memberClient.get('/api/discovery/current');
      expect(nextDisc.body.concept.id).not.toBe(activeConceptId);

      // Re-publish to keep library clean
      await adminClient
        .patch(`/api/admin/concepts/${activeConceptId}/publish`)
        .send({ isPublished: true });

      // Create a new concept via Admin API
      const createRes = await adminClient.post('/api/admin/concepts').send({
        slug: 'focus-trap-ring',
        title: 'Focus Trap & Ring Precision',
        shortDescription: 'Ensuring keyboard focus stays visible and properly bounded in overlays.',
        plainIntent: 'I want Tab navigation to clearly highlight buttons without getting lost.',
        fullExplanation: 'Accessible interfaces make focus visible on every interactive element with a high-contrast offset ring.',
        usageContext: 'Apply focus-visible outlines across all custom interactive controls.',
        domainSlug: 'ui-components',
        importanceScore: 86,
        difficulty: 'foundational',
        estimatedDuration: 2,
        vocabulary: [
          {
            term: ':focus-visible',
            definition: 'Shows focus rings for keyboard navigation while staying quiet on mouse clicks.',
            aiPromptCue: 'Use focus-visible:outline-2 with 2px offset.',
          },
        ],
        isPublished: true,
        isArchived: false,
        playground: {
          rendererType: 'surface-optics-lab',
          configuration: { specimen: 'borders' },
          defaultProperties: {
            borderWidth: 1,
            borderOpacity: 40,
            ringOffset: 3,
            showFocusRing: true,
          },
          supportedControls: [
            { key: 'borderWidth', label: 'Border Width', type: 'slider', min: 1, max: 3, step: 1 },
            { key: 'borderOpacity', label: 'Border Opacity', type: 'slider', min: 10, max: 90, step: 5 },
            { key: 'ringOffset', label: 'Ring Offset', type: 'slider', min: 0, max: 6, step: 1 },
            { key: 'showFocusRing', label: 'Show Focus Ring', type: 'toggle' },
          ],
        },
        variations: [
          {
            slug: 'offset-ring',
            title: '3px Offset Focus Ring',
            description: 'High-clarity keyboard indicator.',
            variationOrder: 1,
            rendererType: 'surface-optics-lab',
            configuration: { ringOffset: 3 },
            isActive: true,
          },
          {
            slug: 'flush-ring',
            title: 'Flush Focus Ring',
            description: 'Zero-offset border highlight.',
            variationOrder: 2,
            rendererType: 'surface-optics-lab',
            configuration: { ringOffset: 0 },
            isActive: true,
          },
        ],
      });
      expect(createRes.status).toBe(201);
    });
  });

  describe('2b. What signing up and signing in must not allow', () => {
    it('never makes someone an admin for registering with the admin’s address', async () => {
      process.env.ADMIN_EMAIL = 'future-admin@example.test';
      try {
        const res = await request(app)
          .post('/api/auth/register')
          .send({ email: 'future-admin@example.test', password: 'A-long-test-password-1', displayName: 'Someone' });
        expect(res.status).toBe(201);
        expect(res.body.user.role).toBe('member');
      } finally {
        delete process.env.ADMIN_EMAIL;
      }
    });

    it('limits sign-in attempts however the address is spelled', async () => {
      const limited = createApp(db);
      process.env.DISABLE_RATE_LIMIT = 'false';
      try {
        const spellings = ['/api/auth/login', '/api/auth/LOGIN', '/api/auth/login/'];
        let status = 0;
        for (let i = 0; i < 36; i++) status = (await request(limited).post(spellings[i % 3]!).send({})).status;
        expect(status).toBe(429);
      } finally {
        process.env.DISABLE_RATE_LIMIT = 'true';
      }
    });
  });

  describe('3. Explore Exhibition API — Natural-Language Search, Combined Filters, Pagination & Zero Side Effects', () => {
    it('discovers all published concepts via pagination, supports natural-language search, combines filters, and never mutates discovery or progress', async () => {
      const explorer = request.agent(app);
      await explorer.post('/api/auth/register').send({
        email: 'curator@example.com',
        password: 'SecurePassword123!',
        displayName: 'Curator Kim',
      });
      await explorer.post('/api/auth/onboarding').send({
        displayName: 'Curator Kim',
        experienceLevel: 'designer',
        interests: ['ui-components'],
      });

      // Record initial discovery state BEFORE any Explore interactions
      const initialDisc = await explorer.get('/api/discovery/current?timezone=UTC');
      expect(initialDisc.status).toBe(200);
      const originalConceptId = initialDisc.body.concept.id as string;

      // Page through the entire published catalog
      const page1 = await explorer.get('/api/explore?page=1&pageSize=20');
      expect(page1.status).toBe(200);
      const totalPublished = page1.body.facets.totalPublished as number;
      expect(totalPublished).toBeGreaterThanOrEqual(ALL_SEED_CONCEPTS.length);
      expect(page1.body.items.length).toBe(20);
      expect(page1.body.pagination.hasMore).toBe(true);

      const seenSlugs = new Set<string>(page1.body.items.map((i: { slug: string }) => i.slug));
      for (let p = 2; p <= page1.body.pagination.totalPages; p++) {
        const res = await explorer.get(`/api/explore?page=${p}&pageSize=20`);
        expect(res.status).toBe(200);
        for (const item of res.body.items) {
          seenSlugs.add(item.slug);
        }
      }
      expect(seenSlugs.size).toBe(totalPublished);

      // Natural-language beginner search: "The menu that opens below a button" -> Dropdown Menu
      const nlSearch = await explorer.get(
        `/api/explore?search=${encodeURIComponent('The menu that opens below a button')}`
      );
      expect(nlSearch.status).toBe(200);
      expect(nlSearch.body.items.length).toBeGreaterThan(0);
      expect(nlSearch.body.items[0].slug).toBe('dropdown-menu');

      // Open concepts directly from Explore (strictly read-only)
      const openConcept = await explorer.get('/api/concepts/dropdown-menu');
      expect(openConcept.status).toBe(200);
      expect(openConcept.body.concept.userProgress).toBeNull();

      // Verify Discover queue, Inventory, and Activity were NOT altered by Explore browsing
      const discAfterBrowse = await explorer.get('/api/discovery/current?timezone=UTC');
      expect(discAfterBrowse.body.concept.id).toBe(originalConceptId);
      const invAfterBrowse = await explorer.get('/api/inventory');
      expect(invAfterBrowse.body.summary.totalConcepts).toBe(0);

      // Explicitly acknowledge two concepts with distinct statuses and verify combined filters
      const btnRes = await explorer.get('/api/concepts/interactive-button');
      await explorer.post('/api/discovery/acknowledge').send({
        conceptId: openConcept.body.concept.id,
        action: 'learned',
        timezone: 'UTC',
      });
      await explorer.post('/api/discovery/acknowledge').send({
        conceptId: btnRes.body.concept.id,
        action: 'already_known',
        timezone: 'UTC',
      });

      const learnedUi = await explorer.get(
        '/api/explore?domain=ui-components&difficulty=foundational&status=learned'
      );
      expect(learnedUi.status).toBe(200);
      expect(learnedUi.body.items.some((i: { slug: string }) => i.slug === 'dropdown-menu')).toBe(true);
      expect(learnedUi.body.items.every((i: { userProgressStatus: string }) => i.userProgressStatus === 'learned')).toBe(true);

      const knownFilter = await explorer.get('/api/explore?status=already_known');
      expect(knownFilter.status).toBe(200);
      expect(knownFilter.body.items.some((i: { slug: string }) => i.slug === 'interactive-button')).toBe(true);

      const unackFilter = await explorer.get('/api/explore?status=unacknowledged&pageSize=60');
      expect(unackFilter.status).toBe(200);
      expect(unackFilter.body.pagination.totalFiltered).toBe(totalPublished - 2);
      expect(unackFilter.body.facets.byStatus.learned).toBe(1);
      expect(unackFilter.body.facets.byStatus.alreadyKnown).toBe(1);

      // Wildcard escaping & invalid query validation
      const safeWildcard = await explorer.get('/api/explore?search=%25_literal_nonexistent');
      expect(safeWildcard.status).toBe(200);
      expect(safeWildcard.body.items.length).toBe(0);

      const badStatus = await explorer.get('/api/explore?status=invalid_state');
      expect(badStatus.status).toBe(400);
    });
  });
});
