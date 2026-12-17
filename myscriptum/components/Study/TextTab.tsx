'use client';

import { BookOpen, Highlighter, ChevronUp, ChevronDown, Share2, Check } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { VerseNotesDisplay } from './VerseNotesButton';
import { SkeletonBlock } from '@/components/ui/SkeletonBlock';
import {
  getVerseHighlight,
  setVerseHighlight,
  getHighlightsForChapter,
  type HighlightColor,
} from '@/lib/storage/verseHighlights';

interface Verse {
  number: number;
  text: string;
  textOriginal?: string;
  analysis: string;
}

interface TextTabProps {
  verses: Verse[];
  translationLabel?: string;
  isActive?: boolean;
  isLoading?: boolean;
  note?: string;
  onNoteChange?: (value: string) => void;
}

const HIGHLIGHT_COLORS: { color: HighlightColor; bg: string; border: string; label: string }[] = [
  { color: 'yellow', bg: 'bg-yellow-100', border: 'border-yellow-400', label: 'Amarillo' },
  { color: 'green', bg: 'bg-green-100', border: 'border-green-400', label: 'Verde' },
  { color: 'blue', bg: 'bg-blue-100', border: 'border-blue-400', label: 'Azul' },
  { color: 'pink', bg: 'bg-pink-100', border: 'border-pink-400', label: 'Rosa' },
];

function getHighlightClasses(color: HighlightColor | null) {
  if (!color) return 'bg-white border-slate-200 hover:border-slate-300';
  const config = HIGHLIGHT_COLORS.find((c) => c.color === color);
  return config ? `${config.bg} ${config.border}` : 'bg-white border-slate-200';
}

