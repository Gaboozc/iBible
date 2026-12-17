# MyScriptum iBible UI UX Audit

Fecha: 2026-04-22
Alcance auditado: todos los archivos en [myscriptum/app](myscriptum/app), [myscriptum/components](myscriptum/components), [myscriptum/lib](myscriptum/lib), [myscriptum/data/bibleCatalog.ts](myscriptum/data/bibleCatalog.ts), estilos y config visual en [myscriptum/app/globals.css](myscriptum/app/globals.css), [myscriptum/next.config.ts](myscriptum/next.config.ts), [myscriptum/postcss.config.mjs](myscriptum/postcss.config.mjs), [myscriptum/package.json](myscriptum/package.json).

## 1. VISUAL AUDIT — Current State

### Home (/home)
Referencias: [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx), [myscriptum/app/home/page.tsx#L104](myscriptum/app/home/page.tsx#L104), [myscriptum/app/home/page.tsx#L12](myscriptum/app/home/page.tsx#L12), [myscriptum/app/home/page.tsx#L13](myscriptum/app/home/page.tsx#L13)
- Estado visual actual: hero editorial con blobs difusos, tarjetas glassmorphism, tipografía display y CTA clara. Es la página más pulida.
- Qué se siente inconsistente: usa una estética propia no compartida por Library/Study/Progress; parece otro producto.
- Deuda visual concreta:
- Uso intensivo de hex hardcodeados en clases Tailwind como "bg-[#F4EFE6]", "text-[#2A1C12]", "bg-[#7A5B3A]".
- Tipografía aislada por página con Fraunces y Manrope, mientras global usa Arial.
- Estado loading/error del versículo es solo texto, sin skeleton ni estructura visual equivalente al estado loaded.

### Library (/library)
Referencias: [myscriptum/app/library/page.tsx](myscriptum/app/library/page.tsx), [myscriptum/app/library/page.tsx#L83](myscriptum/app/library/page.tsx#L83), [myscriptum/app/library/page.tsx#L90](myscriptum/app/library/page.tsx#L90)
- Estado visual actual: layout funcional y denso con acordeones anidados (testamento/libro/capítulo), fuerte dependencia de color por ThemeContext.
- Qué se siente inconsistente: mezcla estilos inline con Tailwind utilitario en el mismo componente; interacción visual poco homogénea.
- Deuda visual concreta:
- Patrón de estilo inline repetido con "style={{ backgroundColor: palette... }}".
- CTA y estados activos dependen de color sin reforzar jerarquía por tipografía/espaciado.
- Botón flotante de marcar leído en capítulo (hover-only) no comunica bien en móvil.

### Study (/study/[book]/[chapter])
Referencias base: [myscriptum/app/study/[book]/[chapter]/page.tsx](myscriptum/app/study/[book]/[chapter]/page.tsx), [myscriptum/components/Study/StudyTabs.tsx](myscriptum/components/Study/StudyTabs.tsx), [myscriptum/components/Study/ChapterNavDropdown.tsx](myscriptum/components/Study/ChapterNavDropdown.tsx)
- Estado visual actual: cabecera utilitaria + tabs + contenedores por sección. Buen nivel de contenido, pero densidad alta y estilo heterogéneo entre tabs.
- Qué se siente inconsistente: algunas tabs parecen académicas, otras de prototipo. No hay patrón unificado de empty/error/loading.
- Deuda visual concreta:
- Tabs con "overflow-x-auto" sin señal visual de scroll lateral en móvil.
- Tipos y colores por sección varían sin escala sistemática.
- Header usa elementos pequeños con competencia de controles en una sola banda.

#### Context Tab
Referencias: [myscriptum/components/Study/HistoricalContextTab.tsx](myscriptum/components/Study/HistoricalContextTab.tsx)
- Aspecto: tarjetas tipo dashboard con iconografía y bloques de contexto.
- Problemas: exceso de cajas con bordes similares reduce escaneo visual; fallback "próximamente" es genérico.

#### Text Tab
Referencias: [myscriptum/components/Study/TextTab.tsx](myscriptum/components/Study/TextTab.tsx), [myscriptum/components/Study/TextTab.tsx#L70](myscriptum/components/Study/TextTab.tsx#L70)
- Aspecto: listado de versículos expandibles, notas por versículo y nota de capítulo.
- Problemas: toda la tarjeta del versículo es click target para expandir, lo cual penaliza selección/copiar texto; jerarquía de lectura bíblica compite con controles.
- Deuda: clases de estado con "border-2" y fondos fuertes para cada versículo generan ruido visual en capítulos largos.

#### Analysis Tab
Referencias: [myscriptum/components/Study/AnalysisTab.tsx](myscriptum/components/Study/AnalysisTab.tsx)
- Aspecto: secciones numeradas y panel de palabras repetidas.
- Problemas: patrones de tarjeta repetitivos y largos bloques sin mecanismos de colapso; cansa en móvil.

#### Etymology Tab
Referencias: [myscriptum/components/Study/EtymologyTab.tsx](myscriptum/components/Study/EtymologyTab.tsx)
- Aspecto: buscador + acordeones complejos + semántica ampliada.
- Problemas: densidad de información alta y profundidad excesiva por entrada; mezcla de diccionario curado y masivo sin separación visual clara.
- Deuda: múltiples fondos de color por bloque sin tokenización común.

#### Connections Tab
Referencias: [myscriptum/components/Study/ConnectionsTab.tsx](myscriptum/components/Study/ConnectionsTab.tsx), [myscriptum/components/Study/NetworkVisualization.tsx](myscriptum/components/Study/NetworkVisualization.tsx)
- Aspecto: agrupación por tipo + grafo Cytoscape + panel de detalle.
- Problemas: grafo fijo a 450px ocupa mucho en móvil; controles de zoom no explican estado; leyenda compite con el contenido principal.

#### Reflection Tab
Referencias: [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx), [myscriptum/components/Study/QuestionsTab.tsx#L161](myscriptum/components/Study/QuestionsTab.tsx#L161)
- Aspecto: metodología inductiva por etapas con acordeones de preguntas.
- Problemas: botón "Guardar respuesta" existe visualmente pero no confirma acción al usuario (la persistencia ocurre en onChange), creando disonancia UX.

### Progress (/progress)
Referencias: [myscriptum/app/progress/page.tsx](myscriptum/app/progress/page.tsx), [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx)
- Estado visual actual: dashboard de métricas en estilo slate/blue independiente del tema principal.
- Qué se siente inconsistente: lenguaje visual distinto del resto de la app (especialmente Home y Study).
- Deuda visual concreta:
- Fondo "bg-gradient-to-b from-slate-50 to-slate-100" + links blue default no alineados con paleta del ThemeContext.
- Métricas y barras no usan tokens compartidos.

### My Notes (/my-notes)
Referencias: [myscriptum/app/my-notes/page.tsx](myscriptum/app/my-notes/page.tsx), [myscriptum/components/MyNotesView.tsx](myscriptum/components/MyNotesView.tsx), [myscriptum/components/MyNotesView.tsx#L172](myscriptum/components/MyNotesView.tsx#L172)
- Estado visual actual: árbol libro/capítulo con notas y borrado rápido.
- Qué se siente inconsistente: encabezados con slug técnico en lugar de nombre humano; visual utilitario más que producto.
- Deuda visual concreta:
- Fechas hardcodeadas en locale es-ES.
- Estados vacíos y agrupación sin CTA contextual a volver al capítulo.

### Status (/status)
Referencias: [myscriptum/app/status/page.tsx](myscriptum/app/status/page.tsx), [myscriptum/app/status/page.tsx#L23](myscriptum/app/status/page.tsx#L23)
- Estado visual actual: página de diagnóstico de estilo distinto (azules/indigo) y texto técnico.
- Qué se siente inconsistente: totalmente fuera del sistema visual de la app principal.
- Deuda visual concreta:
- Usa enlaces con etiqueta a nativa en vez de Link.
- Mensajería y colores no respetan theme/language del producto.

## 2. VISUAL IMPROVEMENTS — Per Component/Page

- Home, [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx): reemplazar hex hardcodeados por tokens de tema y utilidades semánticas. Prioridad HIGH. Mejora consistencia cross-page y mantenimiento.
- Home, [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx): definir patrón visual equivalente para loading/error del versículo (skeleton card + helper text). Prioridad MEDIUM. Evita salto perceptual de calidad.
- Library, [myscriptum/app/library/page.tsx](myscriptum/app/library/page.tsx): eliminar mezcla inline-heavy moviendo color/spacing a clases tokenizadas y variantes de componentes. Prioridad HIGH. Reduce deuda de mantenimiento y divergencia visual.
- Library, [myscriptum/app/library/page.tsx](myscriptum/app/library/page.tsx): reforzar jerarquía del acordeón (tipografía, peso, densidad) y estado seleccionado persistente por libro/capítulo. Prioridad MEDIUM.
- Study header, [myscriptum/app/study/[book]/[chapter]/page.tsx](myscriptum/app/study/[book]/[chapter]/page.tsx): separar controles en dos filas en móvil y priorizar navegación/libro/version sobre acciones secundarias. Prioridad HIGH. Reduce saturación táctil.
- Study tabs, [myscriptum/components/Study/StudyTabs.tsx](myscriptum/components/Study/StudyTabs.tsx): añadir indicador de overflow horizontal (fade/chevron) y tamaño táctil mínimo consistente. Prioridad HIGH.
- Text Tab, [myscriptum/components/Study/TextTab.tsx](myscriptum/components/Study/TextTab.tsx): mover toggle expandir a un botón explícito y dejar el texto principal seleccionable. Prioridad HIGH. Mejora experiencia de lectura y estudio.
- Analysis Tab, [myscriptum/components/Study/AnalysisTab.tsx](myscriptum/components/Study/AnalysisTab.tsx): introducir colapso por secciones largas y resumen sticky corto. Prioridad MEDIUM.
- Etymology Tab, [myscriptum/components/Study/EtymologyTab.tsx](myscriptum/components/Study/EtymologyTab.tsx): separar visualmente resultados curados vs ampliados con headers y chips de origen. Prioridad MEDIUM.
- Connections Tab, [myscriptum/components/Study/ConnectionsTab.tsx](myscriptum/components/Study/ConnectionsTab.tsx): hacer altura del grafo responsive por breakpoint y permitir colapsar leyenda. Prioridad MEDIUM.
- Reflection Tab, [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx): alinear semántica de "Guardar respuesta" con feedback real (toast/check + timestamp). Prioridad HIGH.
- Progress, [myscriptum/app/progress/page.tsx](myscriptum/app/progress/page.tsx) y [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx): migrar a paleta/theme del producto y estandarizar bloques KPI. Prioridad HIGH.
- My Notes, [myscriptum/components/MyNotesView.tsx](myscriptum/components/MyNotesView.tsx): mostrar nombre de libro legible en vez de slug, y CTA al capítulo fuente. Prioridad HIGH.
- Status, [myscriptum/app/status/page.tsx](myscriptum/app/status/page.tsx): unificar visual + i18n + navegación con sistema principal. Prioridad MEDIUM.

## 3. MISSING UI PATTERNS

- Empty states:
- Faltan ilustraciones/acciones claras en vacíos de Context/Analysis/Connections/Questions/Etymology con copy accionable.
- En [myscriptum/components/MyNotesView.tsx](myscriptum/components/MyNotesView.tsx) falta CTA directo a Library o capítulo reciente.

- Loading states:
- Predomina texto plano "Cargando..." en lugar de skeleton estructural en [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx), [myscriptum/components/Study/TextTab.tsx](myscriptum/components/Study/TextTab.tsx), [myscriptum/app/study/[book]/[chapter]/page.tsx](myscriptum/app/study/[book]/[chapter]/page.tsx).
- Para listas de contenido bíblico, skeleton es preferible; spinner solo para acciones cortas y locales.

- Error states:
- Varios fallos de fetch retornan null en loaders sin surface claro al usuario final en [myscriptum/lib/bible/loader.ts](myscriptum/lib/bible/loader.ts) y [myscriptum/lib/bible/analysis-loader.ts](myscriptum/lib/bible/analysis-loader.ts).
- Falta patrón visual homogéneo de error recuperable con retry contextual.

- Transitions y micro-animations:
- Hay transitions básicas, pero sin coreografía entre tabs ni entre estados vacíos/cargados.
- Faltan transiciones de entrada/salida en paneles pesados de Study para mejorar percepción de continuidad.

- Feedback en acciones:
- Guardado de notas/respuestas no confirma estado guardado de forma explícita en [myscriptum/components/Study/VerseNotesButton.tsx](myscriptum/components/Study/VerseNotesButton.tsx) y [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx).

## 4. TYPOGRAPHY & DESIGN SYSTEM AUDIT

Referencias: [myscriptum/app/globals.css](myscriptum/app/globals.css), [myscriptum/app/globals.css#L25](myscriptum/app/globals.css#L25), [myscriptum/lib/contexts/ThemeContext.tsx](myscriptum/lib/contexts/ThemeContext.tsx), [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx)

- Escala tipográfica:
- No hay escala tipográfica única aplicada en todas las páginas.
- Home usa display fonts y tamaños grandes; otras páginas dependen de defaults de Tailwind.

- Consistencia de font-family:
- Global declara Arial en body.
- Home inyecta Fraunces/Manrope localmente.
- Resultado: discontinuidad fuerte entre rutas.

- Sistema de color:
- Existe paleta en ThemeContext, pero no se aplica de forma universal.
- Coexisten palette tokens + Tailwind slate/blue + hex directos.

- Espaciado:
- Se observan patrones dispares de padding y gap entre páginas y tabs.
- Falta mapa de spacing semántico para headers, cards, secciones y formularios.

- Recomendación mínima de token cleanup:
- Definir tokens semánticos base: surface, surface-muted, text-primary, text-secondary, accent, success, warning, danger.
- Consolidar tipografías en globals y reservar display font solo para headings definidos por token.
- Definir spacing scale para layout: section, card, control, compact.
- Sustituir gradualmente hex/classes arbitrarias por tokens en Home y Progress primero.

## 5. MOBILE EXPERIENCE AUDIT

Referencias: [myscriptum/components/MobileNav.tsx](myscriptum/components/MobileNav.tsx), [myscriptum/components/MobileNav.tsx#L20](myscriptum/components/MobileNav.tsx#L20), [myscriptum/components/Study/StudyTabs.tsx](myscriptum/components/Study/StudyTabs.tsx), [myscriptum/components/Study/ChapterNavDropdown.tsx](myscriptum/components/Study/ChapterNavDropdown.tsx), [myscriptum/components/Study/NetworkVisualization.tsx](myscriptum/components/Study/NetworkVisualization.tsx)

- Qué se rompe o se siente apretado:
- En Study se oculta totalmente MobileNav, perdiendo navegación global rápida.
- Header de Study concentra demasiados controles en viewport pequeño.
- Dropdown de navegación de capítulo en overlay fijo puede competir con sticky header.

- Navegación móvil:
- Tabs horizontales no muestran affordance suficiente de desplazamiento.
- No hay shortcut contextual consistente entre capítulo, notas y progreso.

- Touch targets:
- Algunos controles en tabs/header tienen tamaño límite en densidad alta.
- Icon-only buttons carecen de labels accesibles en varias zonas.

- Legibilidad del contenido bíblico:
- TextTab mantiene buena legibilidad base, pero añade demasiados bloques secundarios por versículo expandido.
- Grafo de conexiones con altura fija 450px ocupa demasiado en pantallas pequeñas.

## 6. CONTENT & RESOURCE ENHANCEMENTS (solo datos estáticos existentes)

Referencias: [myscriptum/lib/bible/analysis-loader.ts](myscriptum/lib/bible/analysis-loader.ts), [myscriptum/components/Study/ConnectionsTab.tsx](myscriptum/components/Study/ConnectionsTab.tsx), [myscriptum/components/Study/EtymologyTab.tsx](myscriptum/components/Study/EtymologyTab.tsx), [myscriptum/data/bibleCatalog.ts](myscriptum/data/bibleCatalog.ts)

- Cross-references:
- En TextTab, marcar versículos que tienen conexiones disponibles y abrir detalle contextual al tocar.
- En ConnectionsTab, añadir acceso directo desde referencia a capítulo destino dentro de la misma app.

- Etymology:
- Visualizar familias léxicas como grupos colapsables por raíz en vez de solo listas largas.
- Mostrar badges consistentes de idioma, Strong y frecuencia para escaneo rápido.

- Historical context:
- Transformar el contexto en línea temporal resumida por capítulo con eventos clave ya presentes en datos.
- Añadir resaltado de profetas/imperios con chips filtrables intra-tab.

- Discoverability entre capítulos/libros:
- Desde Library y Study, usar metadata del catálogo para sugerir siguiente capítulo relacionado o continuidad temática sin APIs nuevas.

## 7. FUNCTIONAL UX IMPROVEMENTS (sin backend nuevo)

- Navigation flow:
- Mantener navegación global mínima en Study (compact bottom/top helper) para evitar callejón sin salida móvil.
- Introducir deep-linking de tab activa en URL query para volver al mismo contexto de estudio.

- Reading experience:
- Permitir modo lectura limpia en TextTab (ocultar paneles secundarios temporalmente).
- Mejorar desplazamiento y memoria de posición al cambiar tab y regresar.

- Note-taking workflow:
- Confirmación visual inmediata al guardar/editar/borrar nota.
- Atajos contextuales para saltar a notas del capítulo o del versículo actual.

- Progress UX:
- Añadir timestamp de última actualización y explicación corta de cómo se calculan métricas.
- Unificar copy y tono con resto de la aplicación.

- Search in current page/chapter:
- Añadir filtro local de versículos dentro de TextTab usando datos ya cargados en memoria.
- Añadir búsqueda local en preguntas/etimología de capítulo con highlight.

## 8. ACCESSIBILITY AUDIT

Referencias: [myscriptum/components/Study/NetworkVisualization.tsx](myscriptum/components/Study/NetworkVisualization.tsx), [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx), [myscriptum/components/Study/VerseNotesButton.tsx](myscriptum/components/Study/VerseNotesButton.tsx), [myscriptum/app/status/page.tsx](myscriptum/app/status/page.tsx), [myscriptum/components/MobileNav.tsx](myscriptum/components/MobileNav.tsx)

- ARIA labels faltantes:
- Varios icon-only buttons dependen de title o carecen de aria-label explícito.
- Textareas y campos dependen de placeholder en algunos puntos donde etiqueta visible/aria puede reforzarse.

- Contraste:
- Combinaciones texto-slate-500/400 sobre fondos claros en microcopy y estados secundarios son frágiles para WCAG AA.
- Estados desactivados y badges en ciertos módulos tienen contraste borderline.

- Keyboard navigation:
- Acordeones personalizados y overlays requieren revisión de orden de tabulación y escape key.
- En NetworkVisualization, interacción principal es pointer-first; falta alternativa robusta teclado/screen-reader para nodos.

- Screen reader gaps:
- Falta live region para confirmaciones de guardado.
- Falta naming más explícito en acciones repetidas de editar/eliminar nota por item.

- Semántica de navegación:
- Status usa enlaces a nativos en vez de Link y no hereda patrones de navegación accesible del resto.

## 9. PRIORITIZED MASTER LIST

### 🔴 CRITICAL
- Afecta: [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx)
- Problema: botón "Guardar respuesta" sugiere commit manual pero el guardado real ocurre en onChange; causa confusión y posible pérdida percibida.
- Fix: alinear comportamiento real con UI (save explícito real o remover botón y mostrar autosave confirmado).
- Esfuerzo: M

- Afecta: [myscriptum/components/Study/TextTab.tsx](myscriptum/components/Study/TextTab.tsx)
- Problema: click target global en tarjeta de versículo dificulta selección/copiado de texto bíblico.
- Fix: mover expansión a control dedicado y mantener texto seleccionable.
- Esfuerzo: M

### 🟠 HIGH
- Afecta: [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx), [myscriptum/app/library/page.tsx](myscriptum/app/library/page.tsx), [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx)
- Problema: sistema visual fragmentado por mezcla de tokens, slate defaults y hex hardcodeados.
- Fix: consolidar colores/tipografías/spacing en tokens semánticos compartidos.
- Esfuerzo: L

- Afecta: [myscriptum/components/Study/StudyTabs.tsx](myscriptum/components/Study/StudyTabs.tsx)
- Problema: discoverability limitada de tabs horizontales en móvil.
- Fix: añadir affordance de scroll y mejorar tamaño táctil consistente.
- Esfuerzo: S

- Afecta: [myscriptum/components/MobileNav.tsx](myscriptum/components/MobileNav.tsx)
- Problema: navegación global desaparece por completo en Study.
- Fix: ofrecer variante compacta de navegación/context actions en Study.
- Esfuerzo: M

- Afecta: [myscriptum/components/MyNotesView.tsx](myscriptum/components/MyNotesView.tsx)
- Problema: muestra slugs técnicos y no facilita salto a capítulo fuente.
- Fix: mapear a nombres legibles y agregar CTA contextual.
- Esfuerzo: M

### 🟡 MEDIUM
- Afecta: [myscriptum/components/Study/ConnectionsTab.tsx](myscriptum/components/Study/ConnectionsTab.tsx), [myscriptum/components/Study/NetworkVisualization.tsx](myscriptum/components/Study/NetworkVisualization.tsx)
- Problema: grafo demasiado dominante en móvil y sin alternativa de lectura resumida prioritaria.
- Fix: altura responsive, colapso de leyenda y vista lista prioritaria.
- Esfuerzo: M

- Afecta: [myscriptum/components/Study/EtymologyTab.tsx](myscriptum/components/Study/EtymologyTab.tsx)
- Problema: densidad de contenido y jerarquía visual sobrecargadas.
- Fix: segmentar resultados por origen y aplicar niveles de detalle progresivo.
- Esfuerzo: M

- Afecta: [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx)
- Problema: lenguaje visual fuera del resto + loading/error poco ricos.
- Fix: unificar estilo con theme y añadir skeleton/feedback coherente.
- Esfuerzo: M

- Afecta: [myscriptum/app/status/page.tsx](myscriptum/app/status/page.tsx)
- Problema: página visualmente aislada, sin i18n y con navegación inconsistente.
- Fix: migrar al layout/theme/componentes base del producto.
- Esfuerzo: S

### 🟢 LOW
- Afecta: [myscriptum/app/globals.css](myscriptum/app/globals.css), [myscriptum/lib/contexts/ThemeContext.tsx](myscriptum/lib/contexts/ThemeContext.tsx)
- Problema: body font global y fuentes por página no alineadas.
- Fix: definir política tipográfica global + excepciones explícitas de display.
- Esfuerzo: S

- Afecta: [myscriptum/components/Study/AnalysisTab.tsx](myscriptum/components/Study/AnalysisTab.tsx), [myscriptum/components/Study/HistoricalContextTab.tsx](myscriptum/components/Study/HistoricalContextTab.tsx)
- Problema: cards largas sin colapso opcional.
- Fix: fold/unfold por bloque y resumen inicial.
- Esfuerzo: S

- Afecta: [myscriptum/components/Study/VerseNotesButton.tsx](myscriptum/components/Study/VerseNotesButton.tsx)
- Problema: falta aria-live para feedback y microcopy de estado de guardado.
- Fix: live region polite y mensajes de confirmación.
- Esfuerzo: S

## File Coverage (auditado)

### app
- [myscriptum/app/layout.tsx](myscriptum/app/layout.tsx)
- [myscriptum/app/providers.tsx](myscriptum/app/providers.tsx)
- [myscriptum/app/page.tsx](myscriptum/app/page.tsx)
- [myscriptum/app/home/page.tsx](myscriptum/app/home/page.tsx)
- [myscriptum/app/library/page.tsx](myscriptum/app/library/page.tsx)
- [myscriptum/app/study/[book]/[chapter]/page.tsx](myscriptum/app/study/[book]/[chapter]/page.tsx)
- [myscriptum/app/progress/page.tsx](myscriptum/app/progress/page.tsx)
- [myscriptum/app/my-notes/page.tsx](myscriptum/app/my-notes/page.tsx)
- [myscriptum/app/status/page.tsx](myscriptum/app/status/page.tsx)
- [myscriptum/app/api/verse-of-day/route.ts](myscriptum/app/api/verse-of-day/route.ts)
- [myscriptum/app/api/health/route.ts](myscriptum/app/api/health/route.ts)
- [myscriptum/app/api/analysis/[book]/[chapter]/[type]/route.ts](myscriptum/app/api/analysis/[book]/[chapter]/[type]/route.ts)
- [myscriptum/app/actions/catalog.ts](myscriptum/app/actions/catalog.ts)

### components
- [myscriptum/components/MobileNav.tsx](myscriptum/components/MobileNav.tsx)
- [myscriptum/components/ProgressTracker.tsx](myscriptum/components/ProgressTracker.tsx)
- [myscriptum/components/MyNotesView.tsx](myscriptum/components/MyNotesView.tsx)
- [myscriptum/components/Study/StudyTabs.tsx](myscriptum/components/Study/StudyTabs.tsx)
- [myscriptum/components/Study/TextTab.tsx](myscriptum/components/Study/TextTab.tsx)
- [myscriptum/components/Study/HistoricalContextTab.tsx](myscriptum/components/Study/HistoricalContextTab.tsx)
- [myscriptum/components/Study/AnalysisTab.tsx](myscriptum/components/Study/AnalysisTab.tsx)
- [myscriptum/components/Study/EtymologyTab.tsx](myscriptum/components/Study/EtymologyTab.tsx)
- [myscriptum/components/Study/ConnectionsTab.tsx](myscriptum/components/Study/ConnectionsTab.tsx)
- [myscriptum/components/Study/QuestionsTab.tsx](myscriptum/components/Study/QuestionsTab.tsx)
- [myscriptum/components/Study/ChapterNavDropdown.tsx](myscriptum/components/Study/ChapterNavDropdown.tsx)
- [myscriptum/components/Study/LexiconTab.tsx](myscriptum/components/Study/LexiconTab.tsx)
- [myscriptum/components/Study/NetworkVisualization.tsx](myscriptum/components/Study/NetworkVisualization.tsx)
- [myscriptum/components/Study/VerseNotesButton.tsx](myscriptum/components/Study/VerseNotesButton.tsx)

### lib and data
- [myscriptum/lib/contexts/ThemeContext.tsx](myscriptum/lib/contexts/ThemeContext.tsx)
- [myscriptum/lib/contexts/LanguageContext.tsx](myscriptum/lib/contexts/LanguageContext.tsx)
- [myscriptum/lib/storage/localStore.ts](myscriptum/lib/storage/localStore.ts)
- [myscriptum/lib/storage/verseNotes.ts](myscriptum/lib/storage/verseNotes.ts)
- [myscriptum/lib/bible/loader.ts](myscriptum/lib/bible/loader.ts)
- [myscriptum/lib/bible/analysis-loader.ts](myscriptum/lib/bible/analysis-loader.ts)
- [myscriptum/lib/bible/book-dir-map.ts](myscriptum/lib/bible/book-dir-map.ts)
- [myscriptum/lib/bible/catalog-generator.ts](myscriptum/lib/bible/catalog-generator.ts)
- [myscriptum/lib/bible/slugMap.ts](myscriptum/lib/bible/slugMap.ts)
- [myscriptum/lib/actions/lexicon.ts](myscriptum/lib/actions/lexicon.ts)
- [myscriptum/lib/utils.ts](myscriptum/lib/utils.ts)
- [myscriptum/data/bibleCatalog.ts](myscriptum/data/bibleCatalog.ts)

### styles and config
- [myscriptum/app/globals.css](myscriptum/app/globals.css)
- [myscriptum/next.config.ts](myscriptum/next.config.ts)
- [myscriptum/postcss.config.mjs](myscriptum/postcss.config.mjs)
- [myscriptum/package.json](myscriptum/package.json)
