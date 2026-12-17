# MyScriptum / iBible — Status Report

Fecha: 2026-04-22  
Auditoría: revisión de documentación, código fuente, estructura de datos, rutas, lint y build.

---

## Prioridad General (CRITICAL → NICE-TO-HAVE)

### CRITICAL

#### 1) Error funcional de navegación desde Home hacia Study por slugs incompatibles
- El endpoint de verso del día retorna slugs en inglés como `john`, `matthew`, `romans`, `genesis`.
- La navegación en Home usa ese slug directo para construir la URL de estudio.
- El catálogo y la resolución de libros en Study dinámico usan slugs en español para varios libros (`juan`, `mateo`, `romanos`), por lo que la pantalla puede caer en “Libro no encontrado”.

Evidencia:
- `myscriptum/app/api/verse-of-day/route.ts` (líneas 17, 23, 29, 33)
- `myscriptum/app/home/page.tsx` (línea 209)
- `myscriptum/app/study/[book]/[chapter]/page.tsx` (bloque de búsqueda de libro por `b.slug === bookSlug`)
- `myscriptum/lib/bible/catalog-generator.ts` (líneas 57, 60, 62)

Impacto:
- Conversión rota en CTA principal (“Ver más”).
- Flujo usuario-home -> lectura profunda queda inconsistente.

---

#### 2) Lint en estado fallido (bloqueador de calidad/CI)
Resultado de `npm run lint`: 11 errores, 4 warnings.

Errores clave:
- Hook de React invocado condicionalmente:
  - `myscriptum/components/Study/QuestionsTab.tsx` (hook `useState` después de un early return)
- Entidades no escapadas en JSX:
  - `myscriptum/app/home/page.tsx` (comillas en versículo)
- Uso de `<a href="/">` en vez de `Link`:
  - `myscriptum/app/progress/page.tsx`
- Uso de `any` explícito en red de conexiones:
  - `myscriptum/components/Study/NetworkVisualization.tsx`

Impacto:
- Pipeline de calidad rojo.
- Riesgo de regresiones y deuda técnica acumulada.

---

#### 3) Build con advertencia de patrón demasiado amplio en API de análisis
- El build compila, pero emite advertencia de “Overly broad patterns can lead to build performance issues and over bundling”.
- La advertencia apunta a la construcción de rutas de archivo dinámicas con `path.join(dataRoot, type, resolvedBook, ...)`.

Evidencia:
- `myscriptum/app/api/analysis/[book]/[chapter]/[type]/route.ts` (líneas 74 y 77)

Impacto:
- Riesgo de build/deploy más lentos.
- Potencial sobreempaquetado para serverless.

---

### HIGH

#### 4) Desalineación fuerte entre documentación y estado real del proyecto
- Root docs describen stack con Prisma/PostgreSQL/Auth, pero app activa funciona con datos estáticos + localStorage.
- En `myscriptum/package.json` no hay `prisma`, `@prisma/client`, `next-auth`.
- No existen archivos de auth ni middleware ni prisma en `myscriptum`.

Evidencia:
- `README.md` (root), `ROADMAP.md`, `SCHEMA_PRISMA.md`, `SETUP_COMPLETE.md` vs.
- `myscriptum/package.json`
- búsqueda de archivos: sin `middleware`, sin `auth`, sin `prisma` en app activa.

Impacto:
- Riesgo de expectativas incorrectas (negocio, roadmap, onboarding técnico).

---

#### 5) Endpoint de health expone datos de entorno innecesarios
- El health endpoint devuelve campos de entorno (`nodeEnv`, `vercelUrl`, `hasDataDir` orientativo).

Evidencia:
- `myscriptum/app/api/health/route.ts` (líneas 8 a 11)

Impacto:
- Superficie de información pública mayor a la necesaria.

---

### MEDIUM

#### 6) Valores de progreso parcialmente “placeholder”
- El tracker calcula capítulos y libros iniciados correctamente.
- Pero `versiclesRead` y `daysActive` se quedan en `0` fijo.

Evidencia:
- `myscriptum/components/ProgressTracker.tsx` (set de estado con `versiclesRead: 0`, `daysActive: 0`)

Impacto:
- UX de progreso incompleta y métricas poco confiables.

---

#### 7) Convivencia de dos páginas de estudio (legacy + dinámica)
- Existe `app/study/page.tsx` hardcodeada a Ezequiel 1.
- Existe `app/study/[book]/[chapter]/page.tsx` como flujo principal dinámico.

Evidencia:
- `myscriptum/app/study/page.tsx`
- `myscriptum/app/study/[book]/[chapter]/page.tsx`

