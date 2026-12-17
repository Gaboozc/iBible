# Plan de Lectura Estructurado — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sistema de planes de lectura predefinidos (ej: "Nuevo Testamento en 90 días") con progreso diario, tracking integrado al `readChapters` existente, y página dedicada en `/plans`.

**Architecture:** Los planes se definen como JSON estático (no backend). El estado del plan activo (plan ID, día actual, inicio) vive en localStorage vía una extensión de `localStore.ts`. Una página `/plans` lista los planes disponibles y muestra el progreso. Un widget en `/home` muestra el capítulo de hoy.

**Tech Stack:** Next.js App Router, localStorage, JSON estático, Tailwind CSS.

---

## Files

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `data/readingPlans.ts` | Crear | Definición de todos los planes predefinidos |
| `lib/storage/readingPlan.ts` | Crear | CRUD de plan activo en localStorage |
| `app/plans/page.tsx` | Crear | Página /plans — lista y gestión de planes |
| `components/TodayPlanWidget.tsx` | Crear | Widget "capítulo de hoy" para /home |
| `app/home/page.tsx` | Modificar | Integrar widget del plan activo |
| `lib/storage/localStore.ts` | Modificar | Extender AppData con campo `activePlan` |

---

### Task 1: Definir los planes de lectura

**Files:**
- Create: `data/readingPlans.ts`

- [ ] **Step 1: Crear el archivo de planes**

Crear `data/readingPlans.ts`:

```typescript
export interface ReadingPlanDay {
  day: number;
  chapters: { book: string; chapter: number }[];
}

export interface ReadingPlan {
  id: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  durationDays: number;
  schedule: ReadingPlanDay[];
}

// Plan 1: Nuevo Testamento en 90 días
const NT_BOOKS = [
  { book: 'matthew', chapters: 28 },
  { book: 'mark', chapters: 16 },
  { book: 'luke', chapters: 24 },
  { book: 'john', chapters: 21 },
  { book: 'acts', chapters: 28 },
  { book: 'romans', chapters: 16 },
];

function buildNTSchedule(): ReadingPlanDay[] {
  const allChapters: { book: string; chapter: number }[] = [];
  for (const { book, chapters } of NT_BOOKS) {
    for (let c = 1; c <= chapters; c++) {
      allChapters.push({ book, chapter: c });
    }
  }
  // Distribución: ~1-2 capítulos por día, 90 días
  const days: ReadingPlanDay[] = [];
  const perDay = Math.ceil(allChapters.length / 90);
  let idx = 0;
  for (let d = 1; d <= 90 && idx < allChapters.length; d++) {
    const dayChapters = allChapters.slice(idx, idx + perDay);
    days.push({ day: d, chapters: dayChapters });
    idx += perDay;
  }
  return days;
}

// Plan 2: Salmos en 30 días
function buildPsalmsSchedule(): ReadingPlanDay[] {
  const days: ReadingPlanDay[] = [];
  const psalmsPerDay = Math.ceil(150 / 30);
  let psalm = 1;
  for (let d = 1; d <= 30 && psalm <= 150; d++) {
    const dayChapters: { book: string; chapter: number }[] = [];
    for (let i = 0; i < psalmsPerDay && psalm <= 150; i++, psalm++) {
      dayChapters.push({ book: 'psalms', chapter: psalm });
    }
    days.push({ day: d, chapters: dayChapters });
  }
  return days;
}

// Plan 3: Génesis + Éxodo (Fundamentos) en 60 días
function buildFoundationsSchedule(): ReadingPlanDay[] {
  const books = [
    { book: 'genesis', chapters: 50 },
    { book: 'exodus', chapters: 40 },
  ];
  const all: { book: string; chapter: number }[] = [];
  for (const { book, chapters } of books) {
    for (let c = 1; c <= chapters; c++) all.push({ book, chapter: c });
  }
  const days: ReadingPlanDay[] = [];
  let idx = 0;
  const perDay = Math.ceil(all.length / 60);
  for (let d = 1; d <= 60 && idx < all.length; d++) {
    days.push({ day: d, chapters: all.slice(idx, idx + perDay) });
    idx += perDay;
  }
  return days;
}

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'nt-90',
    nameEs: 'Nuevo Testamento en 90 días',
    nameEn: 'New Testament in 90 Days',
    descriptionEs: 'Lee los evangelios, Hechos y las epístolas paulinas en 90 días.',
    descriptionEn: 'Read the Gospels, Acts, and Pauline epistles in 90 days.',
    durationDays: 90,
    schedule: buildNTSchedule(),
  },
  {
    id: 'psalms-30',
    nameEs: 'Salmos en 30 días',
    nameEn: 'Psalms in 30 Days',
    descriptionEs: 'Recorre los 150 salmos en un mes.',
    descriptionEn: 'Journey through all 150 Psalms in a month.',
    durationDays: 30,
    schedule: buildPsalmsSchedule(),
  },
  {
    id: 'foundations-60',
    nameEs: 'Fundamentos: Génesis y Éxodo',
    nameEn: 'Foundations: Genesis & Exodus',
    descriptionEs: 'Los orígenes de la fe: creación, caída, pacto y redención.',
    descriptionEn: 'The origins of faith: creation, fall, covenant, and redemption.',
    durationDays: 60,
    schedule: buildFoundationsSchedule(),
  },
];

export function getPlanById(id: string): ReadingPlan | null {
  return READING_PLANS.find((p) => p.id === id) ?? null;
}
```

