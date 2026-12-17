# Sistema de Donativos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar un sistema de donativos transparente que comunique claramente que el dinero se usa para adquirir licencias de versiones bíblicas adicionales (NASB, ESV, NIV, RV60, etc.).

**Architecture:** Enfoque sin backend: botón Ko-fi + página `/support` que explica el modelo de financiamiento, qué versiones están disponibles con donaciones, y un progress tracker visual de "metas de licencia". Los datos de metas se mantienen en un JSON estático actualizado manualmente. Ko-fi maneja todos los pagos (no requiere cuenta bancaria ni SSL propio).

**Por qué Ko-fi y no Stripe:** Ko-fi es gratuito, no cobra comisión (solo PayPal/Stripe subyacente), no requiere backend, y tiene widgets listos para embed. Para un proyecto indie sin servidor, es la opción más limpia.

**Tech Stack:** Ko-fi Floating Button Widget, página Next.js estática, JSON de metas de versiones.

---

## Prerequisito: Crear cuenta Ko-fi

Antes de empezar el código:

```
1. Ir a https://ko-fi.com/
2. Crear cuenta gratuita con email
3. Nombre del page: "MyScriptum" o "iBible"
4. Descripción: "Financiamos licencias de versiones bíblicas para estudiantes"
5. Conectar PayPal o Stripe en Ko-fi settings
6. Anotar el username de Ko-fi (ej: "myscriptum") — se usará en el código
```

---

## Files

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `data/licenseGoals.ts` | Crear | Metas de licencias con precios reales y estado |
| `app/support/page.tsx` | Crear | Página /support con donación + metas |
| `components/SupportBanner.tsx` | Crear | Banner discreto de apoyo en /home y /study |
| `app/home/page.tsx` | Modificar | Agregar SupportBanner |
| `app/layout.tsx` | Modificar | Script de Ko-fi floating button |

---

### Task 1: Datos de metas de licencias

**Files:**
- Create: `data/licenseGoals.ts`

- [ ] **Step 1: Crear el archivo de metas**

Crear `data/licenseGoals.ts`:

```typescript
export interface LicenseGoal {
  id: string;
  versionName: string;
  abbreviation: string;
  publisher: string;
  languageEs: string;
  languageEn: string;
  estimatedCostUSD: number;
  status: 'locked' | 'funding' | 'acquired';
  descriptionEs: string;
  descriptionEn: string;
}

// Precios aproximados de licencias para apps digitales (source: API.Bible, Faithlife, etc.)
// Actualizar manualmente cuando cambie el estado.
export const LICENSE_GOALS: LicenseGoal[] = [
  {
    id: 'rv60',
    versionName: 'Reina-Valera 1960',
    abbreviation: 'RV60',
    publisher: 'Sociedades Bíblicas Unidas',
    languageEs: 'Español',
    languageEn: 'Spanish',
    estimatedCostUSD: 250,
    status: 'funding',
    descriptionEs: 'La versión en español más usada a nivel mundial. Ideal para predicación y estudio.',
    descriptionEn: 'The most widely used Spanish version worldwide. Ideal for preaching and study.',
  },
  {
    id: 'esv',
    versionName: 'English Standard Version',
    abbreviation: 'ESV',
    publisher: 'Crossway',
    languageEs: 'Inglés',
    languageEn: 'English',
    estimatedCostUSD: 500,
    status: 'locked',
    descriptionEs: 'Traducción literal moderna en inglés, ampliamente usada en seminarios.',
    descriptionEn: 'Modern literal English translation, widely used in seminaries.',
  },
  {
    id: 'nvi',
    versionName: 'Nueva Versión Internacional',
    abbreviation: 'NVI',
    publisher: 'Biblica',
    languageEs: 'Español',
    languageEn: 'Spanish',
    estimatedCostUSD: 400,
    status: 'locked',
    descriptionEs: 'La NVI combina fidelidad al texto original con lenguaje contemporáneo.',
    descriptionEn: 'The NIV balances faithfulness to the original text with contemporary language.',
  },
  {
    id: 'nasb',
    versionName: 'New American Standard Bible',
    abbreviation: 'NASB',
    publisher: 'Lockman Foundation',
    languageEs: 'Inglés',
    languageEn: 'English',
    estimatedCostUSD: 600,
    status: 'locked',
    descriptionEs: 'La traducción más literal del inglés, preferida para estudio académico.',
    descriptionEn: 'The most literal English translation, preferred for academic study.',
  },
];

export const KOFI_USERNAME = 'myscriptum'; // Actualizar con el username real de Ko-fi
```

- [ ] **Step 2: Commit**

```bash
git add data/licenseGoals.ts
git commit -m "feat: definir metas de licencias bíblicas con precios y estados"
```

---

### Task 2: Página /support

**Files:**
- Create: `app/support/page.tsx`

