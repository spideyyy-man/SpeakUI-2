import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createCatalogueApp } from '../server/catalogue.js';
import type { DiscoveryPayloadDTO, ProgressStatus } from '../shared/types.js';
import { GUEST_STORAGE_KEY, createGuest, isGuestPath } from '../src/lib/guest';

const app = createCatalogueApp();
const fromLibrary = async <T>(path: string) => (await request(app).get(path).expect(200)).body as T;

interface Answer {
  status: ProgressStatus;
  idempotentReplay: boolean;
  nextDiscovery: DiscoveryPayloadDTO;
}
interface Statistics {
  totalLearned: number;
  totalAlreadyKnown: number;
  weeklyActivity: Array<{ learnedCount: number; alreadyKnownCount: number }>;
}

function visitor(options: { saved?: string; blocked?: boolean; fetchJson?: Parameters<typeof createGuest>[0]['fetchJson'] } = {}) {
  const kept = new Map<string, string>();
  if (options.saved !== undefined) kept.set(GUEST_STORAGE_KEY, options.saved);
  let clock = Date.parse('2026-05-10T12:00:00Z');
  const open = () =>
    createGuest({
      storage: () => {
        if (options.blocked) throw new Error('storage is blocked');
        return {
          getItem: (key) => kept.get(key) ?? null,
          setItem: (key, value) => void kept.set(key, value),
          removeItem: (key) => void kept.delete(key),
        };
      },
      fetchJson: options.fetchJson ?? fromLibrary,
      now: () => new Date(clock),
    });
  return {
    guest: open(),
    /** A page refresh: everything in memory is gone. */
    open,
    wait: (ms: number) => (clock += ms),
    saved: () => kept.get(GUEST_STORAGE_KEY),
  };
}

type Guest = ReturnType<typeof createGuest>;
const today = async (guest: Guest) =>
  (await guest.request('/api/discovery/current?timezone=UTC')) as DiscoveryPayloadDTO;
const answer = async (guest: Guest, conceptId: string, action: ProgressStatus, idempotencyKey?: string) =>
  (await guest.request('/api/discovery/acknowledge', {
    method: 'POST',
    body: JSON.stringify({ conceptId, action, timezone: 'UTC', idempotencyKey }),
  })) as Answer;
const statistics = async (guest: Guest) => (await guest.request('/api/statistics?timezone=UTC')) as Statistics;

