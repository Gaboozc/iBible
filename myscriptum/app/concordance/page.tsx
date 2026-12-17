'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Search, BookOpen, ChevronLeft, BarChart3 } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage, type BibleVersion } from '@/lib/contexts/LanguageContext';

interface Occurrence {
  version: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

interface ConcordanceResponse {
  word: string;
  total: number;
  bookBreakdown: Record<string, number>;
  occurrences: Occurrence[];
}

function formatBookName(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function highlightWord(text: string, word: string): React.ReactNode {
  if (!word.trim()) return text;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(\\b${escaped}\\b)`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className="bg-yellow-200 rounded px-0.5 font-semibold">{part}</mark>
      : part
  );
}

export default function ConcordancePage() {
  const { mode } = useTheme();
  const { t, language } = useLanguage();
  const palette = getColors(mode);

  const [word, setWord] = useState('');
  const [data, setData] = useState<ConcordanceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [versionFilter, setVersionFilter] = useState<'all' | BibleVersion>('all');
  const [viewMode, setViewMode] = useState<'breakdown' | 'verses'>('breakdown');
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const doSearch = async (searchWord: string, version: string) => {
    if (searchWord.trim().length < 2) {
      setData(null);
      return;
    }
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ word: searchWord.trim(), version, limit: '200' });
      const response = await fetch(`/api/concordance?${params}`);
      const result: ConcordanceResponse = await response.json();
      setData(result);
    } catch {
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInput = (value: string) => {
    setWord(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value, versionFilter), 400);
  };

  const handleVersionChange = (v: 'all' | BibleVersion) => {
    setVersionFilter(v);
    if (word.trim().length >= 2) doSearch(word, v);
  };

  // Parse bookBreakdown into sorted list
  const breakdownList = data
    ? Object.entries(data.bookBreakdown)
        .map(([key, count]) => {
          const [version, book] = key.split(':');
          return { version, book, count };
        })
        .sort((a, b) => b.count - a.count)
    : [];

  const maxCount = breakdownList.length > 0 ? breakdownList[0].count : 1;

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header
        className="sticky top-0 z-50 border-b"
        style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}
      >
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/library" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="flex-1">
              <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
                {t('concordance.title')}
              </h1>
            </div>
          </div>
          <div className="mt-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" style={{ color: palette.text.light }} />
            <input
              ref={inputRef}
              type="search"
              value={word}
              onChange={(e) => handleInput(e.target.value)}
              placeholder={language === 'es' ? 'Buscar una palabra...' : 'Search a word...'}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition"
              style={{
                backgroundColor: palette.bg.primary + '40',
                color: palette.text.light,
                border: `1px solid ${palette.accent.primary}50`,
              }}
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Filters */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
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

          {data && data.total > 0 && (
            <div className="flex gap-1 ml-auto">
              <button
                onClick={() => setViewMode('breakdown')}
                className="flex items-center gap-1 px-2 py-1 text-xs rounded transition"
                style={{
                  backgroundColor: viewMode === 'breakdown' ? palette.accent.primary : 'transparent',
                  color: viewMode === 'breakdown' ? palette.bg.primary : palette.text.primary,
                  border: `1px solid ${palette.accent.primary}`,
                }}
              >
                <BarChart3 className="h-3 w-3" />
                {language === 'es' ? 'Resumen' : 'Summary'}
              </button>
              <button
                onClick={() => setViewMode('verses')}
                className="flex items-center gap-1 px-2 py-1 text-xs rounded transition"
                style={{
                  backgroundColor: viewMode === 'verses' ? palette.accent.primary : 'transparent',
                  color: viewMode === 'verses' ? palette.bg.primary : palette.text.primary,
                  border: `1px solid ${palette.accent.primary}`,
                }}
              >
                <BookOpen className="h-3 w-3" />
                {language === 'es' ? 'Versículos' : 'Verses'}
              </button>
            </div>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="text-center py-8" style={{ color: palette.text.primary }}>
            <div className="inline-block h-6 w-6 border-2 border-current border-r-transparent rounded-full animate-spin mb-2" />
          </div>
        )}

        {/* Total count */}
        {data && !isLoading && (
          <div className="mb-4 p-3 rounded-lg border" style={{ borderColor: palette.accent.primary, backgroundColor: palette.bg.secondary }}>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold" style={{ color: palette.accent.primary }}>{data.total}</span>
              <span className="text-sm" style={{ color: palette.text.primary }}>{t('concordance.occurrences')}</span>
              <span className="text-sm font-semibold" style={{ color: palette.text.secondary }}>
                &ldquo;{data.word}&rdquo;
              </span>
            </div>
          </div>
        )}

        {/* Breakdown view */}
        {data && !isLoading && viewMode === 'breakdown' && (
          <div className="space-y-1.5">
            {breakdownList.map(({ version, book, count }) => (
              <div
                key={`${version}:${book}`}
                className="flex items-center gap-3 p-2 rounded-lg"
                style={{ backgroundColor: palette.bg.secondary }}
              >
                <span className="text-[10px] font-bold w-12 text-center px-1 py-0.5 rounded"
                  style={{
                    backgroundColor: version === 'rv1909' ? palette.accent.primary + '20' : palette.accent.secondary + '20',
                    color: version === 'rv1909' ? palette.accent.primary : palette.accent.secondary,
                  }}
                >
                  {version.toUpperCase()}
                </span>
                <span className="text-sm font-medium w-32 truncate" style={{ color: palette.text.primary }}>
                  {formatBookName(book)}
                </span>
                <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ backgroundColor: palette.bg.primary }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max((count / maxCount) * 100, 4)}%`,
                      backgroundColor: version === 'rv1909' ? palette.accent.primary : palette.accent.secondary,
                    }}
                  />
                </div>
                <span className="text-xs font-bold min-w-[2rem] text-right" style={{ color: palette.text.secondary }}>
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Verses view */}
        {data && !isLoading && viewMode === 'verses' && (
          <div className="space-y-2">
            {data.occurrences.map((occ, idx) => (
              <Link
                key={`${occ.version}-${occ.book}-${occ.chapter}-${occ.verse}-${idx}`}
                href={`/study/${occ.book}/${occ.chapter}`}
                className="block rounded-lg border p-3 transition hover:shadow-md"
                style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '40' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold" style={{ color: palette.accent.primary }}>
                    {formatBookName(occ.book)} {occ.chapter}:{occ.verse}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                    style={{
                      backgroundColor: occ.version === 'rv1909' ? palette.accent.primary + '20' : palette.accent.secondary + '20',
                      color: occ.version === 'rv1909' ? palette.accent.primary : palette.accent.secondary,
                    }}
                  >
                    {occ.version.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                  {highlightWord(occ.text, word)}
                </p>
              </Link>
            ))}
          </div>
        )}

        {/* Empty */}
        {!data && !isLoading && (
          <div className="text-center py-16">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-10" style={{ color: palette.text.primary }} />
            <p className="text-sm" style={{ color: palette.text.primary, opacity: 0.6 }}>
              {language === 'es' 
                ? 'Busca una palabra para ver su concordancia bíblica'
                : 'Search a word to see its biblical concordance'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