- [ ] **Step 2: Commit**

```bash
git add data/readingPlans.ts
git commit -m "feat: definir planes de lectura (NT-90, Salmos-30, Fundamentos-60)"
```

---

### Task 2: Almacenamiento del plan activo en localStorage

**Files:**
- Create: `lib/storage/readingPlan.ts`

- [ ] **Step 1: Crear el módulo de storage**

Crear `lib/storage/readingPlan.ts`:

```typescript
const PLAN_KEY = 'ibible:active-plan';

export interface ActivePlan {
  planId: string;
  startDate: string; // ISO date: "2026-04-22"
}

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getActivePlan(): ActivePlan | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    return raw ? (JSON.parse(raw) as ActivePlan) : null;
  } catch {
    return null;
  }
}

export function setActivePlan(planId: string): void {
  if (!isBrowser()) return;
  const plan: ActivePlan = {
    planId,
    startDate: new Date().toISOString().split('T')[0],
  };
  localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
}

export function clearActivePlan(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(PLAN_KEY);
}

export function getCurrentDayOfPlan(startDate: string): number {
  const start = new Date(startDate);
  const today = new Date();
  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  return diffDays + 1; // day 1 = start date
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/storage/readingPlan.ts
git commit -m "feat: storage para plan de lectura activo en localStorage"
```

---

### Task 3: Página /plans

**Files:**
- Create: `app/plans/page.tsx`

- [ ] **Step 1: Crear la página**