describe('Guest learning in the browser', () => {
  it('keeps today’s concept across refreshes and days, and moves on only once it is answered', async () => {
    const { guest, open, wait } = visitor();
    const first = (await today(guest)).concept!;
    wait(3 * 86_400_000);
    expect((await today(open())).concept!.slug).toBe(first.slug);

    const res = await answer(open(), first.id, 'learned', 'key-one');
    expect(res.nextDiscovery.concept!.slug).not.toBe(first.slug);
    expect(res.nextDiscovery.progressSummary).toMatchObject({ totalAcknowledged: 1, learnedCount: 1, acknowledgedToday: 1 });
    expect((await today(open())).concept!.slug).toBe(res.nextDiscovery.concept!.slug);
  });

  it('counts a repeated answer once', async () => {
    const { guest, wait } = visitor();
    const { id } = (await today(guest)).concept!;
    await answer(guest, id, 'learned', 'key-one');
    wait(60_000);
    expect((await answer(guest, id, 'learned', 'key-one')).idempotentReplay).toBe(true);
    expect((await statistics(guest)).weeklyActivity.at(-1)!.learnedCount).toBe(1);
  });

  it('changes a status without counting a second discovery', async () => {
    const { guest } = visitor();
    const { id, slug } = (await today(guest)).concept!;
    await answer(guest, id, 'learned');
    await guest.request(`/api/inventory/${slug}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'already_known', timezone: 'UTC' }),
    });
    const stats = await statistics(guest);
    expect(stats).toMatchObject({ totalLearned: 0, totalAlreadyKnown: 1 });
    expect(stats.weeklyActivity.at(-1)).toMatchObject({ learnedCount: 1, alreadyKnownCount: 0 });
  });

  it.each(['', 'not json', 'null', '[]', '"text"', '{"progress":7,"history":{},"preferences":"dark"}'])(
    'starts afresh when what is stored is %j',
    async (saved) => {
      const { guest } = visitor({ saved });
      expect(guest.user()).toMatchObject({ id: 'guest', displayName: 'Guest', onboardingCompleted: true, role: 'member' });
      expect((await today(guest)).concept).not.toBeNull();
    }
  );

  it('drops only the damaged entries', async () => {
    const at = '2026-05-01T10:00:00.000Z';
    const { guest } = visitor({
      saved: JSON.stringify({
        progress: {
          'dropdown-menu': { status: 'learned', first: at, last: at, version: 1 },
          'modal-dialog': { status: 'forgotten', first: at, last: at, version: 1 },
          'interactive-button': { status: 'learned', first: 'yesterday', last: at, version: 1 },
          'lesson-since-removed': { status: 'learned', first: at, last: at, version: 1 },
        },
        history: [null, { id: 'a', slug: 'dropdown-menu', action: 'learned', kind: 'discovery', at }],
      }),
    });
    const { items } = (await guest.request('/api/inventory')) as { items: Array<{ slug: string }> };
    expect(items.map((i) => i.slug)).toEqual(['dropdown-menu']);
  });

  it('still teaches, for this visit, when the browser blocks storage', async () => {
    const { guest } = visitor({ blocked: true });
    const first = (await today(guest)).concept!;
    expect((await today(guest)).concept!.slug).toBe(first.slug);
    await answer(guest, first.id, 'learned');
    expect(guest.hasProgress()).toBe(true);
  });

  it('refuses bad input as the server does', async () => {
    const { guest } = visitor();
    await expect(answer(guest, 'not-an-id', 'learned')).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
    await expect(guest.request('/api/inventory/dropdown-menu')).rejects.toMatchObject({ statusCode: 404 });
  });

  it('clears this browser only when deletion is confirmed', async () => {
    const { guest, saved } = visitor();
    await answer(guest, (await today(guest)).concept!.id, 'learned');
    const remove = (confirmText: string) =>
      guest.request('/api/auth/account', { method: 'DELETE', body: JSON.stringify({ confirmText }) });
    await expect(remove('delete')).rejects.toMatchObject({ statusCode: 400 });
    expect(guest.hasProgress()).toBe(true);
    await remove('DELETE');
    expect(saved()).toBeUndefined();
  });

  it('moves progress into a new account in order, keeping it here until every answer is saved', async () => {
    const sent: Array<{ conceptId: string; action: ProgressStatus; idempotencyKey: string }> = [];
    let failAt = 2;
    const { guest, open, saved, wait } = visitor({
      fetchJson: async <T>(path: string, init?: RequestInit) => {
        if (init?.method !== 'POST') return fromLibrary<T>(path);
        if (sent.length + 1 === failAt) throw new Error('offline');
        sent.push(JSON.parse(String(init.body)));
        return {} as T;
      },
    });
    const first = (await today(guest)).concept!;
    const second = (await answer(guest, first.id, 'learned')).nextDiscovery.concept!;
    wait(1000);
    await answer(guest, second.id, 'already_known');

    await expect(guest.moveTo('account-1')).rejects.toThrow('offline');
    expect(open().hasProgress()).toBe(true);
    expect(open().movingTo()).toBe('account-1');

    failAt = 0;
    sent.length = 0;
    expect(await open().moveTo('account-1')).toBe(true);
    expect(sent.map((s) => [s.conceptId, s.action, s.idempotencyKey])).toEqual([
      [first.id, 'learned', `guest-${first.slug}`],
      [second.id, 'already_known', `guest-${second.slug}`],
    ]);
    expect(saved()).toBeUndefined();
  });

  it('leaves signing in, registering and the session to the server', () => {
    for (const path of ['/api/auth/me', '/api/auth/login', '/api/auth/register', '/api/auth/logout', '/api/domains', '/api/concepts?limit=9']) {
      expect(isGuestPath(path), path).toBe(false);
    }
    for (const path of ['/api/discovery/current', '/api/inventory?page=1', '/api/auth/profile', '/api/concepts/tabs']) {
      expect(isGuestPath(path), path).toBe(true);
    }
  });
});
