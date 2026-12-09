/**
 * MySQL (`edugrow_db`) REST sync & Adminer connection helper.
 * Primary API: `/api` (Vite proxy -> `http://127.0.0.1:8088/api.php`),
 * Fallback direct URL: `http://localhost:8088/api.php`.
 */
import { useSyncExternalStore } from 'react';

export const ADMINER_URL = 'http://localhost:8088/';

interface DbStatus {
  connected: boolean;
  dbName: string;
  adminerUrl: string;
  lastSync?: string;
}

let status: DbStatus = {
  connected: false,
  dbName: 'edugrow_db',
  adminerUrl: ADMINER_URL,
};

const subs = new Set<() => void>();
function setStatus(patch: Partial<DbStatus>) {
  status = { ...status, ...patch };
  subs.forEach((f) => f());
}

export function useDbStatus(): DbStatus {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => status,
  );
}

export async function apiRequest<T = Record<string, unknown>>(
  action: string,
  body?: unknown,
): Promise<T | null> {
  const init: RequestInit = body
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    : { method: 'GET' };

  const endpoints = [`/api?action=${action}`, `http://localhost:8088/api.php?action=${action}`];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, init);
      const json = await res.json();
      setStatus({
        connected: true,
        lastSync: new Date().toLocaleTimeString('id-ID'),
      });
      return json as T;
    } catch {
      /* try fallback endpoint */
    }
  }
  setStatus({ connected: false });
  return null;
}
