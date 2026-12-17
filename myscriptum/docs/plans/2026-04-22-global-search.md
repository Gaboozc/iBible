# Búsqueda Global de Versículos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir búsqueda full-text de versículos bíblicos sobre los JSON estáticos existentes usando Fuse.js, accesible desde cualquier página.

**Architecture:** Un índice de búsqueda se genera en build-time a partir de los JSON estáticos en `/public/data/bible/`. El cliente descarga el índice una vez (lazy, al abrir la búsqueda) y busca con Fuse.js. Una nueva página `/search` muestra resultados con link directo al capítulo. Un botón de búsqueda en MobileNav y el header de Library disparan un modal de búsqueda rápida.

**Tech Stack:** Fuse.js, Next.js App Router, client components, localStorage para cacheo de índice.

---

## Files

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `scripts/build-search-index.js` | Crear | Genera `public/data/search-index.json` en build |
| `package.json` | Modificar | Agregar script y dependencia |
| `lib/search/useVerseSearch.ts` | Crear | Hook que carga índice y busca con Fuse.js |
| `components/SearchModal.tsx` | Crear | Modal de búsqueda rápida con resultados |
| `app/search/page.tsx` | Crear | Página de resultados de búsqueda completa |
| `components/MobileNav.tsx` | Modificar | Agregar botón de búsqueda |
| `app/library/page.tsx` | Modificar | Agregar botón de búsqueda en header |

---

### Task 1: Instalar Fuse.js y generar el índice en build

**Files:**
- Modify: `package.json`
- Create: `scripts/build-search-index.js`

- [ ] **Step 1: Instalar Fuse.js**

```bash
cd iBible/myscriptum
npm install fuse.js
```

- [ ] **Step 2: Crear el script generador del índice**

Crear `scripts/build-search-index.js`:

```javascript
const fs = require('fs');
const path = require('path');

// Lee el catálogo de libros
const catalogPath = path.join(__dirname, '../data/bibleCatalog.ts');
// Usamos el JSON pre-generado en public/
const versionsToIndex = ['rv1909', 'kjv'];

async function buildSearchIndex() {
  const entries = [];

  for (const version of versionsToIndex) {
    const bibleDir = path.join(__dirname, '../public/data/bible', version);
    if (!fs.existsSync(bibleDir)) {
      console.warn(`Missing bible dir: ${bibleDir}`);
      continue;
    }

    // Recorre cada libro
    const books = fs.readdirSync(bibleDir).filter((f) =>
      fs.statSync(path.join(bibleDir, f)).isDirectory()
    );

    for (const book of books) {
      const bookDir = path.join(bibleDir, book);
      const chapters = fs.readdirSync(bookDir).filter((f) => f.endsWith('.json'));

      for (const chapterFile of chapters) {
        const chapterNum = parseInt(chapterFile.replace('.json', ''), 10);
        if (isNaN(chapterNum)) continue;

        try {
          const raw = fs.readFileSync(path.join(bookDir, chapterFile), 'utf8');
          const data = JSON.parse(raw);
          if (!Array.isArray(data.verses)) continue;

          for (const verse of data.verses) {
            entries.push({
              v: version,        // version
              b: book,           // book slug
              c: chapterNum,     // chapter
              n: verse.number,   // verse number
              t: verse.text,     // text
            });
          }
        } catch {
          // skip malformed
        }
      }
    }
  }

  const outPath = path.join(__dirname, '../public/data/search-index.json');
  fs.writeFileSync(outPath, JSON.stringify(entries), 'utf8');
  console.log(`Search index built: ${entries.length} verses → ${outPath}`);
}

buildSearchIndex().catch(console.error);
```

- [ ] **Step 3: Agregar el script al build en package.json**

En `package.json`, modificar el `prebuild`:

```json
{
  "scripts": {
    "prebuild": "node scripts/prepare-static-data.js && node scripts/build-search-index.js",
    "dev": "next dev",
    "build": "npm run prebuild && next build",
    "start": "next start",
    "lint": "eslint",
    "build:search": "node scripts/build-search-index.js"
  }
}
```

