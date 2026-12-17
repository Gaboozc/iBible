# MyScriptum (iBible)

Aplicacion web de estudio biblico con interfaz bilingue (es/en), lectura por capitulos, pestañas de analisis y progreso local del usuario.

## Estado Real Del Proyecto

- El producto activo vive en `myscriptum/` (Next.js App Router).
- El contenido biblico se sirve desde JSON estatico en `myscriptum/public/data`.
- No hay base de datos ni autenticacion en la aplicacion actual.
- El progreso, notas y respuestas se guardan en `localStorage`.

## Stack Actual

- Framework: Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Estilos/UI: Tailwind CSS v4 + componentes propios + Lucide/Radix
- Backend: Route Handlers de Next.js para lectura de contenido estatico
- Persistencia: `localStorage` en cliente
- Deploy objetivo: Vercel

## Estructura Principal

- `myscriptum/app` rutas de interfaz y API
- `myscriptum/components` componentes de UI
- `myscriptum/lib` loaders, storage local y utilidades
- `myscriptum/data/bible` fuente de datos JSON
- `myscriptum/public/data` datos copiados al build para consumo en runtime

## Funcionalidades Implementadas

- Biblioteca biblica por testamento/libro/capitulo
- Vista de estudio por capitulo con tabs:
  - Contexto
  - Texto
  - Analisis
  - Etimologia
  - Conexiones
  - Reflexion
- Seleccion de version biblica (`rv1909` y `kjv`)
- Versiculo del dia
- Notas por capitulo y respuestas de reflexion
- Seguimiento de progreso:
  - capitulos leidos
  - libros iniciados
  - versiculos leidos (calculado desde capitulos marcados)
  - dias activos de estudio

## Ejecutar En Local

Desde `myscriptum/`:

```bash
npm install
npm run dev
```

Verificacion:

```bash
npm run lint
npm run build
```

## Notas Sobre Documentacion Del Root

Los documentos en la raiz (`ARCHITECTURE.md`, `TECH_STACK.md`, etc.) contienen parte de la vision y planes historicos. Algunos apartados describen una arquitectura futura (DB/Auth) que aun no esta integrada en la app actual.

## Repositorio

- Repo: https://github.com/Gaboozc/iBible