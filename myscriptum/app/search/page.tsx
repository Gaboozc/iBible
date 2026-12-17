'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Search, BookOpen, ChevronLeft, Filter } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage, type BibleVersion } from '@/lib/contexts/LanguageContext';

interface SearchResult {
  version: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const words = query.trim().split(/\s+/).filter(Boolean);
  // Create a regex that matches any of the query words (case-insensitive, diacritics-aware)
  const pattern = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, i) => 
    regex.test(part) 
      ? <mark key={i} className="bg-yellow-200 rounded px-0.5">{part}</mark>
      : part
  );
}

function formatBookName(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\d+\s/g, match => match.trim() + ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

export default function SearchPage() {
  const { mode } = useTheme();
  const { t, language } = useLanguage();
  const palette = getColors(mode);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [versionFilter, setVersionFilter] = useState<'all' | BibleVersion>('all');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const doSearch = useCallback(async (searchQuery: string, version: string) => {
    if (searchQuery.trim().length < 2) {
      setResults([]);
      setTotal(0);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams({
        q: searchQuery.trim(),
        version,
        limit: '100',
      });
      const response = await fetch(`/api/search?${params}`);
      const data: SearchResponse = await response.json();
      setResults(data.results);
      setTotal(data.total);
      setHasSearched(true);
    } catch {
      setResults([]);
      setTotal(0);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(value, versionFilter);
    }, 350);
  };

  const handleVersionChange = (version: 'all' | BibleVersion) => {
    setVersionFilter(version);
    if (query.trim().length >= 2) {
      doSearch(query, version);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}
      >
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/library"
              className="p-2 rounded-lg transition"
              style={{ color: palette.text.light }}
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" style={{ color: palette.text.light }} />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder={t('search.placeholder')}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition"
                style={{
                  backgroundColor: palette.bg.primary + '40',
                  color: palette.text.light,
                  border: `1px solid ${palette.accent.primary}50`,
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Version filter */}
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4 opacity-60" style={{ color: palette.text.primary }} />
          {(['all', 'rv1909', 'kjv'] as const).map((v) => (
            <button
              key={v}
              onClick={() => handleVersionChange(v)}
              className="px-3 py-1 text-xs font-medium rounded-lg transition"
              style={{
                backgroundColor: versionFilter === v ? palette.accent.primary : 'transparent',
                color: versionFilter === v ? palette.bg.primary : palette.text.primary,
                border: `1px solid ${palette.accent.primary}`,
              }}
            >
              {v === 'all' ? (language === 'es' ? 'Todas' : 'All') : v.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Searching state */}
        {isSearching && (
          <div className="text-center py-8" style={{ color: palette.text.primary }}>
            <div className="inline-block h-6 w-6 border-2 border-current border-r-transparent rounded-full animate-spin mb-2" />
            <p className="text-sm">{t('search.searching')}</p>
          </div>
        )}

        {/* Results count */}
        {hasSearched && !isSearching && (
          <div className="mb-4 text-sm" style={{ color: palette.text.primary }}>
            <span className="font-semibold">{total}</span> {t('search.results')}
            {total > results.length && (
              <span className="opacity-60"> ({language === 'es' ? `mostrando ${results.length}` : `showing ${results.length}`})</span>
            )}
          </div>
        )}

        {/* Results */}
        {!isSearching && results.length > 0 && (
          <div className="space-y-2">
            {results.map((result, idx) => (
              <Link
                key={`${result.version}-${result.book}-${result.chapter}-${result.verse}-${idx}`}
                href={`/study/${result.book}/${result.chapter}`}
                className="block rounded-lg border p-3 transition hover:shadow-md"
                style={{
                  backgroundColor: palette.bg.secondary,
                  borderColor: palette.accent.primary + '40',
                }}
              >
                <div className="flex items-start gap-2">
                  <BookOpen className="h-4 w-4 flex-shrink-0 mt-0.5 opacity-60" style={{ color: palette.accent.primary }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold" style={{ color: palette.accent.primary }}>
                        {formatBookName(result.book)} {result.chapter}:{result.verse}
                      </span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                        style={{
                          backgroundColor: result.version === 'rv1909' ? palette.accent.primary + '20' : palette.accent.secondary + '20',
                          color: result.version === 'rv1909' ? palette.accent.primary : palette.accent.secondary,
                        }}
                      >
                        {result.version.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                      {highlightMatch(result.text, query)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* No results */}
        {hasSearched && !isSearching && results.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 mx-auto mb-3 opacity-20" style={{ color: palette.text.primary }} />
            <p className="text-sm font-medium" style={{ color: palette.text.primary }}>
              {t('search.noResults')}
            </p>
          </div>
        )}

        {/* Empty state */}
        {!hasSearched && !isSearching && (
          <div className="text-center py-16">
            <Search className="h-16 w-16 mx-auto mb-4 opacity-10" style={{ color: palette.text.primary }} />
            <p className="text-sm" style={{ color: palette.text.primary, opacity: 0.6 }}>
              {t('search.hint')}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