- [ ] **Step 4: Generar el índice por primera vez**

```bash
npm run build:search
```

Verificar que existe `public/data/search-index.json` y tiene el formato correcto:

```json
[{"v":"rv1909","b":"genesis","c":1,"n":1,"t":"EN el principio crió Dios..."}]
```

- [ ] **Step 5: Commit**

```bash
git add scripts/build-search-index.js package.json public/data/search-index.json
git commit -m "feat: agregar índice de búsqueda full-text de versículos"
```

---

### Task 2: Hook de búsqueda con Fuse.js

**Files:**
- Create: `lib/search/useVerseSearch.ts`

- [ ] **Step 1: Crear el hook**

Crear `lib/search/useVerseSearch.ts`:

```typescript
'use client';

import { useCallback, useRef, useState } from 'react';
import Fuse from 'fuse.js';

export interface SearchEntry {
  v: string; // version: 'rv1909' | 'kjv'
  b: string; // book slug
  c: number; // chapter
  n: number; // verse number
  t: string; // text
}

export interface SearchResult {
  item: SearchEntry;
  score: number;
}

const INDEX_URL = '/data/search-index.json';
const FUSE_OPTIONS = {
  keys: ['t'],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 3,
  limit: 30,
};

let cachedIndex: SearchEntry[] | null = null;
let cachedFuse: Fuse<SearchEntry> | null = null;

async function loadIndex(): Promise<Fuse<SearchEntry>> {
  if (cachedFuse) return cachedFuse;

  const res = await fetch(INDEX_URL, { cache: 'force-cache' });
  if (!res.ok) throw new Error('Failed to load search index');

  cachedIndex = (await res.json()) as SearchEntry[];
  cachedFuse = new Fuse(cachedIndex, FUSE_OPTIONS);
  return cachedFuse;
}

export function useVerseSearch(version: 'rv1909' | 'kjv') {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const search = useCallback(
    async (query: string) => {
      if (query.trim().length < 3) {
        setResults([]);
        return;
      }

      abortRef.current = false;
      setIsLoading(true);
      setError(null);

      try {
        const fuse = await loadIndex();
        if (abortRef.current) return;

        const raw = fuse.search(query);
        const filtered = raw
          .filter((r) => r.item.v === version)
          .slice(0, 20) as SearchResult[];

        setResults(filtered);
      } catch {
        setError('Error al buscar. Intenta de nuevo.');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    },
    [version]
  );

  const clear = useCallback(() => {
    abortRef.current = true;
    setResults([]);
    setError(null);
  }, []);

  return { results, isLoading, error, search, clear };
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/search/useVerseSearch.ts
git commit -m "feat: hook useVerseSearch con Fuse.js y lazy loading del índice"
```

---

### Task 3: Modal de búsqueda rápida

**Files:**
- Create: `components/SearchModal.tsx`

- [ ] **Step 1: Crear el modal**

Crear `components/SearchModal.tsx`:

```typescript
'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useVerseSearch } from '@/lib/search/useVerseSearch';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { bibleVersion, language } = useLanguage();
  const { results, isLoading, error, search, clear } = useVerseSearch(bibleVersion);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      clear();
    }
  }, [isOpen, clear]);

  useEffect(() => {
    const t = setTimeout(() => search(query), 300);
    return () => clearTimeout(t);
  }, [query, search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-16 px-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-200">
          <Search className="h-5 w-5 text-slate-400 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'es' ? 'Buscar versículos...' : 'Search verses...'}
            className="flex-1 text-slate-900 text-base outline-none placeholder:text-slate-400"
          />
          {query && (
            <button onClick={() => { setQuery(''); clear(); }} className="text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          )}
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 ml-1" aria-label="Cerrar búsqueda">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Resultados */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
          {isLoading && (
            <div className="py-8 text-center text-sm text-slate-500">
              {language === 'es' ? 'Buscando...' : 'Searching...'}
            </div>
          )}
          {error && (
            <div className="py-6 text-center text-sm text-red-500">{error}</div>
          )}
          {!isLoading && query.length >= 3 && results.length === 0 && !error && (
            <div className="py-8 text-center text-sm text-slate-500">
              {language === 'es' ? 'Sin resultados para' : 'No results for'} &ldquo;{query}&rdquo;
            </div>
          )}
          {results.map(({ item }, idx) => (
            <Link
              key={idx}
              href={`/study/${item.b}/${item.c}`}
              onClick={onClose}
              className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-slate-400 flex-shrink-0 mt-1" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-500 mb-0.5 uppercase tracking-wide">
                  {item.b} {item.c}:{item.n}
                </p>
                <p className="text-sm text-slate-900 line-clamp-2">{item.t}</p>
              </div>
            </Link>
          ))}
          {query.length < 3 && query.length > 0 && (
            <div className="py-6 text-center text-xs text-slate-400">
              {language === 'es' ? 'Escribe al menos 3 caracteres' : 'Type at least 3 characters'}
            </div>
          )}
          {query.length === 0 && (
            <div className="py-8 text-center text-sm text-slate-400">
              {language === 'es'
                ? 'Escribe una palabra o frase para buscar'
                : 'Type a word or phrase to search'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/SearchModal.tsx
git commit -m "feat: modal de búsqueda de versículos con resultados en tiempo real"
```

---

### Task 4: Integrar SearchModal en MobileNav y Library

**Files:**
- Modify: `components/MobileNav.tsx`
- Modify: `app/library/page.tsx`

- [ ] **Step 1: Agregar botón de búsqueda a MobileNav**

En `components/MobileNav.tsx`, importar `SearchModal` y `Search`:

```typescript
import { Search } from 'lucide-react';
import { useState } from 'react';
import { SearchModal } from '@/components/SearchModal';
```

Agregar estado y modal en el cuerpo del componente (antes del return):

```typescript
const [searchOpen, setSearchOpen] = useState(false);
```

En el JSX, agregar el botón de búsqueda entre los nav items existentes y el modal:

```typescript
// Dentro de la nav del MobileNav, agregar antes del cierre:
<button
  onClick={() => setSearchOpen(true)}
  className="flex flex-col items-center gap-1 px-3 py-2"
  aria-label="Buscar versículos"
>
  <Search className="h-5 w-5" style={{ color: palette?.accent?.secondary ?? '#7a5b3a' }} />
  <span className="text-[10px] font-medium" style={{ color: palette?.text?.primary ?? '#6b5a4e' }}>
    Buscar
  </span>
</button>

<SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
```

- [ ] **Step 2: Agregar botón de búsqueda en Library header**

En `app/library/page.tsx`, la `<nav>` del header ya tiene botones. Importar `SearchModal` y agregar:

```typescript
import { SearchModal } from '@/components/SearchModal';

// Estado dentro del componente:
const [searchOpen, setSearchOpen] = useState(false);

// Dentro del <nav>, antes del botón Moon/Sun:
<button
  onClick={() => setSearchOpen(true)}
  className="p-1.5 sm:p-2 rounded-lg transition"
  style={{ backgroundColor: palette.accent.secondary, color: palette.text.light }}
  aria-label="Buscar versículos"
>
  <Search className="h-4 w-4 sm:h-5 sm:w-5" />
</button>

// Al final del componente, antes del cierre del div:
<SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
```

Agregar `Search` al import de lucide-react en la línea existente.

- [ ] **Step 3: Probar**

```
1. npm run dev
2. Click en el ícono de búsqueda en la nav inferior
3. Escribir "amor" → deben aparecer versículos
4. Click en un resultado → navega a /study/[book]/[chapter]
5. Verificar que funciona en modo oscuro
6. Probar con KJV: buscar "love"
```

- [ ] **Step 4: Commit**

```bash
git add components/MobileNav.tsx app/library/page.tsx
git commit -m "feat: integrar búsqueda de versículos en nav y library"
```