export function TextTab({
  verses,
  translationLabel = 'Reina-Valera 1909',
  isLoading = false,
  note = '',
  onNoteChange,
}: TextTabProps) {
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<Record<number, HighlightColor>>({});
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const { t, language } = useLanguage();
  const params = useParams();
  const bookSlug = params?.book ? (params.book as string) : '';
  const chapterNum = params?.chapter ? parseInt(params.chapter as string, 10) : 0;

  // Load highlights from localStorage when the chapter changes. Adjusting state
  // during render (instead of in an effect) avoids a cascading re-render and a
  // flash of un-highlighted verses. getHighlightsForChapter is SSR-safe ({} on server).
  const highlightKey = bookSlug && chapterNum ? `${bookSlug}:${chapterNum}` : null;
  if (highlightKey && highlightKey !== loadedKey) {
    setLoadedKey(highlightKey);
    setHighlights(getHighlightsForChapter(bookSlug, chapterNum));
  }

  const handleHighlight = (verseNumber: number, color: HighlightColor) => {
    const current = getVerseHighlight(bookSlug, chapterNum, verseNumber);
    const next = current === color ? null : color;
    setVerseHighlight(bookSlug, chapterNum, verseNumber, next);
    setHighlights((prev) => {
      if (next === null) {
        const copy = { ...prev };
        delete copy[verseNumber];
        return copy;
      }
      return { ...prev, [verseNumber]: next };
    });
  };

  const handleShare = async (verse: Verse) => {
    const bookName = bookSlug.charAt(0).toUpperCase() + bookSlug.slice(1);
    const text = `"${verse.text}" — ${bookName} ${chapterNum}:${verse.number} (${translationLabel})`;

    if (navigator.share) {
      try {
        await navigator.share({ text, title: `${bookName} ${chapterNum}:${verse.number}` });
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(text);
      setCopiedVerse(verse.number);
      setTimeout(() => setCopiedVerse(null), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 py-4" aria-label="Loading chapter">
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          <SkeletonBlock height="1rem" width="28%" />
          <SkeletonBlock height="0.9rem" width="92%" />
          <SkeletonBlock height="0.9rem" width="84%" />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          <SkeletonBlock height="0.9rem" width="88%" />
          <SkeletonBlock height="0.9rem" width="80%" />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          <SkeletonBlock height="0.9rem" width="90%" />
          <SkeletonBlock height="0.9rem" width="72%" />
        </div>
      </div>
    );
  }

  if (!verses || verses.length === 0) {
    return (
      <div className="py-8 text-center text-slate-700">
        <p>No hay versículos disponibles</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Introducción */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
        <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0 mt-0.5 sm:mt-1" />
        <div className="text-xs sm:text-sm flex-1">
          <p className="font-semibold text-blue-900 mb-1">📖 {translationLabel}</p>
          <p className="text-blue-800">{verses.length} versículos en este capítulo</p>
        </div>
      </div>

      {/* Versículos */}
      <div className="space-y-2 sm:space-y-3">
        {verses.map((verse) => {
          const highlightColor = highlights[verse.number] ?? null;
          return (
            <div
              key={verse.number}
              className={`rounded-lg border-2 p-3 sm:p-4 transition-all ${
                selectedVerse === verse.number
                  ? 'shadow-md'
                  : ''
              } ${getHighlightClasses(selectedVerse === verse.number && !highlightColor ? null : highlightColor)}`}
              style={selectedVerse === verse.number && !highlightColor ? { backgroundColor: '#eff6ff', borderColor: '#60a5fa' } : {}}
            >
              {/* Header con número, texto y botones */}
              <div className="space-y-2">
                <div className="flex items-start gap-3 justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-xs sm:text-sm font-bold text-blue-600 flex-shrink-0 pt-1 min-w-fit bg-blue-100 px-2 py-1 rounded">
                      {verse.number}
                    </span>
                    <p className="text-slate-900 leading-relaxed text-sm sm:text-base flex-1">
                      {verse.text}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={() => handleShare(verse)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                      aria-label={language === 'es' ? 'Compartir versículo' : 'Share verse'}
                      title={copiedVerse === verse.number ? (language === 'es' ? 'Copiado!' : 'Copied!') : (language === 'es' ? 'Compartir' : 'Share')}
                    >
                      {copiedVerse === verse.number ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Share2 className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedVerse(selectedVerse === verse.number ? null : verse.number)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                      aria-label={selectedVerse === verse.number ? 'Colapsar versículo' : 'Expandir versículo'}
                    >
                      {selectedVerse === verse.number ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Detalles expandibles */}
                {selectedVerse === verse.number && (
                  <div className="mt-4 pt-4 border-t border-blue-200 space-y-3 animate-in fade-in duration-200">
                    {/* Resaltadores */}
                    <div className="flex items-center gap-2">
                      <Highlighter className="h-4 w-4 text-slate-500 flex-shrink-0" />
                      <span className="text-xs text-slate-600 font-medium">{language === 'es' ? 'Resaltar:' : 'Highlight:'}</span>
                      <div className="flex gap-1.5">
                        {HIGHLIGHT_COLORS.map(({ color, bg, border }) => (
                          <button
                            key={color}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleHighlight(verse.number, color); }}
                            aria-label={`Resaltar en ${color}`}
                            className={`h-5 w-5 rounded-full border-2 transition-transform hover:scale-110 ${bg} ${
                              highlightColor === color ? border + ' scale-110' : 'border-transparent'
                            }`}
                          />
                        ))}
                        {highlightColor && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleHighlight(verse.number, highlightColor); }}
                            className="text-xs text-slate-500 hover:text-slate-700 px-1"
                            aria-label={language === 'es' ? 'Quitar resaltado' : 'Remove highlight'}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Análisis */}
                    {verse.analysis && (
                      <div className="bg-blue-100/50 rounded p-3">
                        <p className="text-xs font-semibold text-blue-900 mb-1">📊 Análisis</p>
                        <p className="text-xs sm:text-sm text-blue-800">{verse.analysis}</p>
                      </div>
                    )}

                    {/* Texto Original */}
                    {verse.textOriginal && (
                      <div className="bg-slate-100/50 rounded p-3">
                        <p className="text-xs font-semibold text-slate-900 mb-1">🔤 Hebreo Original</p>
                        <p className="text-xs sm:text-sm text-slate-700 font-mono">{verse.textOriginal}</p>
                      </div>
                    )}

                    {/* Notas del versículo */}
                    <VerseNotesDisplay
                      bookSlug={bookSlug}
                      chapter={chapterNum}
                      verse={verse.number}
                    />

                    {/* Navegación mejorada */}
                    <div className="flex items-center justify-between gap-2 pt-2">
                      <div className="flex gap-2">
                        {verse.number > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVerse(verse.number - 1);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition font-medium"
                          >
                            <ChevronUp className="h-4 w-4" />
                            {t('study.prev') || 'Anterior'}
                          </button>
                        )}
                      </div>

                      <span className="text-xs text-slate-600 font-medium">
                        {verse.number} {language === 'es' ? 'de' : 'of'} {verses.length}
                      </span>

                      <div className="flex gap-2">
                        {verse.number < verses.length && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVerse(verse.number + 1);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition font-medium"
                          >
                            {t('study.next') || 'Siguiente'}
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Notas personales del capítulo */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 sm:p-4 space-y-2">
        <div className="text-sm font-semibold text-slate-900">📝 {language === 'es' ? 'Notas del Capítulo' : 'Chapter Notes'}</div>
        <textarea
          value={note}
          onChange={(event) => onNoteChange?.(event.target.value)}
          placeholder={t('study.notes.placeholder')}
          className="w-full min-h-[100px] sm:min-h-[120px] p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y text-xs sm:text-sm"
        />
      </div>

      {/* Sugerencia */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 sm:p-4 text-[11px] sm:text-xs text-amber-800">
        <p className="flex items-center gap-2 font-medium">
          <Highlighter className="h-4 w-4 flex-shrink-0" />
          {language === 'es'
            ? '💡 Haz clic en cualquier versículo para ver análisis, resaltar y hacer notas individuales.'
            : '💡 Click any verse to see analysis, highlight, and add individual notes.'}
        </p>
      </div>
    </div>
  );
}
