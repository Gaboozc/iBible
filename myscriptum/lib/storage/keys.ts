/**
 * Single source of truth for every localStorage key used by the app.
 *
 * IMPORTANT: keep the string VALUES stable. Changing a value orphans existing
 * users' saved data (progress, notes, journal, etc.). Two historical namespaces
 * coexist: `ibible:` predates the rename to `myscriptum:`. When a real backend
 * lands (Fase 4), this map is the migration checklist.
 */
export const STORAGE_KEYS = {
  /** Reading progress, chapter notes, reflection answers, theme/lang prefs. */
  appData: 'myscriptum:data',
  /** SOAP journal entries. */
  journal: 'myscriptum:soap',
  /** Memorization verses + spaced-repetition state. */
  memorization: 'myscriptum:memorization',
  /** Reading-plan progress. */
  readingPlans: 'myscriptum:reading-plans',
  /** Per-verse highlight colors. */
  verseHighlights: 'ibible:verse-highlights',
  /** Per-verse notes. */
  verseNotes: 'ibible:verse-notes',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
