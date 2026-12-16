// Save state: unlocked levels, best scores and stars persist in localStorage
// under one versioned key; every read is defensive so a corrupt save is safe.
const SAVE_KEY = 'lantern-row-save-v1';
export function loadSaveState() {
  const fallback = { unlocked: 1, best: {}, stars: {}, muted: false };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      unlocked: Math.max(1, Math.min(6, parsed.unlocked || 1)),
      best: parsed.best || {},
      stars: parsed.stars || {},
      muted: Boolean(parsed.muted),
    };
  } catch { return fallback; }
}
export function storeSaveState(save) {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}
export function recordLevelResult(save, levelIndex, score, stars) {
  save.unlocked = Math.max(save.unlocked, Math.min(6, levelIndex + 2));
  save.best[levelIndex] = Math.max(save.best[levelIndex] || 0, score);
  save.stars[levelIndex] = Math.max(save.stars[levelIndex] || 0, stars);
  storeSaveState(save);
  return save;
}
export function starsForResult(foundCount, totalCount, heartsLeft, hintsUsed) {
  if (foundCount < totalCount) return 0;
  if (heartsLeft >= 3 && hintsUsed === 0) return 3;
  if (heartsLeft >= 2) return 2;
  return 1;
}
