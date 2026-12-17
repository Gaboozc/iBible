'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Columns2, ArrowLeftRight } from 'lucide-react';
import { loadChapterText, type ChapterText, type BibleVersion } from '@/lib/bible/loader';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { SkeletonBlock } from '@/components/ui/SkeletonBlock';

interface CompareTabProps {
  isActive: boolean;
}

export function CompareTab({ isActive }: CompareTabProps) {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const params = useParams();
  const bookSlug = (params?.book as string) ?? '';
  const chapterNum = params?.chapter ? parseInt(params.chapter as string, 10) : 0;

  const [leftVersion, setLeftVersion] = useState<BibleVersion>('rv1909');
  const [rightVersion, setRightVersion] = useState<BibleVersion>('kjv');
  const [leftData, setLeftData] = useState<ChapterText | null>(null);
  const [rightData, setRightData] = useState<ChapterText | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'interleaved'>('side-by-side');

  // Derive loading state from whether the data on screen matches the requested
  // chapter/versions, so we never call setState synchronously inside the effect.
  const loadKey = bookSlug && chapterNum ? `${bookSlug}:${chapterNum}:${leftVersion}:${rightVersion}` : null;
  const isLoading = Boolean(isActive && loadKey && loadedKey !== loadKey);

  useEffect(() => {
    if (!isActive || !bookSlug || !chapterNum || !loadKey) return;

    let cancelled = false;

    Promise.all([
      loadChapterText(leftVersion, bookSlug, chapterNum),
      loadChapterText(rightVersion, bookSlug, chapterNum),
    ]).then(([left, right]) => {
      if (!cancelled) {
        setLeftData(left);
        setRightData(right);
        setLoadedKey(loadKey);
      }
    });

    return () => { cancelled = true; };
  }, [isActive, bookSlug, chapterNum, leftVersion, rightVersion, loadKey]);

  const swapVersions = () => {
    setLeftVersion(rightVersion);
    setRightVersion(leftVersion);
  };

  const versionLabel = (v: BibleVersion) =>
    v === 'rv1909' ? 'Reina-Valera 1909' : 'King James Version';

  const versionShort = (v: BibleVersion) =>
    v === 'rv1909' ? 'RV1909' : 'KJV';

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <SkeletonBlock width="60%" height="1.2rem" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <SkeletonBlock width="100%" height="3rem" />
            <SkeletonBlock width="100%" height="3rem" />
            <SkeletonBlock width="100%" height="3rem" />
          </div>
          <div className="space-y-2">
            <SkeletonBlock width="100%" height="3rem" />
            <SkeletonBlock width="100%" height="3rem" />
            <SkeletonBlock width="100%" height="3rem" />
          </div>
        </div>
      </div>
    );
  }

  const leftVerses = leftData?.verses ?? [];
  const rightVerses = rightData?.verses ?? [];
  const maxVerses = Math.max(leftVerses.length, rightVerses.length);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span
            className="text-xs font-bold px-2 py-1 rounded"
            style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
          >
            {versionShort(leftVersion)}
          </span>
          <button
            onClick={swapVersions}
            className="p-1.5 rounded-lg transition hover:opacity-80"
            style={{ backgroundColor: palette.bg.primary, color: palette.text.secondary }}
            title={language === 'es' ? 'Intercambiar versiones' : 'Swap versions'}
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <span
            className="text-xs font-bold px-2 py-1 rounded"
            style={{ backgroundColor: palette.accent.secondary, color: '#fff' }}
          >
            {versionShort(rightVersion)}
          </span>
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => setViewMode('side-by-side')}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded transition"
            style={{
              backgroundColor: viewMode === 'side-by-side' ? palette.accent.primary : 'transparent',
              color: viewMode === 'side-by-side' ? palette.bg.primary : palette.text.primary,
              border: `1px solid ${palette.accent.primary}`,
            }}
          >
            <Columns2 className="h-3 w-3" />
            {language === 'es' ? 'Paralelo' : 'Side by side'}
          </button>
          <button
            onClick={() => setViewMode('interleaved')}
            className="px-2 py-1 text-xs rounded transition"
            style={{
              backgroundColor: viewMode === 'interleaved' ? palette.accent.primary : 'transparent',
              color: viewMode === 'interleaved' ? palette.bg.primary : palette.text.primary,
              border: `1px solid ${palette.accent.primary}`,
            }}
          >
            {language === 'es' ? 'Intercalado' : 'Interleaved'}
          </button>
        </div>
      </div>

      {/* No data warning */}
      {(!leftData || !rightData) && (
        <div
          className="rounded-lg border p-3 text-sm"
          style={{ borderColor: palette.accent.primary, color: palette.text.primary }}
        >
          {!leftData && <p>{language === 'es' ? `No hay datos para ${versionLabel(leftVersion)}` : `No data for ${versionLabel(leftVersion)}`}</p>}
          {!rightData && <p>{language === 'es' ? `No hay datos para ${versionLabel(rightVersion)}` : `No data for ${versionLabel(rightVersion)}`}</p>}
        </div>
      )}

      {/* Side by Side view */}
      {viewMode === 'side-by-side' && (
        <div>
          {/* Desktop headers */}
          <div className="hidden md:grid md:grid-cols-2 gap-4 mb-3">
            <div
              className="text-sm font-semibold px-3 py-2 rounded-t"
              style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
            >
              {versionLabel(leftVersion)}
            </div>
            <div
              className="text-sm font-semibold px-3 py-2 rounded-t"
              style={{ backgroundColor: palette.accent.secondary, color: '#fff' }}
            >
              {versionLabel(rightVersion)}
            </div>
          </div>

          <div className="space-y-2">
            {Array.from({ length: maxVerses }, (_, i) => {
              const lv = leftVerses[i];
              const rv = rightVerses[i];
              const verseNum = (lv?.number ?? rv?.number ?? i + 1);
              return (
                <div
                  key={verseNum}
                  className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 rounded-lg border p-3"
                  style={{ borderColor: palette.accent.primary, backgroundColor: palette.bg.secondary }}
                >
                  {/* Left */}
                  <div className="space-y-1">
                    <div className="md:hidden text-[10px] font-bold opacity-60" style={{ color: palette.text.primary }}>
                      {versionShort(leftVersion)}
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className="text-xs font-bold flex-shrink-0 min-w-[1.5rem] text-center px-1 py-0.5 rounded"
                        style={{ backgroundColor: palette.accent.primary + '20', color: palette.accent.primary }}
                      >
                        {verseNum}
                      </span>
                      <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                        {lv?.text ?? '—'}
                      </p>
                    </div>
                  </div>
                  {/* Right */}
                  <div className="space-y-1 md:border-l md:pl-4" style={{ borderColor: palette.accent.primary + '40' }}>
                    <div className="md:hidden text-[10px] font-bold opacity-60" style={{ color: palette.text.primary }}>
                      {versionShort(rightVersion)}
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className="text-xs font-bold flex-shrink-0 min-w-[1.5rem] text-center px-1 py-0.5 rounded md:hidden"
                        style={{ backgroundColor: palette.accent.secondary + '20', color: palette.accent.secondary }}
                      >
                        {verseNum}
                      </span>
                      <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                        {rv?.text ?? '—'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interleaved view */}
      {viewMode === 'interleaved' && (
        <div className="space-y-3">
          {Array.from({ length: maxVerses }, (_, i) => {
            const lv = leftVerses[i];
            const rv = rightVerses[i];
            const verseNum = (lv?.number ?? rv?.number ?? i + 1);
            return (
              <div
                key={verseNum}
                className="rounded-lg border p-3 space-y-2"
                style={{ borderColor: palette.accent.primary, backgroundColor: palette.bg.secondary }}
              >
                <div className="flex items-start gap-2">
                  <span
                    className="text-xs font-bold flex-shrink-0 min-w-[1.5rem] text-center px-1 py-0.5 rounded mt-0.5"
                    style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
                  >
                    {verseNum}
                  </span>
                  <div className="space-y-1.5 flex-1">
                    <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                      <span className="text-[10px] font-bold opacity-50 mr-1">{versionShort(leftVersion)}</span>
                      {lv?.text ?? '—'}
                    </p>
                    <p
                      className="text-sm leading-relaxed pl-2 border-l-2"
                      style={{ color: palette.text.primary, borderColor: palette.accent.secondary, opacity: 0.85 }}
                    >
                      <span className="text-[10px] font-bold opacity-50 mr-1">{versionShort(rightVersion)}</span>
                      {rv?.text ?? '—'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info */}
      <div
        className="rounded-lg border p-3 text-xs"
        style={{ borderColor: palette.accent.primary + '60', color: palette.text.primary, opacity: 0.7 }}
      >
        {language === 'es'
          ? `💡 Comparando ${leftVerses.length} versículos (${versionShort(leftVersion)}) con ${rightVerses.length} versículos (${versionShort(rightVersion)})`
          : `💡 Comparing ${leftVerses.length} verses (${versionShort(leftVersion)}) with ${rightVerses.length} verses (${versionShort(rightVersion)})`}
      </div>
    </div>
  );
}