- [ ] **Step 1: Crear la página**

Crear `app/support/page.tsx`:

```typescript
import Link from 'next/link';
import { Heart, Lock, CheckCircle, Clock, BookOpen } from 'lucide-react';
import { LICENSE_GOALS, KOFI_USERNAME } from '@/data/licenseGoals';

export const metadata = {
  title: 'Apoya MyScriptum — Licencias Bíblicas',
  description: 'Tu donación financia licencias de versiones bíblicas adicionales para toda la comunidad.',
};

const statusConfig = {
  locked: { icon: Lock, color: 'text-slate-400', bg: 'bg-slate-100', label: 'Pendiente' },
  funding: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'En proceso' },
  acquired: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Adquirida' },
};

export default function SupportPage() {
  const funding = LICENSE_GOALS.filter((g) => g.status === 'funding');
  const locked = LICENSE_GOALS.filter((g) => g.status === 'locked');
  const acquired = LICENSE_GOALS.filter((g) => g.status === 'acquired');

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-20">
      <header className="bg-white border-b border-amber-200 px-4 sm:px-8 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/home" className="text-sm text-slate-600 hover:text-slate-900">← Volver</Link>
          <span className="text-sm font-semibold text-amber-800">Apoya el proyecto</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-10">
        {/* Hero */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mx-auto">
            <Heart className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Apoya MyScriptum</h1>
          <p className="text-slate-700 max-w-xl mx-auto leading-relaxed">
            MyScriptum es y siempre será <strong>100% gratuito</strong>. Las donaciones se destinan
            exclusivamente a adquirir <strong>licencias de versiones bíblicas adicionales</strong> — para que
            toda la comunidad pueda estudiar con más traducciones.
          </p>
          <p className="text-sm text-slate-500">
            Actualmente ofrecemos RV1909 y KJV. Con tu ayuda podemos agregar RV60, ESV, NVI, NASB y más.
          </p>
        </section>

        {/* Botón Ko-fi */}
        <section className="bg-white rounded-2xl border border-amber-200 p-6 text-center space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">¿Cómo donar?</h2>
          <p className="text-sm text-slate-600">
            Usamos Ko-fi — seguro, sin comisión, cualquier monto ayuda.
            Puedes donar una vez o de forma recurrente.
          </p>
          <a
            href={`https://ko-fi.com/${KOFI_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-semibold text-base transition-colors shadow-md"
          >
            <Heart className="h-5 w-5" />
            Donar en Ko-fi
          </a>
          <p className="text-xs text-slate-400">
            Cada donación se documenta en nuestro Ko-fi. Transparencia total.
          </p>
        </section>

        {/* Metas de licencias */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-600" />
            Metas de Versiones
          </h2>
          <p className="text-sm text-slate-600">
            Los precios son estimados basados en tarifas de API.Bible y las editoriales. Se actualizan conforme avanzamos.
          </p>

          {/* En proceso */}
          {funding.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-amber-700 uppercase tracking-wide">En proceso de financiamiento</h3>
              {funding.map((goal) => {
                const { icon: Icon, color, bg } = statusConfig[goal.status];
                return (
                  <div key={goal.id} className={`rounded-xl border border-amber-200 p-4 ${bg}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${color}`} />
                        <div>
                          <p className="font-bold text-slate-900">{goal.versionName} ({goal.abbreviation})</p>
                          <p className="text-xs text-slate-500">{goal.publisher} · {goal.languageEs}</p>
                          <p className="text-sm text-slate-700 mt-1">{goal.descriptionEs}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-amber-700">${goal.estimatedCostUSD}</p>
                        <p className="text-xs text-slate-500">USD est.</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pendientes */}
          {locked.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Próximas metas</h3>
              {locked.map((goal) => {
                const { icon: Icon, color, bg } = statusConfig[goal.status];
                return (
                  <div key={goal.id} className={`rounded-xl border border-slate-200 p-4 ${bg} opacity-75`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${color}`} />
                        <div>
                          <p className="font-semibold text-slate-700">{goal.versionName} ({goal.abbreviation})</p>
                          <p className="text-xs text-slate-400">{goal.publisher} · {goal.languageEs}</p>
                          <p className="text-sm text-slate-600 mt-1">{goal.descriptionEs}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-slate-500">${goal.estimatedCostUSD}</p>
                        <p className="text-xs text-slate-400">USD est.</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Adquiridas */}
          {acquired.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">✓ Ya disponibles</h3>
              {acquired.map((goal) => (
                <div key={goal.id} className="rounded-xl border border-emerald-200 p-4 bg-emerald-50">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <p className="font-semibold text-emerald-900">{goal.versionName} ({goal.abbreviation}) — disponible en la app</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FAQ de transparencia */}
        <section className="bg-slate-50 rounded-2xl p-6 space-y-4 text-sm text-slate-700">
          <h2 className="font-bold text-slate-900">Transparencia</h2>
          <ul className="space-y-2">
            <li><strong>¿El dinero va al desarrollador?</strong> No. Todo va a licencias de versiones. El desarrollo es voluntario.</li>
            <li><strong>¿Puedo ver cuánto se ha recaudado?</strong> Sí — en nuestro Ko-fi público se registran todas las donaciones.</li>
            <li><strong>¿Qué pasa si no se alcanza la meta?</strong> El dinero se acumula hasta alcanzarla.</li>
            <li><strong>¿Cuándo estará disponible una versión nueva?</strong> Cuando se obtiene la licencia y se integra el texto (2–4 semanas).</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/support/page.tsx data/licenseGoals.ts
git commit -m "feat: página /support con metas de licencias y botón Ko-fi"
```

---

### Task 3: Banner discreto de apoyo en /home

**Files:**
- Create: `components/SupportBanner.tsx`
- Modify: `app/home/page.tsx`

- [ ] **Step 1: Crear el banner**

Crear `components/SupportBanner.tsx`:

```typescript
'use client';

import Link from 'next/link';
import { Heart, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/contexts/LanguageContext';

const DISMISSED_KEY = 'ibible:support-banner-dismissed';

export function SupportBanner() {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Mostrar solo si no fue cerrado en los últimos 7 días
    const dismissed = localStorage.getItem(DISMISSED_KEY);
    if (!dismissed) {
      setVisible(true);
      return;
    }
    const dismissedDate = new Date(dismissed);
    const daysSince = (Date.now() - dismissedDate.getTime()) / 86400000;
    if (daysSince > 7) setVisible(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, new Date().toISOString());
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-3">
      <Heart className="h-4 w-4 text-amber-600 flex-shrink-0" />
      <p className="text-sm text-amber-900 flex-1">
        {language === 'es'
          ? 'Ayúdanos a conseguir más versiones bíblicas — '
          : 'Help us get more Bible versions — '}
        <Link href="/support" className="font-semibold underline hover:no-underline">
          {language === 'es' ? 'Apoya el proyecto' : 'Support the project'}
        </Link>
      </p>
      <button
        onClick={dismiss}
        className="text-amber-600 hover:text-amber-800 flex-shrink-0"
        aria-label={language === 'es' ? 'Cerrar' : 'Dismiss'}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Agregar en home/page.tsx**

```typescript
import { SupportBanner } from '@/components/SupportBanner';

// Dentro del JSX de home, al inicio del contenido (después del hero):
<SupportBanner />
```

- [ ] **Step 3: Agregar link en MobileNav y footer de Library**

En `components/MobileNav.tsx`, agregar `Heart` icon link a `/support` (puede ir en el menú de overflow o como item adicional).

En `app/library/page.tsx`, en el footer del header nav agregar:

```typescript
<Link
  href="/support"
  className="p-1.5 sm:p-2 rounded-lg transition flex items-center gap-1 text-xs font-medium"
  style={{ color: palette.accent.secondary }}
  title="Apoyar el proyecto"
>
  <Heart className="h-4 w-4" />
  <span className="hidden sm:inline">Apoyar</span>
</Link>
```

- [ ] **Step 4: Probar**

```
1. npm run dev
2. Ir a /home → debe aparecer el banner discreto de apoyo
3. Click en "Apoya el proyecto" → navega a /support
4. Verificar que se ven las metas de versiones con estados correctos
5. Click en "Donar en Ko-fi" → abre Ko-fi en nueva pestaña
6. Click en X del banner → desaparece
7. Recargar → no vuelve a aparecer (estado en localStorage)
8. En /support, verificar que todos los textos son legibles en dark mode
```

- [ ] **Step 5: Commit**

```bash
git add components/SupportBanner.tsx app/home/page.tsx app/library/page.tsx components/MobileNav.tsx
git commit -m "feat: banner de apoyo discreto y links a /support en navegación"
```

---

## Nota sobre Ko-fi Floating Button (opcional)

Si querés el widget flotante de Ko-fi en todas las páginas, agregar en `app/layout.tsx`:

```typescript
// En el <body>, al final:
<Script
  src="https://storage.ko-fi.com/cdn/scripts/overlay-widget.js"
  strategy="lazyOnload"
  onLoad={() => {
    // @ts-ignore
    window.kofiWidgetOverlay?.draw('myscriptum', {
      type: 'floating-chat',
      'floating-chat.donateButton.text': 'Apoyar',
      'floating-chat.donateButton.background-color': '#7a5b3a',
      'floating-chat.donateButton.text-color': '#fff',
    });
  }}
/>
```

Esto agrega un botón flotante en toda la app. Recomiendo usarlo solo en la página `/support` para no ser invasivo.
