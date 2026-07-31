import type { CustomList, ExportRecord, SavedFilter } from "../types";

const keys = {
  session: "seek-demo-session",
  favorites: "seek-favorites",
  lists: "seek-lists",
  filters: "seek-saved-filters",
  exports: "seek-export-records",
  privacySeen: "seek-privacy-seen",
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const sessionStore = {
  isLoggedIn: () => sessionStorage.getItem(keys.session) === "true",
  login: () => sessionStorage.setItem(keys.session, "true"),
  logout: () => sessionStorage.removeItem(keys.session),
};

export const favoriteStore = {
  read: () => readJson<string[]>(keys.favorites, []),
  write: (ids: string[]) => writeJson(keys.favorites, ids),
};

export const listStore = {
  read: () => readJson<CustomList[]>(keys.lists, []),
  write: (lists: CustomList[]) => writeJson(keys.lists, lists),
};

export const savedFilterStore = {
  read: () => readJson<SavedFilter[]>(keys.filters, []),
  write: (filters: SavedFilter[]) => writeJson(keys.filters, filters),
};

export const exportStore = {
  read: () => readJson<ExportRecord[]>(keys.exports, []),
  write: (records: ExportRecord[]) => writeJson(keys.exports, records),
};

export const privacyStore = {
  hasSeen: () => localStorage.getItem(keys.privacySeen) === "true",
  markSeen: () => localStorage.setItem(keys.privacySeen, "true"),
};
