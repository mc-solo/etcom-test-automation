import 'dotenv/config';

export const BASE_URL = (process.env.BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');
export const API_BASE_URL = (process.env.API_BASE_URL ?? `${BASE_URL}/api/v1`).replace(/\/$/, '');

const LIVE_HOSTS = ['etcom.thephoneboss.net'];

export function isLiveTarget(): boolean {
  try {
    return LIVE_HOSTS.includes(new URL(BASE_URL).hostname);
  } catch {
    return false;
  }
}

/**
 * Write tests create and delete listings and accounts state.
 * They must never run against live, where real sellers post.
 * Live gets guest read-only smoke (@live) only.
 */
export function assertWriteTargetAllowed(): void {
  if (isLiveTarget()) {
    throw new Error(
      `Refusing to run a write test against live (${BASE_URL}). ` +
        'Point BASE_URL at a local seeded ET COM, or run npm run test:live-smoke.',
    );
  }
}