Crear `app/plans/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Check, Play, X, ChevronRight } from 'lucide-react';
import { READING_PLANS, getPlanById } from '@/data/readingPlans';
import {
  getActivePlan,
  setActivePlan,
  clearActivePlan,
  getCurrentDayOfPlan,
  type ActivePlan,
} from '@/lib/storage/readingPlan';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

export default function PlansPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const [activePlan, setActivePlanState] = useState<ActivePlan | null>(null);

  useEffect(() => {
    setActivePlanState(getActivePlan());
  }, []);

  const handleStart = (planId: string) => {
    setActivePlan(planId);
    setActivePlanState({ planId, startDate: new Date().toISOString().split('T')[0] });
  };

  const handleStop = () => {
    clearActivePlan();
    setActivePlanState(null);
  };

  return (
    <div style={{ backgroundColor: palette.bg.primary }} className="min-h-screen pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b px-4 sm:px-8 py-4" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" style={{ color: palette.text.light }}>
              {language === 'es' ? 'Planes de Lectura' : 'Reading Plans'}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: palette.text.light, opacity: 0.75 }}>
              {language === 'es' ? 'Guía tu estudio con estructura' : 'Guide your study with structure'}
            </p>
          </div>
          <Link href="/home" className="text-sm px-3 py-1.5 rounded-lg" style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}>
            {language === 'es' ? 'Inicio' : 'Home'}
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Plan activo */}
        {activePlan && (() => {
          const plan = getPlanById(activePlan.planId);
          if (!plan) return null;
          const currentDay = getCurrentDayOfPlan(activePlan.startDate);
          const todaySchedule = plan.schedule.find((d) => d.day === currentDay);
          const progress = Math.min(Math.round((currentDay / plan.durationDays) * 100), 100);
          return (
            <div className="rounded-2xl border p-6 space-y-4" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: palette.accent.secondary }}>
                    {language === 'es' ? 'Plan Activo' : 'Active Plan'}
                  </p>
                  <h2 className="text-lg font-bold mt-1" style={{ color: palette.text.secondary }}>
                    {language === 'es' ? plan.nameEs : plan.nameEn}
                  </h2>
                </div>
                <button onClick={handleStop} className="p-2 rounded-lg hover:bg-red-100 text-red-600" aria-label="Abandonar plan">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm" style={{ color: palette.text.primary }}>
                  <span>{language === 'es' ? `Día ${currentDay} de ${plan.durationDays}` : `Day ${currentDay} of ${plan.durationDays}`}</span>
                  <span className="font-bold" style={{ color: palette.accent.secondary }}>{progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${palette.text.primary}33` }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: palette.accent.secondary }} />
                </div>
              </div>
              {todaySchedule && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold" style={{ color: palette.text.secondary }}>
                    {language === 'es' ? 'Hoy lees:' : "Today's reading:"}
                  </p>
                  {todaySchedule.chapters.map(({ book, chapter }) => (
                    <Link
                      key={`${book}-${chapter}`}
                      href={`/study/${book}/${chapter}`}
                      className="flex items-center gap-3 p-3 rounded-lg border transition-colors hover:opacity-80"
                      style={{ backgroundColor: palette.bg.primary, borderColor: palette.accent.primary }}
                    >
                      <BookOpen className="h-4 w-4 flex-shrink-0" style={{ color: palette.accent.secondary }} />
                      <span className="text-sm font-medium capitalize" style={{ color: palette.text.secondary }}>
                        {book} {chapter}
                      </span>
                      <ChevronRight className="h-4 w-4 ml-auto" style={{ color: palette.accent.secondary }} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* Lista de todos los planes */}
        <div className="grid sm:grid-cols-2 gap-4">
          {READING_PLANS.map((plan) => {
            const isActive = activePlan?.planId === plan.id;
            return (
              <div
                key={plan.id}
                className="rounded-2xl border p-5 space-y-3"
                style={{ backgroundColor: palette.bg.secondary, borderColor: isActive ? palette.accent.secondary : palette.accent.primary }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base" style={{ color: palette.text.secondary }}>
                      {language === 'es' ? plan.nameEs : plan.nameEn}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: palette.text.primary }}>
                      {language === 'es' ? plan.descriptionEs : plan.descriptionEn}
                    </p>
                  </div>
                  {isActive && <Check className="h-5 w-5 flex-shrink-0 mt-1" style={{ color: palette.accent.secondary }} />}
                </div>
                <p className="text-xs font-semibold" style={{ color: palette.accent.secondary }}>
                  {plan.durationDays} {language === 'es' ? 'días' : 'days'}
                </p>
                {!isActive ? (
                  <button
                    onClick={() => handleStart(plan.id)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors"
                    style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
                  >
                    <Play className="h-4 w-4" />
                    {language === 'es' ? 'Comenzar Plan' : 'Start Plan'}
                  </button>
                ) : (
                  <div className="py-2 text-center text-sm font-semibold" style={{ color: palette.accent.secondary }}>
                    {language === 'es' ? '✓ Plan Activo' : '✓ Active Plan'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/plans/page.tsx
git commit -m "feat: página /plans con lista de planes y seguimiento de progreso"
```

---

### Task 4: Widget en /home + link en MobileNav

**Files:**
- Create: `components/TodayPlanWidget.tsx`
- Modify: `app/home/page.tsx`
- Modify: `components/MobileNav.tsx`

- [ ] **Step 1: Crear el widget**

Crear `components/TodayPlanWidget.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronRight, Calendar } from 'lucide-react';
import { getActivePlan, getCurrentDayOfPlan } from '@/lib/storage/readingPlan';
import { getPlanById } from '@/data/readingPlans';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';

export function TodayPlanWidget() {
  const { language } = useLanguage();
  const { mode } = useTheme();
  const palette = getColors(mode);
  const [todayChapters, setTodayChapters] = useState<{ book: string; chapter: number }[]>([]);
  const [planName, setPlanName] = useState('');
  const [dayInfo, setDayInfo] = useState('');

  useEffect(() => {
    const active = getActivePlan();
    if (!active) return;
    const plan = getPlanById(active.planId);
    if (!plan) return;
    const day = getCurrentDayOfPlan(active.startDate);
    const schedule = plan.schedule.find((d) => d.day === day);
    if (!schedule) return;
    setTodayChapters(schedule.chapters);
    setPlanName(language === 'es' ? plan.nameEs : plan.nameEn);
    setDayInfo(language === 'es' ? `Día ${day} de ${plan.durationDays}` : `Day ${day} of ${plan.durationDays}`);
  }, [language]);

  if (todayChapters.length === 0) return null;

  return (
    <div className="rounded-2xl border p-4 space-y-3" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5" style={{ color: palette.accent.secondary }} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: palette.accent.secondary }}>
            {language === 'es' ? 'Plan de hoy' : "Today's plan"}
          </p>
          <p className="text-sm font-bold" style={{ color: palette.text.secondary }}>{planName} · {dayInfo}</p>
        </div>
      </div>
      <div className="space-y-2">
        {todayChapters.map(({ book, chapter }) => (
          <Link
            key={`${book}-${chapter}`}
            href={`/study/${book}/${chapter}`}
            className="flex items-center gap-3 p-2.5 rounded-lg border transition-colors hover:opacity-80"
            style={{ backgroundColor: palette.bg.primary, borderColor: palette.accent.primary }}
          >
            <BookOpen className="h-4 w-4 flex-shrink-0" style={{ color: palette.accent.secondary }} />
            <span className="text-sm font-medium capitalize flex-1" style={{ color: palette.text.secondary }}>
              {book} {chapter}
            </span>
            <ChevronRight className="h-4 w-4" style={{ color: palette.accent.secondary }} />
          </Link>
        ))}
      </div>
      <Link href="/plans" className="block text-center text-xs font-medium" style={{ color: palette.accent.secondary }}>
        {language === 'es' ? 'Ver plan completo →' : 'View full plan →'}
      </Link>
    </div>
  );
}
```

- [ ] **Step 2: Integrar widget en home/page.tsx**

En `app/home/page.tsx`, importar y agregar el widget en el área derecha del hero (junto al VerseOfDay):

```typescript
import { TodayPlanWidget } from '@/components/TodayPlanWidget';

// Dentro del JSX, en la columna derecha, después del VerseOfDay widget:
<TodayPlanWidget />
```

- [ ] **Step 3: Agregar link en MobileNav**

En `components/MobileNav.tsx`, agregar un item para /plans (reemplazar o agregar junto al de progreso):

```typescript
{ href: '/plans', icon: Calendar, labelKey: 'nav.plans', label: 'Planes' }
```

Importar `Calendar` de lucide-react.

- [ ] **Step 4: Probar**

```
1. npm run dev
2. Ir a /plans
3. Click en "Comenzar Plan" en "Nuevo Testamento en 90 días"
4. Volver a /home → debe aparecer el widget con los capítulos de hoy
5. Click en un capítulo → navega a /study/matthew/1
6. Volver a /plans → debe mostrar el plan activo con barra de progreso
7. Verificar persistencia: recargar la página → el plan sigue activo
```

- [ ] **Step 5: Commit**

```bash
git add components/TodayPlanWidget.tsx app/home/page.tsx components/MobileNav.tsx
git commit -m "feat: widget 'plan de hoy' en home y link en navegación"
```
