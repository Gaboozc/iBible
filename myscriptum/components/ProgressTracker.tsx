'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Target, TrendingUp, Flame, Zap } from 'lucide-react';
import { fetchBibleCatalog } from '@/app/actions/catalog';
import { getActiveDaysCount, getActivityDates, getReadChapters } from '@/lib/storage/localStore';
import { resolveBookDir } from '@/lib/bible/book-dir-map';
import { getColors, useTheme } from '@/lib/contexts/ThemeContext';
import { SkeletonBlock } from '@/components/ui/SkeletonBlock';

interface ReadingProgress {
  chaptersRead: number;
  booksStarted: number;
  versiclesRead: number;
  daysActive: number;
  currentStreak: number;
  totalProgress: number;
  oldTestamentProgress: number;
  newTestamentProgress: number;
  oldTestamentRead: number;
  newTestamentRead: number;
  activityDates: string[];
}

function calculateStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;
  let streak = 0;
  let prev = sorted[0] === today ? today : yesterday;
  for (const d of sorted) {
    if (d === prev) {
      streak++;
      prev = new Date(new Date(d).getTime() - 86400000).toISOString().split('T')[0];
    } else {
      break;
    }
  }
  return streak;
}

function ActivityHeatmap({ dates }: { dates: string[] }) {
  const dateSet = new Set(dates);
  const today = new Date();
  const cells: { date: string; active: boolean }[] = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split('T')[0];
    cells.push({ date: key, active: dateSet.has(key) });
  }
  return (
    <div>
      <h3 className="text-sm font-semibold mb-2" style={{ color: 'inherit' }}>Actividad — últimas 12 semanas</h3>
      <div className="flex flex-wrap gap-1" role="img" aria-label="Calendario de actividad">
        {cells.map(({ date, active }) => (
          <div
            key={date}
            title={date}
            className={`h-3 w-3 rounded-sm transition-colors ${active ? 'bg-emerald-500' : 'bg-slate-200'}`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
        <div className="h-3 w-3 rounded-sm bg-slate-200" /> Sin actividad
        <div className="h-3 w-3 rounded-sm bg-emerald-500" /> Con actividad
      </div>
    </div>
  );
}

const totalChapters = {
  oldTestament: 929,
  newTestament: 260,
  total: 1189,
};

export function ProgressTracker() {
  const [progress, setProgress] = useState<ReadingProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const { mode } = useTheme();
  const palette = getColors(mode);

  useEffect(() => {
    const loadProgress = async () => {
      const readChapters = getReadChapters();
      if (readChapters.size === 0) {
        setProgress(null);
        setIsLoading(false);
        return;
      }

      const catalog = await fetchBibleCatalog();
      const bookToTestament = new Map<string, 'old' | 'new'>();
      catalog.forEach((testament) => {
        const isOld = testament.id === 'ot' || testament.name.toLowerCase().includes('antigu');
        const label = isOld ? 'old' : 'new';
        testament.books.forEach((book) => bookToTestament.set(book.id, label));
      });

      const booksStartedSet = new Set<string>();
      let oldTestamentRead = 0;
      let newTestamentRead = 0;

      readChapters.forEach((key) => {
        const [bookId] = key.split(':');
        if (bookId) {
          booksStartedSet.add(bookId);
          const testament = bookToTestament.get(bookId);
          if (testament === 'old') oldTestamentRead += 1;
          if (testament === 'new') newTestamentRead += 1;
        }
      });

      const chaptersRead = readChapters.size;

      const verseCounts = await Promise.all(
        Array.from(readChapters).map(async (key) => {
          const [bookId, chapterStr] = key.split(':');
          const chapter = Number(chapterStr);
          if (!bookId || Number.isNaN(chapter)) return 0;

          try {
            const dir = resolveBookDir('rv1909', bookId);
            const response = await fetch(`/data/bible/rv1909/${dir}/${chapter}.json`, { cache: 'force-cache' });
            if (!response.ok) return 0;
            const data = (await response.json()) as { verses?: Array<unknown> };
            return Array.isArray(data.verses) ? data.verses.length : 0;
          } catch {
            return 0;
          }
        })
      );

      const versiclesRead = verseCounts.reduce((sum, value) => sum + value, 0);
      const daysActive = getActiveDaysCount();
      const allDates = getActivityDates();
      const latestActivityDate = allDates.slice(-1)[0] ?? null;
      setLastUpdated(latestActivityDate);

      setProgress({
        chaptersRead,
        booksStarted: booksStartedSet.size,
        versiclesRead,
        daysActive,
        currentStreak: calculateStreak(allDates),
        totalProgress: Math.round((chaptersRead / totalChapters.total) * 100),
        oldTestamentProgress: Math.round((oldTestamentRead / totalChapters.oldTestament) * 100),
        newTestamentProgress: Math.round((newTestamentRead / totalChapters.newTestament) * 100),
        oldTestamentRead,
        newTestamentRead,
        activityDates: allDates,
      });
      setIsLoading(false);
    };

    loadProgress();
  }, []);

  if (isLoading) {
    return (
      <div
        className="rounded-3xl border p-6 space-y-4"
        style={{
          backgroundColor: 'rgba(255,255,255,0.85)',
          borderColor: palette.accent.primary,
          color: palette.text.secondary,
        }}
      >
        <SkeletonBlock width="44%" height="1.4rem" />
        <SkeletonBlock width="26%" height="0.9rem" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          <SkeletonBlock height="92px" className="w-full" />
          <SkeletonBlock height="92px" className="w-full" />
          <SkeletonBlock height="92px" className="w-full" />
          <SkeletonBlock height="92px" className="w-full" />
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div
        className="rounded-3xl border p-6 text-center space-y-3"
        style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderColor: palette.accent.primary }}
      >
        <div className="mx-auto h-12 w-12 rounded-full flex items-center justify-center" style={{ backgroundColor: `${palette.accent.primary}22` }}>
          <BookOpen className="h-6 w-6" style={{ color: palette.accent.secondary }} />
        </div>
        <h2 className="text-lg font-semibold" style={{ color: palette.text.secondary }}>Aún no hay progreso</h2>
        <p className="text-sm" style={{ color: palette.text.primary }}>
          Empieza a leer y marcar capítulos para ver tus estadísticas aquí.
        </p>
      </div>
    );
  }

  return (
    <div
      className="rounded-3xl border p-6 space-y-6 shadow-[0_20px_60px_rgba(32,26,22,0.12)]"
      style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderColor: palette.accent.primary }}
    >
      <div className="space-y-2">
        <h2 className="text-3xl font-bold flex items-center gap-2" style={{ color: palette.text.secondary }}>
          <BookOpen className="h-8 w-8" style={{ color: palette.accent.secondary }} />
          Mi Progreso de Lectura
        </h2>
        <p style={{ color: palette.text.primary }}>Biblia Reina Valera 1909 (KJV)</p>
      </div>

      {/* Barra de progreso general */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium" style={{ color: palette.text.secondary }}>Progreso Total</span>
          <span className="text-lg font-bold" style={{ color: palette.accent.secondary }}>{progress.totalProgress}%</span>
        </div>
        <div className="w-full rounded-full h-4 overflow-hidden shadow-inner" style={{ backgroundColor: `${palette.text.primary}33` }}>
          <div
            className="h-full transition-all duration-500 shadow-lg"
            style={{ backgroundColor: palette.accent.secondary, width: `${progress.totalProgress}%` }}
          ></div>
        </div>
        <div className="text-sm" style={{ color: palette.text.primary }}>
          <strong>{progress.chaptersRead}</strong> de {totalChapters.total} capítulos leídos
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="h-5 w-5" style={{ color: palette.accent.secondary }} />
            <span className="text-3xl font-bold" style={{ color: palette.accent.secondary }}>{progress.chaptersRead}</span>
          </div>
          <div className="text-xs font-medium" style={{ color: palette.text.primary }}>Capítulos Leídos</div>
        </div>

        <div className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}>
          <div className="flex items-center gap-2 mb-1">
            <Target className="h-5 w-5 text-amber-600" />
            <span className="text-3xl font-bold text-amber-600">{progress.booksStarted}</span>
          </div>
          <div className="text-xs font-medium" style={{ color: palette.text.primary }}>Libros Iniciados</div>
        </div>

        <div className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <span className="text-3xl font-bold text-green-600">{progress.versiclesRead}</span>
          </div>
          <div className="text-xs font-medium" style={{ color: palette.text.primary }}>Versículos Leídos</div>
        </div>

        <div className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}>
          <div className="flex items-center gap-2 mb-1">
            <Flame className="h-5 w-5 text-red-600" />
            <span className="text-3xl font-bold text-red-600">{progress.daysActive}</span>
          </div>
          <div className="text-xs font-medium" style={{ color: palette.text.primary }}>Días Activo</div>
        </div>

        <div className="p-4 rounded-2xl border shadow-sm col-span-2 md:col-span-1" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-5 w-5 text-orange-500" />
            <span className="text-3xl font-bold text-orange-500">{progress.currentStreak}</span>
          </div>
          <div className="text-xs font-medium" style={{ color: palette.text.primary }}>Racha Actual (días)</div>
        </div>
      </div>

      {/* Heatmap de actividad */}
      <div className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary, color: palette.text.secondary }}>
        <ActivityHeatmap dates={progress.activityDates} />
      </div>

      <p className="text-xs" style={{ color: palette.text.primary }}>
        Última actualización:{' '}
        {lastUpdated
          ? new Date(lastUpdated).toLocaleString('es-ES', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Sin actividad registrada'}
      </p>

      {/* Progreso por Testamento */}
      <div className="space-y-4">
        <h3 className="font-semibold" style={{ color: palette.text.secondary }}>Progreso por Testamento</h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium" style={{ color: palette.text.secondary }}>Antiguo Testamento</span>
            <span className="text-sm font-bold text-purple-600">{progress.oldTestamentProgress}%</span>
          </div>
          <div className="w-full rounded-full h-3 overflow-hidden" style={{ backgroundColor: `${palette.text.primary}33` }}>
            <div
              className="bg-gradient-to-r from-purple-500 to-purple-600 h-full transition-all duration-500"
              style={{ width: `${progress.oldTestamentProgress}%` }}
            ></div>
          </div>
          <div className="text-xs" style={{ color: palette.text.primary }}>{progress.oldTestamentRead} de {totalChapters.oldTestament} capítulos</div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium" style={{ color: palette.text.secondary }}>Nuevo Testamento</span>
            <span className="text-sm font-bold text-emerald-600">{progress.newTestamentProgress}%</span>
          </div>
          <div className="w-full rounded-full h-3 overflow-hidden" style={{ backgroundColor: `${palette.text.primary}33` }}>
            <div
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full transition-all duration-500"
              style={{ width: `${progress.newTestamentProgress}%` }}
            ></div>
          </div>
          <div className="text-xs" style={{ color: palette.text.primary }}>{progress.newTestamentRead} de {totalChapters.newTestament} capítulos</div>
        </div>
      </div>

      {/* Meta y motivación */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
        <p className="text-sm text-blue-900 font-medium">
          🎯 <strong>¡Felicidades!</strong> Has iniciado tu viaje a través de la Biblia. Supera {totalChapters.total - progress.chaptersRead} capítulos más para completar la lectura completa.
        </p>
      </div>
    </div>
  );
}
