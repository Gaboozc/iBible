'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, BookOpen, Calendar, Check, Play, RotateCcw } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { STORAGE_KEYS } from '@/lib/storage/keys';

interface ReadingDay {
  day: number;
  reference: string; // "genesis/1" format for linking
  label: string; // "Génesis 1-3" display format
  done: boolean;
}

interface ReadingPlan {
  id: string;
  name: { es: string; en: string };
  description: { es: string; en: string };
  days: ReadingDay[];
  startedAt?: string;
}

const STORAGE_KEY = STORAGE_KEYS.readingPlans;

// Pre-built reading plans
const PLAN_TEMPLATES: Omit<ReadingPlan, 'days'>[] = [
  {
    id: 'gospel-30',
    name: { es: 'Los 4 Evangelios en 30 días', en: 'The 4 Gospels in 30 Days' },
    description: { es: 'Lee los evangelios completos en un mes', en: 'Read all four gospels in one month' },
  },
  {
    id: 'genesis-14',
    name: { es: 'Génesis en 14 días', en: 'Genesis in 14 Days' },
    description: { es: 'Explora los orígenes en dos semanas', en: 'Explore origins in two weeks' },
  },
  {
    id: 'psalms-30',
    name: { es: 'Salmos en 30 días', en: 'Psalms in 30 Days' },
    description: { es: 'Un salmo de adoración cada día', en: 'A psalm of worship each day' },
  },
  {
    id: 'proverbs-31',
    name: { es: 'Proverbios en 31 días', en: 'Proverbs in 31 Days' },
    description: { es: 'Un capítulo de sabiduría por día', en: 'One chapter of wisdom per day' },
  },
  {
    id: 'romans-16',
    name: { es: 'Romanos en 16 días', en: 'Romans in 16 Days' },
    description: { es: 'Un capítulo diario de doctrina fundamental', en: 'One daily chapter of foundational doctrine' },
  },
];

function generatePlanDays(planId: string): ReadingDay[] {
  switch (planId) {
    case 'gospel-30': {
      const chapters = [
        ...Array.from({ length: 28 }, (_, i) => ({ book: 'matthew', ch: i + 1, name: 'Mateo' })),
        ...Array.from({ length: 16 }, (_, i) => ({ book: 'mark', ch: i + 1, name: 'Marcos' })),
        ...Array.from({ length: 24 }, (_, i) => ({ book: 'luke', ch: i + 1, name: 'Lucas' })),
        ...Array.from({ length: 21 }, (_, i) => ({ book: 'john', ch: i + 1, name: 'Juan' })),
      ];
      const perDay = Math.ceil(chapters.length / 30);
      return Array.from({ length: 30 }, (_, day) => {
        const slice = chapters.slice(day * perDay, (day + 1) * perDay);
        if (slice.length === 0) return null;
        return {
          day: day + 1,
          reference: `${slice[0].book}/${slice[0].ch}`,
          label: slice.length === 1
            ? `${slice[0].name} ${slice[0].ch}`
            : `${slice[0].name} ${slice[0].ch}–${slice[slice.length - 1].ch}`,
          done: false,
        };
      }).filter(Boolean) as ReadingDay[];
    }
    case 'genesis-14':
      return Array.from({ length: 14 }, (_, i) => {
        const start = Math.floor(i * 50 / 14) + 1;
        const end = Math.min(Math.floor((i + 1) * 50 / 14), 50);
        return {
          day: i + 1,
          reference: `genesis/${start}`,
          label: start === end ? `Génesis ${start}` : `Génesis ${start}–${end}`,
          done: false,
        };
      });
    case 'psalms-30':
      return Array.from({ length: 30 }, (_, i) => {
        const start = i * 5 + 1;
        const end = Math.min((i + 1) * 5, 150);
        return {
          day: i + 1,
          reference: `psalms/${start}`,
          label: start === end ? `Salmo ${start}` : `Salmos ${start}–${end}`,
          done: false,
        };
      });
    case 'proverbs-31':
      return Array.from({ length: 31 }, (_, i) => ({
        day: i + 1,
        reference: `proverbs/${i + 1}`,
        label: `Proverbios ${i + 1}`,
        done: false,
      }));
    case 'romans-16':
      return Array.from({ length: 16 }, (_, i) => ({
        day: i + 1,
        reference: `romans/${i + 1}`,
        label: `Romanos ${i + 1}`,
        done: false,
      }));
    default:
      return [];
  }
}

