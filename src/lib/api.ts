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

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers,
  });

  const text = await res.text();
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