Impacto:
- Riesgo de comportamiento duplicado y mantenimiento más caro.

---

#### 8) Logging de depuración excesivo en cliente
- Hay múltiples `console.log` y `console.error` en pantallas y loaders de runtime.

Evidencia:
- `myscriptum/app/study/[book]/[chapter]/page.tsx`
- `myscriptum/lib/bible/loader.ts`
- `myscriptum/lib/bible/analysis-loader.ts`

Impacto:
- Ruido en consola y potencial fuga de información no crítica en producción.

---

### NICE-TO-HAVE

#### 9) Consistencia de UX/i18n en labels de navegación
- Parte de labels están traducidos por contexto (`t(...)`), pero hay etiquetas fijas como “Notes”.

Evidencia:
- `myscriptum/components/MobileNav.tsx`

---

## 1. PROJECT OVERVIEW

MyScriptum/iBible es una plataforma de estudio bíblico profundo enfocada en:
- contexto histórico por capítulo,
- análisis estructural,
- etimología,
- conexiones intertextuales,
- reflexión guiada,
- experiencia bilingüe ES/EN.

Problema que resuelve:
- evitar lectura aislada del texto sin marco histórico-cultural, y transformar la lectura en formación estructurada.

Arquitectura actual real:
- Frontend/Fullstack: Next.js App Router (v16) + React 19 + TypeScript.
- UI: Tailwind + Lucide + Radix (select/dropdown/dialog).
- Estado: Context API para idioma/tema + localStorage para progreso/notas.
- Data: JSON estático en `data/bible`, copiado a `public/data` en prebuild.
- APIs: rutas internas (`/api/health`, `/api/verse-of-day`, `/api/analysis/...`).

Estructura principal:
- UI páginas: `myscriptum/app/*`
- Componentes de estudio: `myscriptum/components/Study/*`
- Carga de datos: `myscriptum/lib/bible/*`
- Catálogo: `myscriptum/data/bibleCatalog.ts`
- Scripts de generación/preparación: `myscriptum/scripts/*`

---

## 2. CURRENT STATE

### Qué funciona correctamente hoy

#### Navegación base y shell
- Redirect raíz a home.
  - `myscriptum/next.config.ts`
- Home, biblioteca, estudio, progreso, notas y status renderizan.
  - `myscriptum/app/home/page.tsx`
  - `myscriptum/app/library/page.tsx`
  - `myscriptum/app/study/[book]/[chapter]/page.tsx`
  - `myscriptum/app/progress/page.tsx`
  - `myscriptum/app/my-notes/page.tsx`
  - `myscriptum/app/status/page.tsx`

#### Biblioteca bíblica jerárquica
- Carga catálogo por testamento/libro/capítulo y navegación a estudio.
  - `myscriptum/app/library/page.tsx`
  - `myscriptum/app/actions/catalog.ts`
  - `myscriptum/data/bibleCatalog.ts`

#### Estudio por pestañas
- Tabs de Contexto, Texto, Análisis, Etimología, Conexiones, Reflexión.
  - `myscriptum/components/Study/StudyTabs.tsx`
- Carga texto de capítulo por versión (`rv1909`, `kjv`) y análisis por API.
  - `myscriptum/lib/bible/loader.ts`
  - `myscriptum/lib/bible/analysis-loader.ts`
  - `myscriptum/app/api/analysis/[book]/[chapter]/[type]/route.ts`

#### Persistencia local funcional
- Progreso de lectura, notas de capítulo, respuestas de reflexión, preferencias tema/idioma.
  - `myscriptum/lib/storage/localStore.ts`
- Notas por versículo CRUD.
  - `myscriptum/lib/storage/verseNotes.ts`
  - `myscriptum/components/Study/VerseNotesButton.tsx`
  - `myscriptum/components/MyNotesView.tsx`

#### Cobertura de contenido estático
- 66 libros en RV1909 y 66 en KJV.
- Carpetas de análisis/contexto/etimología/conexiones/preguntas para 66 libros.
- Quality report escaneó 1189 capítulos.

Evidencia:
- Conteos en shell: 66/66 por tipo.
- `myscriptum/data/bible/quality-report.json`

#### Build de producción
- `npm run build` finaliza con éxito.
- Se generan rutas estáticas y dinámicas esperadas.

---

## 3. ISSUES & BUGS

