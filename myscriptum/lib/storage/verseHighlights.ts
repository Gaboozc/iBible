import { STORAGE_KEYS } from './keys';

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

interface HighlightEntry {
  color: HighlightColor;
}

const HIGHLIGHTS_KEY = STORAGE_KEYS.verseHighlights;

function buildKey(bookSlug: string, chapter: number, verse: number): string {
  return `${bookSlug}:${chapter}:${verse}`;
}

function getAllHighlights(): Record<string, HighlightEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem(HIGHLIGHTS_KEY);
    return stored ? (JSON.parse(stored) as Record<string, HighlightEntry>) : {};
  } catch {
    return {};
  }
}

function saveAllHighlights(data: Record<string, HighlightEntry>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(data));
}

export function getVerseHighlight(
  bookSlug: string,
  chapter: number,
  verse: number
): HighlightColor | null {
  const all = getAllHighlights();
  return all[buildKey(bookSlug, chapter, verse)]?.color ?? null;
}

export function setVerseHighlight(
  bookSlug: string,
  chapter: number,
  verse: number,
  color: HighlightColor | null
): void {
  const all = getAllHighlights();
  const key = buildKey(bookSlug, chapter, verse);
  if (color === null) {
    delete all[key];
  } else {
    all[key] = { color };
  }
  saveAllHighlights(all);
}

export function getHighlightsForChapter(
  bookSlug: string,
  chapter: number
): Record<number, HighlightColor> {
  const all = getAllHighlights();
  const result: Record<number, HighlightColor> = {};
  for (const [key, entry] of Object.entries(all)) {
    const [b, c, v] = key.split(':');
    if (b === bookSlug && Number(c) === chapter) {
      result[Number(v)] = entry.color;
    }
  }
  return result;
}
