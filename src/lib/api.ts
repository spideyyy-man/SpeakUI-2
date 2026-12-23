import { createGuest, isGuestPath } from './guest';

export class ApiRequestError extends Error {
  statusCode: number;
  code: string;
  issues?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    statusCode: number,
    code = 'REQUEST_ERROR',
    issues?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.code = code;
    this.issues = issues;
  }
}

let guest: ReturnType<typeof createGuest> | undefined;
/** The visitor's own progress in this browser. Made on first use, because guest.ts and this file import each other. */
export function guestStore() {
  guest ??= createGuest({ storage: () => window.localStorage, fetchJson: serverFetch });
  return guest;
}

let settleGuestMode: (isGuest: boolean) => void;
/** Settled by AuthContext once the server has said who is here; learning requests wait for it. */
let guestMode = new Promise<boolean>((resolve) => {
  settleGuestMode = resolve;
});
export function setGuestMode(isGuest: boolean): void {
  settleGuestMode(isGuest);
  guestMode = Promise.resolve(isGuest);
}

/** Every request of the app. A guest's learning is answered from their own browser, in the server's shapes. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  // The public library needs nothing added until this browser holds progress.
  const plainLibrary = /^\/api\/(explore|concepts\/)/.test(path) && !guestStore().hasProgress();
  if (isGuestPath(path) && !plainLibrary && (await guestMode)) {
    return (await guestStore().request(path, init)) as T;
  }
  return serverFetch<T>(path, init);
}

async function serverFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  let text: string;
  try {
    res = await fetch(path, {
      ...init,
      credentials: 'include',
      headers,
    });
    text = await res.text();
  } catch {
    // The browser's own words for this ("Failed to fetch") mean nothing to a reader.
    throw new ApiRequestError('SpeakUI can’t be reached. Check your connection and try again.', 0, 'NETWORK');
  }
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const errPayload = (json as {
      error?: { message?: string; code?: string; issues?: Array<{ path: string; message: string }> };
    })?.error;
    throw new ApiRequestError(
      errPayload?.message ?? `Request failed (${res.status})`,
      res.status,
      errPayload?.code ?? 'HTTP_ERROR',
      errPayload?.issues
    );
  }

  return json as T;
}

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