### Funcionales
- Bug crítico de slug en verso del día -> estudio (ver CRITICAL #1).

### Calidad de código
- Lint fallando (11 errores).
- Warnings por `isActive` no usado en varios tabs.

### Rendimiento
- Advertencia de patrón de archivos muy amplio en API de análisis durante build.
- Generación de catálogo y lecturas fs sincrónicas en server (`readdirSync`) aunque cacheado en memoria.

### Seguridad
- Health endpoint con detalles de entorno.
- No hay auth/middleware para proteger estado de usuario (hoy todo local).

### Consistencia
- Documentación principal no refleja estado técnico real.

---

## 4. MISSING PIECES

### Incompleto/parcial
- Backend real con DB persistente multiusuario: no implementado en app activa.
- Autenticación real: no implementada.
- Tests automáticos (unit/integration/e2e): no presentes.
- Métricas de progreso completas (días activos, versículos reales): parcial.
- Endurecimiento production (observabilidad, rate limiting, error boundaries globales): incompleto.

### Planificado pero no construido (según docs)
- Prisma + PostgreSQL + NextAuth (según roadmap/docs root).
- Timeline histórica interactiva real con filtros avanzados.
- Stack documental y scripts de DB descritos, pero no presentes en `myscriptum/package.json` actual.

### TODO/FIXME/placeholders
- No hay grandes bloques TODO explícitos en app code, pero hay placeholders funcionales en UI (mensajes “funcionalidad será añadida próximamente”).
- Campos de progreso en 0 fijo (placeholder de producto).

---

## 5. IMPROVEMENT OPPORTUNITIES

### Refactor técnico
1. Unificar slugs canónicos (ES/EN) con una capa de mapping central compartida por:
   - verse-of-day API,
   - catálogo,
   - routing study,
   - loaders de data.
2. Eliminar o reconvertir `app/study/page.tsx` para evitar duplicidad con ruta dinámica.
3. Tipar `NetworkVisualization` sin `any` y separar adapters Cytoscape.
4. Limpiar logs de depuración y normalizar manejo de errores.
5. Reducir variabilidad de file-system patterns en API de análisis para mejorar build/serverless.

### Best practices faltantes
1. Test suite mínima:
   - unit (mappers/slugs/loaders),
   - integration de API routes,
   - smoke e2e de rutas críticas.
2. Observabilidad:
   - Sentry/Logtail,
   - métricas de errores por ruta.
3. Seguridad:
   - hardening de `/api/health`,
   - headers de seguridad,
   - estrategia anti-abuso en endpoints públicos.

### UX/UI
1. Corregir CTA roto de Home.
2. Internacionalizar labels residuales (ej. “Notes”).
3. Mejorar estados vacíos y mensajes de fallback con acciones claras.
4. Mostrar progreso real por días y hábitos (streak/consistencia).

---

## 6. NEW FEATURES TO INTEGRATE

### Mayor valor (alineado al propósito del proyecto)
1. Sincronización de estudio en la nube:
   - progreso, notas, respuestas, bookmarks por usuario.
2. Búsqueda bíblica avanzada:
   - full-text + filtros por libro, tema, periodo, idioma.
3. Timeline histórica de verdad:
   - eventos, reyes, profetas, y navegación cruzada directa a capítulos.
4. Planes de estudio guiados:
   - rutas por tema/época/libro con metas semanales.
5. Perfil de aprendizaje:
   - métricas, hábitos, recomendaciones personalizadas.

### Integraciones sugeridas
1. Persistencia y auth:
   - Supabase (Postgres + Auth) o Neon + Clerk/NextAuth.
2. Observabilidad:
   - Sentry + analytics de producto (PostHog/GA4).
3. Búsqueda:
   - Meilisearch/OpenSearch para consultas rápidas.
4. Caché y edge:
   - Vercel KV/Edge config para payloads frecuentes.

### Para hacerlo production-ready
1. Corregir bug crítico de slugs y dejar lint en verde.
2. Introducir tests mínimos y gate de CI.
3. Endurecer APIs públicas y definir políticas de logging.
4. Alinear documentación raíz con el estado real.
5. Definir roadmap incremental realista:
   - v1 estático robusto,
   - v2 sync + auth,
   - v3 búsqueda + timeline avanzada.

---

## Resumen Ejecutivo
- El proyecto sí está funcional en su núcleo de estudio bíblico con datos masivos locales y UI moderna.
- El mayor problema operativo hoy es la inconsistencia de slugs que rompe un flujo principal desde Home.
- El mayor problema de ingeniería es la brecha entre documentación/plan y el estado real del código desplegable.
- La base es sólida para pasar a producción ligera, pero necesita correcciones críticas, calidad automática y alineación documental antes de escalar.