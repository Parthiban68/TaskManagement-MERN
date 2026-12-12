const PREFIX = "grove.";

export function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — fail silently */
  }
}

export function removeStore(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export const STORE_KEYS = {
  session: "session",
  tasks: (userId) => `tasks.${userId}`,
  theme: "theme",
  seeded: (userId) => `seeded.${userId}`,
  favorites: "projectFavorites",
};
