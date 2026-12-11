// Tiny localStorage-backed persistence layer (demo backend).
// Swap these helpers with Supabase/Firebase calls without touching UI code.

const PREFIX = 'clubconnect_v1:';

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    // Quota exceeded or private mode – fail silently, keep app usable.
    console.warn('Storage write failed:', err);
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export function ensure(key, seedFactory) {
  const existing = read(key, null);
  if (existing && Array.isArray(existing) && existing.length > 0) return existing;
  if (existing && typeof existing === 'object') return existing;
  const seeded = typeof seedFactory === 'function' ? seedFactory() : seedFactory;
  write(key, seeded);
  return seeded;
}

export function resetAll() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

export const STORAGE_KEYS = {
  users: 'users',
  session: 'session',
  clubs: 'clubs',
  memberships: 'memberships',
  events: 'events',
  announcements: 'announcements',
  notifications: 'notifications',
  attendance: 'attendance',
  theme: 'theme',
  newsletter: 'newsletter',
};
