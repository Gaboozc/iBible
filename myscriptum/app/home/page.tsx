'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, RefreshCw, ArrowRight, BookMarked, Search, BarChart3, PenLine, Calendar, Brain, Clock, BookOpenCheck, BookA } from 'lucide-react';
import { Fraunces, Manrope } from 'next/font/google';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { getLastViewedChapter, setLastViewedChapter, getReflectionAnswers } from '@/lib/storage/localStore';
import { fetchBibleCatalog } from '@/app/actions/catalog';
import { toCanonicalSlug } from '@/lib/bible/slugMap';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['600', '700'] });
const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600'] });

type VerseOfDay = {
  bookSlug: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  version: 'rv1909' | 'kjv';
};

type RecentChapter = {
  bookId: string;
  bookName: string;
  chapter: number;
  answeredQuestions: number;
  totalQuestions: number;
} | null;

export default function HomePage() {
  const { bibleVersion, setBibleVersion, t, language } = useLanguage();
  const [verse, setVerse] = useState<VerseOfDay | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [recent, setRecent] = useState<RecentChapter>(null);

  // Load recent chapter info
  useEffect(() => {
    const loadRecent = async () => {
      const lastChapterKey = getLastViewedChapter();
      if (lastChapterKey) {
        const [bookId, chapterStr] = lastChapterKey.split(':');
        const chapter = Number(chapterStr);
        
        if (!Number.isNaN(chapter)) {
          try {
            const catalog = await fetchBibleCatalog();
            // Search through all testaments and books
            for (const testament of catalog) {
              const book = testament.books.find((b) => b.id === bookId);
              if (book) {
                const answers = getReflectionAnswers(lastChapterKey);
                const totalQuestions = 6; // Assuming standard 6 questions
                const answeredQuestions = Object.keys(answers).length;
                
                setRecent({
                  bookId,
                  bookName: book.name,
                  chapter,
                  answeredQuestions,
                  totalQuestions,
                });
                break;
              }
            }
          } catch (error) {
            console.error('Failed to load recent chapter:', error);
          }
        }
      }
    };
    loadRecent();
  }, [language]);

  const loadVerse = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const response = await fetch(`/api/verse-of-day?version=${bibleVersion}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Failed to load verse');
      }
      const data = (await response.json()) as VerseOfDay;
      setVerse(data);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [bibleVersion]);

  useEffect(() => {
    loadVerse();
  }, [loadVerse]);

  const verseReference = useMemo(() => {
    if (!verse) return '';
    return `${verse.bookName} ${verse.chapter}:${verse.verse}`;
  }, [verse]);

  return (
    <div className={`${manrope.className} min-h-screen bg-[#F4EFE6] text-[#201A16] relative overflow-hidden pb-20 md:pb-0`}>
      <div className="absolute inset-0">
        <div className="absolute -top-32 -right-24 h-72 w-72 rounded-full bg-[#E0C39A]/50 blur-3xl" />
        <div className="absolute top-1/2 -left-24 h-64 w-64 rounded-full bg-[#6C9FA1]/35 blur-3xl" />
        <div className="absolute bottom-0 right-10 h-80 w-80 rounded-full bg-[#8B5E3C]/20 blur-3xl" />
      </div>

      <header className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 sm:py-8 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-[#201A16] text-[#F4EFE6] flex items-center justify-center">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="leading-tight">
              <p className={`${fraunces.className} text-lg sm:text-xl`}>MyScriptum</p>
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#7A5B3A]">Biblia Viva</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 text-sm">
            <div className="flex items-center gap-1 rounded-full border border-[#7A5B3A]/40 p-1">
              <button
                type="button"
                onClick={() => setBibleVersion('rv1909')}
                className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold transition ${
                  bibleVersion === 'rv1909'
                    ? 'bg-[#201A16] text-[#F4EFE6]'
                    : 'text-[#7A5B3A] hover:text-[#201A16]'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setBibleVersion('kjv')}
                className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold transition ${
                  bibleVersion === 'kjv'
                    ? 'bg-[#201A16] text-[#F4EFE6]'
                    : 'text-[#7A5B3A] hover:text-[#201A16]'
                }`}
              >
                EN
              </button>
            </div>
            <Link
              href="/library"
              className="hidden sm:inline-flex rounded-full border border-[#7A5B3A]/40 px-4 py-2 text-[#3E2E1F] hover:bg-[#EADFCB] transition"
            >
              {t('home.explore')}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-8 sm:pb-16 pt-4 sm:pt-8 grid lg:grid-cols-[1.15fr_0.85fr] gap-6 sm:gap-10">
          <div className="space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7A5B3A]/40 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#7A5B3A]">
              {t('home.welcomeLabel')}
            </div>
            <h1 className={`${fraunces.className} text-3xl sm:text-4xl lg:text-6xl text-[#2A1C12] leading-tight`}>
              {t('home.title')}
            </h1>
            <p className="text-base sm:text-lg text-[#4B3A2A] max-w-xl">
              {t('home.subtitle')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/library"
                className="inline-flex items-center gap-2 rounded-full bg-[#201A16] text-[#F4EFE6] px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold transition hover:translate-y-[-2px] active:translate-y-0"
              >
                {t('home.start')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl sm:rounded-3xl border border-[#7A5B3A]/30 bg-white/80 backdrop-blur-xl p-4 sm:p-6 shadow-[0_20px_60px_rgba(32,26,22,0.15)]">
            <div className="flex items-center justify-between text-sm text-[#7A5B3A]">
              <span className="text-xs sm:text-sm uppercase tracking-[0.2em]">{t('home.verseLabel')}</span>
              <button
                onClick={loadVerse}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-[#201A16] transition active:scale-95"
                type="button"
              >
                <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{t('home.refresh')}</span>
              </button>
            </div>

            <div className="mt-4 sm:mt-6 min-h-[180px] sm:min-h-[220px] flex flex-col">
              {isLoading ? (
                <p className="text-sm text-[#6C5A46]">{t('home.loading')}</p>
              ) : hasError ? (
                <p className="text-sm text-[#9B4D2C]">{t('home.error')}</p>
              ) : verse ? (
                <>
                  <p className={`${fraunces.className} text-xl sm:text-2xl text-[#2A1C12] leading-snug`}>
                    &quot;{verse.text}&quot;
                  </p>
                  <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-[#6C5A46]">{verseReference}</p>
                </>
              ) : null}
            </div>

            <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 sm:gap-3">
              <Link
                href={verse ? `/study/${toCanonicalSlug(verse.bookSlug)}/${verse.chapter}` : '/library'}
                className="inline-flex items-center gap-2 rounded-full bg-[#7A5B3A] text-white px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold hover:bg-[#63452C] transition active:scale-95"
              >
                {t('home.viewMore')}
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </Link>
              <span className="inline-flex items-center rounded-full border border-[#7A5B3A]/30 px-3 sm:px-4 py-2 text-xs text-[#6C5A46]">
                {verse ? verse.version.toUpperCase() : bibleVersion.toUpperCase()}
              </span>
            </div>
          </div>
        </section>

        {/* Recent Section */}
        {recent && (
          <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-8 sm:pb-16">
            <div className="space-y-3 sm:space-y-4">
              <h2 className={`${fraunces.className} text-xl sm:text-2xl text-[#2A1C12]`}>
                {t('home.recent.title')}
              </h2>
              <div className="rounded-2xl sm:rounded-3xl border border-[#7A5B3A]/30 bg-white/80 backdrop-blur-xl p-4 sm:p-6 shadow-[0_20px_60px_rgba(32,26,22,0.15)]">
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="flex-shrink-0 mt-1 sm:mt-2">
                    <BookMarked className="h-5 w-5 text-[#7A5B3A]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base sm:text-lg text-[#2A1C12] font-semibold">
                      {recent.bookName} {recent.chapter}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6C5A46] mt-1">
                      {t('home.recent.lastChapter')}
                    </p>
                    {recent.answeredQuestions > 0 && (
                      <p className="text-[10px] sm:text-xs text-[#7A5B3A] mt-2">
                        {recent.answeredQuestions} de {recent.totalQuestions} respuestas completadas
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <Link
                      href={`/study/${recent.bookId}/${recent.chapter}`}
                      onClick={() => setLastViewedChapter(`${recent.bookId}:${recent.chapter}`)}
                      className="whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-full bg-[#7A5B3A] text-white px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold hover:bg-[#63452C] transition active:scale-95"
                    >
                      {t('home.recent.continue')}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    {recent.answeredQuestions < recent.totalQuestions && (
                      <Link
                        href={`/study/${recent.bookId}/${recent.chapter}?tab=reflection`}
                        onClick={() => setLastViewedChapter(`${recent.bookId}:${recent.chapter}`)}
                        className="whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-full border border-[#7A5B3A]/30 px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#7A5B3A] hover:bg-[#EADFCB] transition active:scale-95"
                      >
                        {t('home.recent.continueReflection')}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Study Tools Section */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-8 sm:pb-16">
          <h2 className={`${fraunces.className} text-xl sm:text-2xl text-[#2A1C12] mb-4`}>
            {language === 'es' ? 'Herramientas de Estudio' : 'Study Tools'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { href: '/search', icon: Search, label: language === 'es' ? 'Buscar' : 'Search', color: '#3b82f6' },
              { href: '/concordance', icon: BarChart3, label: language === 'es' ? 'Concordancia' : 'Concordance', color: '#22c55e' },
              { href: '/dictionary', icon: BookA, label: language === 'es' ? 'Diccionario' : 'Dictionary', color: '#f59e0b' },
              { href: '/journal', icon: PenLine, label: language === 'es' ? 'Diario SOAP' : 'SOAP Journal', color: '#a855f7' },
              { href: '/plans', icon: Calendar, label: language === 'es' ? 'Planes' : 'Plans', color: '#ec4899' },
              { href: '/memorize', icon: Brain, label: language === 'es' ? 'Memorizar' : 'Memorize', color: '#06b6d4' },
              { href: '/timeline', icon: Clock, label: language === 'es' ? 'Cronología' : 'Timeline', color: '#8b5cf6' },
              { href: '/prophecies', icon: BookOpenCheck, label: language === 'es' ? 'Profecías' : 'Prophecies', color: '#ef4444' },
            ].map(tool => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-[#7A5B3A]/20 bg-white/60 backdrop-blur-sm hover:bg-white/90 transition hover:shadow-md active:scale-95"
              >
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: tool.color + '15' }}
                >
                  <tool.icon className="h-5 w-5" style={{ color: tool.color }} />
                </div>
                <span className="text-xs font-semibold text-[#3E2E1F] text-center">{tool.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}