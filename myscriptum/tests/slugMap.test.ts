import { describe, it, expect } from 'vitest';
import {
  toCanonicalSlug,
  toSpanishSlug,
  toEnglishSlug,
  isKnownBookSlug,
  CANONICAL_BOOK_SLUGS,
} from '@/lib/bible/slugMap';

describe('slugMap canonicalization', () => {
  it('maps English book slugs to the canonical slug', () => {
    expect(toCanonicalSlug('john')).toBe('juan');
    expect(toCanonicalSlug('matthew')).toBe('mateo');
    expect(toCanonicalSlug('romans')).toBe('romanos');
    expect(toCanonicalSlug('psalms')).toBe('salmos');
    expect(toCanonicalSlug('genesis')).toBe('genesis');
  });

  it('maps Spanish book slugs to the canonical slug', () => {
    expect(toCanonicalSlug('juan')).toBe('juan');
    expect(toCanonicalSlug('mateo')).toBe('mateo');
    expect(toCanonicalSlug('apocalipsis')).toBe('revelation');
    expect(toCanonicalSlug('exodo')).toBe('exodo');
  });

  it('is the regression guard for the Home → Study slug bug', () => {
    // verse-of-day historically returned English slugs; navigation used them directly.
    for (const enSlug of ['john', 'matthew', 'romans', 'genesis', 'psalms']) {
      const canonical = toCanonicalSlug(enSlug);
      expect(isKnownBookSlug(canonical)).toBe(true);
      expect(CANONICAL_BOOK_SLUGS).toContain(canonical);
    }
  });
});

describe('slugMap normalization', () => {
  it('normalizes accents, casing and whitespace', () => {
    expect(toCanonicalSlug('Éxodo')).toBe('exodo');
    expect(toCanonicalSlug('  GÉNESIS  ')).toBe('genesis');
    expect(toCanonicalSlug('Song of Songs')).toBe('cantares');
  });

  it('normalizes ordinal prefixes (first/second/third, roman numerals)', () => {
    expect(toCanonicalSlug('first-john')).toBe('1-john');
    expect(toCanonicalSlug('second-corinthians')).toBe('2-corinthians');
    expect(toCanonicalSlug('iii-john')).toBe('3-john');
    expect(toCanonicalSlug('1-juan')).toBe('1-john');
    expect(toCanonicalSlug('2-corintios')).toBe('2-corinthians');
  });
});

describe('slugMap localized output', () => {
  it('returns Spanish and English display slugs from any input', () => {
    expect(toSpanishSlug('john')).toBe('juan');
    expect(toEnglishSlug('juan')).toBe('john');
    expect(toSpanishSlug('revelation')).toBe('apocalipsis');
    expect(toEnglishSlug('apocalipsis')).toBe('revelation');
  });

  it('round-trips every canonical slug through ES and EN', () => {
    for (const canonical of CANONICAL_BOOK_SLUGS) {
      expect(toCanonicalSlug(toSpanishSlug(canonical))).toBe(canonical);
      expect(toCanonicalSlug(toEnglishSlug(canonical))).toBe(canonical);
    }
  });

  it('covers the full 66-book canon', () => {
    expect(CANONICAL_BOOK_SLUGS).toHaveLength(66);
  });
});

describe('slugMap unknown input', () => {
  it('reports unknown slugs as not known but does not throw', () => {
    expect(isKnownBookSlug('not-a-book')).toBe(false);
    expect(() => toCanonicalSlug('not-a-book')).not.toThrow();
  });
});
