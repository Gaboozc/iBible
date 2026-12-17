# PWA / Modo Offline — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir MyScriptum en una PWA instalable con modo offline: los capítulos visitados se cachean automáticamente con un Service Worker, y la app funciona sin internet.

**Architecture:** Se usa `next-pwa` (wrapper de Workbox para Next.js) para generar el Service Worker automáticamente. La estrategia de caché es: App Shell (stale-while-revalidate), páginas estáticas (cache-first), datos de Bible JSON (cache-first con expiración). Un manifest.json habilita la instalación.

**Tech Stack:** next-pwa, Workbox, Web App Manifest, Next.js 16.

---

## Files

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `package.json` | Modificar | Agregar next-pwa |
| `next.config.ts` | Modificar | Configurar next-pwa y Workbox |
| `public/manifest.json` | Crear | Web App Manifest para instalación |
| `public/icons/` | Crear | Iconos PWA (192x192, 512x512) |
| `app/layout.tsx` | Modificar | Agregar `<link rel="manifest">` y meta tags |

---

### Task 1: Instalar y configurar next-pwa

**Files:**
- Modify: `package.json`
- Modify: `next.config.ts`

- [ ] **Step 1: Instalar next-pwa**

```bash
cd iBible/myscriptum
npm install next-pwa
npm install --save-dev @types/next-pwa
```

- [ ] **Step 2: Modificar next.config.ts**

Reemplazar el contenido de `next.config.ts`:

```typescript
import type { NextConfig } from "next";
import withPWA from "next-pwa";

const pwaConfig = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  runtimeCaching: [
    // Bible JSON data — cache-first, never expire (static content)
    {
      urlPattern: /\/data\/bible\/.+\.json$/,
      handler: "CacheFirst",
      options: {
        cacheName: "bible-data",
        expiration: {
          maxEntries: 2000,
          maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
        },
      },
    },
    // Search index — cache-first
    {
      urlPattern: /\/data\/search-index\.json$/,
      handler: "CacheFirst",
      options: {
        cacheName: "search-index",
        expiration: { maxEntries: 1, maxAgeSeconds: 60 * 60 * 24 * 7 },
      },
    },
    // API routes — network-first (fresh data preferred)
    {
      urlPattern: /\/api\/.*/,
      handler: "NetworkFirst",
      options: {
        cacheName: "api-cache",
        networkTimeoutSeconds: 5,
        expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 },
      },
    },
    // Google Fonts
    {
      urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
      handler: "CacheFirst",
      options: {
        cacheName: "google-fonts",
        expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
      },
    },
  ],
});

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/home",
        permanent: true,
      },
    ];
  },
};

export default pwaConfig(nextConfig);
```

- [ ] **Step 3: Verificar que el build no falla**

```bash
npm run build
```

Debe aparecer en la salida: `PWA support is enabled`. Los archivos `public/sw.js` y `public/workbox-*.js` deben generarse.

- [ ] **Step 4: Commit**

```bash
git add next.config.ts package.json
git commit -m "feat: configurar next-pwa con estrategias de caché para datos bíblicos"
```

---

### Task 2: Web App Manifest

**Files:**
- Create: `public/manifest.json`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Crear el manifest**

Crear `public/manifest.json`:

```json
{
  "name": "MyScriptum — Estudia la Biblia",
  "short_name": "MyScriptum",
  "description": "Plataforma de formación bíblica con contexto histórico, etimología y conexiones intertextuales.",
  "start_url": "/home",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#7a5b3a",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/assets/img/logo.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/assets/img/logo.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    }
  ],
  "categories": ["education", "books", "lifestyle"],
  "lang": "es",
  "screenshots": []
}
```

- [ ] **Step 2: Agregar meta tags en layout.tsx**

En `app/layout.tsx`, en el objeto `metadata` agregar:

```typescript
export const metadata: Metadata = {
  title: "MyScriptum — Estudia la Biblia con Contexto Histórico",
  description: "Plataforma de formación bíblica seria con contexto histórico profundo, etimología hebrea/griega y conexiones intertextuales. 100% gratis.",
  keywords: "biblia, estudio bíblico, contexto histórico, etimología hebrea, formación bíblica",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MyScriptum",
  },
  themeColor: "#7a5b3a",
};
```

En el `<html>`, agregar `<link rel="apple-touch-icon" href="/assets/img/logo.png" />` en el `<head>` si hace falta (se puede hacer via metadata en Next.js):

```typescript
// En layout.tsx, agregar en el export metadata:
icons: {
  apple: '/assets/img/logo.png',
},
```

- [ ] **Step 3: Commit**

```bash
git add public/manifest.json app/layout.tsx
git commit -m "feat: Web App Manifest para instalación como PWA"
```

---

### Task 3: Indicador de estado offline en la UI

**Files:**
- Create: `components/OfflineBanner.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Crear el banner**

Crear `components/OfflineBanner.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    setIsOffline(!navigator.onLine);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg text-sm font-medium text-white"
      style={{ backgroundColor: '#374151' }}
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-4 w-4" />
      Modo sin conexión — contenido cacheado disponible
    </div>
  );
}
```

- [ ] **Step 2: Agregar en layout.tsx**

```typescript
import { OfflineBanner } from '@/components/OfflineBanner';

// Dentro del <Providers>:
<Providers>
  {children}
  <MobileNav />
  <OfflineBanner />
</Providers>
```

- [ ] **Step 3: Probar offline**

```
1. npm run build && npm start (el SW solo funciona en producción)
2. Abrir http://localhost:3000 en Chrome
3. Navegar a /study/genesis/1 (cachear el capítulo)
4. DevTools → Network → Offline
5. Recargar la página
6. Verificar: el capítulo sigue visible
7. Verificar: aparece el banner "Modo sin conexión"
8. Verificar: el banner desaparece al volver a Online
```

- [ ] **Step 4: Commit**

```bash
git add components/OfflineBanner.tsx app/layout.tsx
git commit -m "feat: banner de modo offline con detección de conectividad"
```