function loadPlans(): Record<string, ReadingPlan> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function savePlans(plans: Record<string, ReadingPlan>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

export default function ReadingPlansPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const es = language === 'es';

  const [plans, setPlans] = useState<Record<string, ReadingPlan>>({});
  const [activePlan, setActivePlan] = useState<string | null>(null);

  // One-time client-side load from localStorage on mount (SSR returns nothing).
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-only external read, no cascading renders
  useEffect(() => { setPlans(loadPlans()); }, []);

  const startPlan = (templateId: string) => {
    const template = PLAN_TEMPLATES.find(t => t.id === templateId);
    if (!template) return;
    const plan: ReadingPlan = {
      ...template,
      days: generatePlanDays(templateId),
      startedAt: new Date().toISOString(),
    };
    const updated = { ...plans, [templateId]: plan };
    setPlans(updated);
    savePlans(updated);
    setActivePlan(templateId);
  };

  const toggleDay = (planId: string, dayNum: number) => {
    const plan = plans[planId];
    if (!plan) return;
    const updated = {
      ...plans,
      [planId]: {
        ...plan,
        days: plan.days.map(d => d.day === dayNum ? { ...d, done: !d.done } : d),
      },
    };
    setPlans(updated);
    savePlans(updated);
  };

  const resetPlan = (planId: string) => {
    const updated = { ...plans };
    delete updated[planId];
    setPlans(updated);
    savePlans(updated);
    if (activePlan === planId) setActivePlan(null);
  };

  const viewPlan = activePlan ? plans[activePlan] : null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href={activePlan ? '#' : '/home'} onClick={(e) => { if (activePlan) { e.preventDefault(); setActivePlan(null); } }} className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
            {es ? 'Planes de Lectura' : 'Reading Plans'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Plan detail view */}
        {viewPlan && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg border" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
              <h2 className="text-lg font-bold mb-1" style={{ color: palette.text.secondary }}>
                {viewPlan.name[language]}
              </h2>
              <p className="text-sm mb-3" style={{ color: palette.text.primary, opacity: 0.7 }}>
                {viewPlan.description[language]}
              </p>
              {/* Progress bar */}
              {(() => {
                const done = viewPlan.days.filter(d => d.done).length;
                const total = viewPlan.days.length;
                const pct = Math.round((done / total) * 100);
                return (
                  <div>
                    <div className="flex justify-between text-xs mb-1" style={{ color: palette.text.primary }}>
                      <span>{done}/{total} {es ? 'días' : 'days'}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: palette.bg.primary }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: palette.accent.primary }} />
                    </div>
                  </div>
                );
              })()}
              <button
                onClick={() => { if (confirm(es ? '¿Reiniciar este plan?' : 'Reset this plan?')) resetPlan(activePlan!); }}
                className="flex items-center gap-1 mt-3 text-xs text-red-500 hover:text-red-700 transition"
              >
                <RotateCcw className="h-3 w-3" /> {es ? 'Reiniciar' : 'Reset'}
              </button>
            </div>

            {/* Day cards */}
            <div className="space-y-1.5">
              {viewPlan.days.map(day => (
                <div
                  key={day.day}
                  className="flex items-center gap-3 p-3 rounded-lg border transition"
                  style={{
                    backgroundColor: day.done ? palette.accent.primary + '10' : palette.bg.secondary,
                    borderColor: day.done ? palette.accent.primary : palette.accent.primary + '30',
                  }}
                >
                  <button
                    onClick={() => toggleDay(activePlan!, day.day)}
                    className="h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition"
                    style={{
                      borderColor: day.done ? palette.accent.primary : palette.accent.primary + '60',
                      backgroundColor: day.done ? palette.accent.primary : 'transparent',
                    }}
                  >
                    {day.done && <Check className="h-3.5 w-3.5" style={{ color: palette.bg.primary }} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs opacity-50" style={{ color: palette.text.primary }}>
                      {es ? 'Día' : 'Day'} {day.day}
                    </span>
                    <p className={`text-sm font-medium ${day.done ? 'line-through opacity-60' : ''}`} style={{ color: palette.text.primary }}>
                      {day.label}
                    </p>
                  </div>
                  <Link
                    href={`/study/${day.reference}`}
                    className="px-2 py-1 text-xs rounded-lg transition"
                    style={{ backgroundColor: palette.accent.primary + '20', color: palette.accent.primary }}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plan list */}
        {!activePlan && (
          <div className="space-y-3">
            {PLAN_TEMPLATES.map(template => {
              const existing = plans[template.id];
              const done = existing?.days.filter(d => d.done).length ?? 0;
              const total = existing?.days.length ?? 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const isStarted = !!existing;

              return (
                <div
                  key={template.id}
                  className="rounded-lg border p-4 transition"
                  style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '40' }}
                >
                  <h3 className="text-sm font-bold mb-1" style={{ color: palette.text.secondary }}>
                    {template.name[language]}
                  </h3>
                  <p className="text-xs mb-3" style={{ color: palette.text.primary, opacity: 0.7 }}>
                    {template.description[language]}
                  </p>

                  {isStarted && (
                    <div className="mb-3">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: palette.bg.primary }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: palette.accent.primary }} />
                      </div>
                      <p className="text-[10px] mt-1" style={{ color: palette.text.primary, opacity: 0.5 }}>
                        {done}/{total} — {pct}%
                      </p>
                    </div>
                  )}

                  <button
                    onClick={() => isStarted ? setActivePlan(template.id) : startPlan(template.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition"
                    style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
                  >
                    {isStarted ? (
                      <>
                        <Play className="h-3 w-3" />
                        {es ? 'Continuar' : 'Continue'}
                      </>
                    ) : (
                      <>
                        <Calendar className="h-3 w-3" />
                        {es ? 'Iniciar' : 'Start'}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
