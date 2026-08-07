# Graph Report - .  (2026-08-06)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2150 nodes · 4946 edges · 153 communities (107 shown, 46 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- site-workspace.service.ts
- legacy-projection.ts
- SiteDocument
- EditorPage
- node-renderer.ts
- NodeImageCarousel
- nodes.ts
- interactive-demo-document.ts
- REDPOLL — Fuera de alcance del MVP
- card-presets.ts
- studio
- src/index.ts
- SiteWorkspaceService
- SiteNode
- SlideBehaviourDirective
- site-document-store.ts
- variant-contract.ts
- template-manifest.ts
- editor-page.ts
- document-factory.ts
- templates/index.ts
- builders.ts
- browser-smoke.mjs
- SiteDocumentV3
- content-pack-assets.ts
- ProjectList
- EditorBottomSheet
- What You Must Do When Invoked
- editor-catalog.ts
- MediaStoreService
- ContentBlock
- newId
- v3-bridge-browser.mjs
- BlockType
- dependencies
- theme-presets.ts
- PreviewDevice
- visual.ts
- scripts
- media-store.service.spec.ts
- EditorDragEngineService
- MediaLibrary
- compilerOptions
- multipage-browser.mjs
- site-model/package.json
- page-routing.ts
- devDependencies
- collections-browser.mjs
- theme-browser.mjs
- editor-surface-browser.mjs
- templates-browser.mjs
- experience-browser.mjs
- visual-baseline-browser.mjs
- advanced-editor-browser.mjs
- build-content-pack-media.mjs
- media-browser.mjs
- media-store.service.ts
- Site
- TemplateManifest
- NodeLink
- http
- svg-sanitizer.ts
- site-document.ts
- IndexedDbMediaDatabase
- CollectionCategory
- library.spec.ts
- restaurante.ts
- graphify reference: extra exports and benchmark
- REDPOLL
- Redpoll.Api.Tests.csproj
- Studio
- .handleHistoryShortcut
- VERIFICACION-ESTADO-TECNICO.md
- carousels.test.mjs
- legacy-projection.test.mjs
- ApiHealthService
- node-ops.test.mjs
- panels.test.mjs
- App
- agencia.ts
- bienestar.ts
- boutique.ts
- estudio-creativo.ts
- evento.ts
- graphify reference: query, path, explain
- collection-filters.test.mjs
- REDPOLL — Versiones verificadas
- studio/package.json
- BrowserMediaImageProcessor
- .insertInto
- MediaVideo
- Q: Localizar el flujo crear sitio, editor, añadir bloque y dependencias para la Etapa 3
- Q: Rediseño mobile-first completo del editor REDPOLL
- Q: Implementar REDPOLL Tactile Editor Alpha con gestures touch, bottom sheet, cuatro plantillas, edición directa, DnD anidado y persistencia
- Q: Plan BLOQUE-00: fundaciones visuales, Theme Template ContentPack, tokens y schema 3
- Q: Que el usuario pueda poner imágenes reales en su sitio: MediaAsset en site-model; MediaStoreService con IndexedDB; modal Biblioteca de medios; render img real y responsive; propiedades completas; bloque galería; estado vacío; builds, tests, capturas y BLOQUE-01.md. PRIMER TURNO: solo el plan.
- Q: Implementar imágenes reales y galería persistente en REDPOLL usando las carpetas correctas
- Q: REDPOLL — BLOQUE 1: experiencia inicial y sistema visual; construir Inicio, Plantillas, Preview, Crear sitio y validar sin rediseñar el editor
- Q: Rediseñar la estructura mobile-first del editor conservando selección, catálogo, preview, persistencia y DnD actual
- Q: ¿Dónde quedaron el núcleo táctil avanzado y el CRUD de sitios?
- Q: Crear una ruta paso a paso para implementar la calidad visual de REDPOLL
- collections.test.mjs
- site-document.test.mjs
- typescript
- serve-dist.mjs
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- MVP Scope
- D-019 — Clave nueva para schema 7
- Editor Page Template
- 04-CARDS-COLECCIONES.md
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- AGENTS.md
- Hero Food Image (Master)
- SiteDocumentV3
- extraction-spec.md
- AC-01 — Inicio reconocible
- ActionResult
- HttpGet
- Fact
- App Shell Template
- REDPOLL App Tokens
- Bloque 01: Imágenes y Media Library
- Bloque 01: Experiencia Inicial
- Bloque 01: Modelo Estructural V3
- Bloque 02: Editor Mobile-First
- Bloque 02: Integración Renderer Canvas
- Bloque 03: Núcleo Táctil y CRUD
- Bloque 04: Baseline Calidad Visual
- Bloque 04: Navbar + Hero Fuego y Sal
- Bloque 04: ContentPack y Derivadas
- Bloque 04: Renderer y Variantes
- Bloque 04: Secciones Posteriores
- Bloque 05: Renderer y Decoraciones
- Bloque 06: Sistema Multipágina
- Bloque 07: Assets Seguros
- Bloque 07: Imagen Avanzada
- Bloque 08: Cards y Colecciones
- Bloque 08: Verificación Previa Cards
- Bloque 08: Filtros y Evidencia
- Bloque 09: Tabs y Accordion
- Bloque 09: Carruseles y Slider
- Bloque 09: Componentes Interactivos
- Bloque 10: Motor Visual
- Bloque 11: Biblioteca de Plantillas

## God Nodes (most connected - your core abstractions)
1. `EditorPage` - 163 edges
2. `SiteWorkspaceService` - 97 edges
3. `findNodeById()` - 58 edges
4. `SiteNode` - 54 edges
5. `fail()` - 48 edges
6. `SiteDocumentV3` - 46 edges
7. `ok()` - 42 edges
8. `draft()` - 39 edges
9. `stamped()` - 39 edges
10. `nodeChildren()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Editor Page Template` --semantically_similar_to--> `Deuda del renderer semántico`  [INFERRED] [semantically similar]
  apps/studio/src/app/features/editor/editor-page/editor-page.html → KNOWN-ISSUES.md
- `ThemePreset` --references--> `SiteTheme`  [EXTRACTED]
  apps/studio/src/app/core/theme-presets.ts → packages/site-model/src/index.ts
- `hasNavigationLinks()` --calls--> `nodeChildren()`  [EXTRACTED]
  apps/studio/src/app/shared/document-renderer/page-renderer.ts → packages/site-model/src/document/nodes.ts
- `everyNode()` --calls--> `nodeChildren()`  [EXTRACTED]
  apps/studio/src/app/core/collection-examples.spec.ts → packages/site-model/src/document/nodes.ts
- `CollectionExample` --references--> `CollectionCategory`  [EXTRACTED]
  apps/studio/src/app/core/collection-examples.ts → packages/site-model/src/document/nodes.ts

## Import Cycles
- 2-file cycle: `packages/site-model/src/index.ts -> packages/site-model/src/variant-contract.ts -> packages/site-model/src/index.ts`

## Hyperedges (group relationships)
- **Persistence and Migration Flow** — acceptance_criteria_ac14, acceptance_criteria_ac16, decisions_d019 [EXTRACTED 0.90]
- **Document Renderer System** — apps_studio_src_app_shared_document_renderer_site_document_renderer, apps_studio_src_app_shared_document_renderer_page_renderer, apps_studio_src_app_shared_document_renderer_node_renderer [EXTRACTED 1.00]
- **Legacy Site Renderer System** — apps_studio_src_app_shared_site_renderer_site_renderer, apps_studio_src_app_shared_site_renderer_site_block [INFERRED 0.90]
- **Redpoll Visual Quality & Immersion Flow** — fuego_y_sal, site_renderer, site_document_v3 [EXTRACTED 0.90]
- **Renderer Implementation Fragmentation** — site_renderer, site_document_renderer, editor_page [EXTRACTED 0.95]
- **Core Product Documentation** — product_brief_md, mvp_md [EXTRACTED 1.00]
- **Editor UI Implementation** — apps_studio_src_app_features_editor_editor_page_editor_page_html, apps_studio_src_app_app_html [EXTRACTED 1.00]

## Communities (153 total, 46 thin omitted)

### Community 0 - "site-workspace.service.ts"
Cohesion: 0.07
Nodes (107): SiteDocumentProjection, SiteDocumentService, Injectable, MigrationReport, AssetUsage, BlockPatch, SaveState, SyncState (+99 more)

### Community 1 - "legacy-projection.ts"
Cohesion: 0.05
Nodes (75): CardPreset, applyLegacyBlockPatch(), createTextNode(), LegacyBlockPatch, nodeById(), ok(), reboundAction(), Step (+67 more)

### Community 2 - "SiteDocument"
Cohesion: 0.05
Nodes (45): ActionResult, ActionResult, HttpGet, HealthController, HealthResponse, CancellationToken, IReadOnlyList, JsonElement (+37 more)

### Community 4 - "node-renderer.ts"
Cohesion: 0.06
Nodes (18): CARTA, CATEGORIAS, escapeForSelector(), formatCounterValue(), layoutToVars(), NodeRenderer, parseCounterValue(), ParsedCounterValue (+10 more)

### Community 5 - "NodeImageCarousel"
Cohesion: 0.07
Nodes (28): ImageOptions, NodeImageCarousel, carousel(), image(), Component, HostListener, MediaImage, POSITIONS (+20 more)

### Community 6 - "nodes.ts"
Cohesion: 0.05
Nodes (42): BadgeNode, BeforeAfterNode, COLLECTION_FILTER_MODES, COLLECTION_LAYOUTS, CollectionFilters, COLUMN_RATIOS, CONTENT, CONTENT_NODE_TYPES (+34 more)

### Community 7 - "interactive-demo-document.ts"
Cohesion: 0.07
Nodes (33): accordionItem(), beforeAfter(), button(), card(), heading(), image(), interactiveDemoDocument(), interactiveSections() (+25 more)

### Community 8 - "REDPOLL — Fuera de alcance del MVP"
Cohesion: 0.04
Nodes (48): Alcance técnico excluido en esta etapa documental, Analítica compleja, Analítica, optimización y operación, Animaciones, efectos avanzados y video de fondo, API pública y webhooks, Blog y contenido dinámico, Búsqueda interna del sitio, Certificados TLS, CDN y correo (+40 more)

### Community 9 - "card-presets.ts"
Cohesion: 0.09
Nodes (33): action(), badge(), BY_ID, CARD_PRESET_IDS, CARD_PRESETS, CardPresetId, createAccordionNode(), createCardNode() (+25 more)

### Community 10 - "studio"
Cohesion: 0.05
Nodes (42): build, serve, test, builder, configurations, defaultConfiguration, options, cli (+34 more)

### Community 11 - "src/index.ts"
Cohesion: 0.08
Nodes (48): cardMatchesCategory(), cardMatchesQuery(), cardSearchText(), categoryCounts(), CollectionFilterState, hasVisibleFilters(), normalizeText(), visibleCards() (+40 more)

### Community 13 - "SiteNode"
Cohesion: 0.08
Nodes (24): CardOptions, Kit, StackOptions, TemplatePageSpec, AccordionItemNode, AccordionNode, CardNode, ColumnNode (+16 more)

### Community 14 - "SlideBehaviourDirective"
Cohesion: 0.08
Nodes (8): NodeCarousel, Host, Component, Component, SlideBehaviourDirective, Host, Component, Directive

### Community 15 - "site-document-store.ts"
Cohesion: 0.11
Nodes (30): EMPTY_REPORT, isBlockRole, isBlockType, isLegacyPlaceholder(), isRecord(), isSectionType, isSectionVariant, isTemplateId (+22 more)

### Community 16 - "variant-contract.ts"
Cohesion: 0.10
Nodes (22): TemplateBlockSeed, PAGE_PRESET_IDS, PAGE_PRESETS, SiteRenderer, Component, SectionDecor, LegacyShellProjection, SectionSeed (+14 more)

### Community 17 - "template-manifest.ts"
Cohesion: 0.11
Nodes (28): TemplateCategoryId, anatomy(), findClashes(), fingerprint(), heroReuse(), identityOf(), INTERACTION_ORDER, matchesQuery() (+20 more)

### Community 18 - "editor-page.ts"
Cohesion: 0.08
Nodes (26): blockByType(), BLOCKS, EditorTopBar, Component, DragData, PropertiesMode, PropertiesTab, TemplatePreview (+18 more)

### Community 19 - "document-factory.ts"
Cohesion: 0.15
Nodes (20): assetsFromTemplate(), createPageDocument(), createSection(), createSiteDocument(), sectionSeedFrom(), seedFromTemplateBlock(), splitShell(), styleOf() (+12 more)

### Community 20 - "templates/index.ts"
Cohesion: 0.13
Nodes (21): TemplateCategory, TemplateInteractionTag, TemplateStyleTag, buildDocument(), createContext(), createKit(), TemplateBuildSpec, defineTemplate() (+13 more)

### Community 21 - "builders.ts"
Cohesion: 0.16
Nodes (24): backgroundOf(), base(), borderOf(), color(), Colorish, Common, CommonWithoutVariant, layoutOf() (+16 more)

### Community 22 - "browser-smoke.mjs"
Cohesion: 0.21
Nodes (22): boxes(), call(), currentTargetPoint(), elementPoint(), evaluate(), gripHit(), mouseDrag(), pending (+14 more)

### Community 23 - "SiteDocumentV3"
Cohesion: 0.14
Nodes (10): routes, SiteApiService, SiteRemoteConflictError, Injectable, StoreLoadResult, RemoteSiteRecord, SITE_REMOTE_STORE, SiteRemoteStore (+2 more)

### Community 24 - "content-pack-assets.ts"
Cohesion: 0.12
Nodes (21): ASSETS_BY_ID, buildAsset(), BuiltinMediaAsset, CONTENT_PACKS, contentPackByTemplate(), definePack(), FUEGO_Y_SAL, LEGACY_ASSET_IDS (+13 more)

### Community 25 - "ProjectList"
Cohesion: 0.11
Nodes (5): TemplateSort, ProjectList, Component, HostListener, TemplateId

### Community 26 - "EditorBottomSheet"
Cohesion: 0.11
Nodes (11): EditorBottomSheet, Component, clippingCeiling(), EditorContextToolbar, Host, Component, ToolbarPlacement, Component (+3 more)

### Community 28 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 29 - "editor-catalog.ts"
Cohesion: 0.15
Nodes (19): card(), CardSeed, composedSeed(), contactSeed(), ctaSeed(), flat, footerSeed(), heroSeed() (+11 more)

### Community 30 - "MediaStoreService"
Cohesion: 0.17
Nodes (7): builtinMediaAssetById(), ALLOWED_TYPES, MediaStoreService, Inject, Injectable, Inject, Optional

### Community 31 - "ContentBlock"
Cohesion: 0.14
Nodes (3): BlockDropTarget, SelectedEntry, ContentBlock

### Community 32 - "newId"
Cohesion: 0.15
Nodes (3): createBlockNode(), newId(), cloneWithNewIds()

### Community 33 - "v3-bridge-browser.mjs"
Cohesion: 0.15
Nodes (18): BLOCK_STYLE, call(), click(), clickByText(), consoleErrors, evaluate(), evidence, fill() (+10 more)

### Community 34 - "BlockType"
Cohesion: 0.11
Nodes (4): BlockDefinition, SectionDefinition, LegacyBlockBinding, BlockType

### Community 35 - "dependencies"
Cohesion: 0.11
Nodes (19): @angular/cdk, @angular/common, @angular/compiler, @angular/core, @angular/forms, @angular/platform-browser, @angular/router, dependencies (+11 more)

### Community 36 - "theme-presets.ts"
Cohesion: 0.16
Nodes (12): DEFAULT_THEME, NormalizedTheme, normalizeTheme(), PEDIDOS, theme(), THEME_PRESETS, ThemePreset, themePresetById() (+4 more)

### Community 37 - "PreviewDevice"
Cohesion: 0.14
Nodes (8): EditorCanvas, Component, EditorDeviceSwitcher, Component, TemplateLibraryPreview, Component, HostListener, PreviewDevice

### Community 38 - "visual.ts"
Cohesion: 0.11
Nodes (18): ABOUT_VARIANTS, AboutVariant, BENEFITS_VARIANTS, BenefitsVariant, BLOCK_ROLES, CONTACT_VARIANTS, ContactVariant, CTA_VARIANTS (+10 more)

### Community 39 - "scripts"
Cohesion: 0.11
Nodes (18): scripts, build, build:content-packs, ng, serve:dist, start, test, test:advanced-editor (+10 more)

### Community 40 - "media-store.service.spec.ts"
Cohesion: 0.16
Nodes (7): MediaDatabase, MediaImageProcessor, ProcessedMedia, FixedImageProcessor, HERO_FOOD, MemoryMediaDatabase, StoredMediaRecord

### Community 41 - "EditorDragEngineService"
Cohesion: 0.17
Nodes (5): DragSession, EditorDragEngineService, EditorDragKind, MagneticDropTarget, Injectable

### Community 42 - "MediaLibrary"
Cohesion: 0.16
Nodes (3): MediaLibrary, Component, HostListener

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, declaration, declarationMap, exactOptionalPropertyTypes, isolatedModules, module, moduleResolution, noImplicitReturns (+9 more)

### Community 44 - "multipage-browser.mjs"
Cohesion: 0.17
Nodes (12): call(), check(), checks, clickText(), evaluate(), frames, pending, screenshot() (+4 more)

### Community 45 - "site-model/package.json"
Cohesion: 0.12
Nodes (15): author, description, exports, files, keywords, license, main, name (+7 more)

### Community 46 - "page-routing.ts"
Cohesion: 0.23
Nodes (15): anchorsOf(), BrokenLink, brokenLinks(), hrefKind(), isValidSlug(), linksOf(), NavigationEntry, normalizeSlug() (+7 more)

### Community 47 - "devDependencies"
Cohesion: 0.13
Nodes (15): @angular/build, @angular/cli, @angular/compiler-cli, devDependencies, @angular/build, @angular/cli, @angular/compiler-cli, jsdom (+7 more)

### Community 48 - "collections-browser.mjs"
Cohesion: 0.21
Nodes (12): call(), check(), checks, clickText(), evaluate(), pending, screenshot(), sleep() (+4 more)

### Community 49 - "theme-browser.mjs"
Cohesion: 0.21
Nodes (12): call(), check(), checks, clickText(), evaluate(), pending, screenshot(), sleep() (+4 more)

### Community 50 - "editor-surface-browser.mjs"
Cohesion: 0.29
Nodes (13): call(), click(), clickByText(), evaluate(), pending, screenshot(), sheetState(), sleep() (+5 more)

### Community 51 - "templates-browser.mjs"
Cohesion: 0.20
Nodes (11): checks, evaluate(), fallos, goto(), pending, send(), setViewport(), shot() (+3 more)

### Community 52 - "experience-browser.mjs"
Cohesion: 0.28
Nodes (12): call(), click(), clickByText(), evaluate(), fillName(), pending, screenshot(), sleep() (+4 more)

### Community 53 - "visual-baseline-browser.mjs"
Cohesion: 0.31
Nodes (12): call(), click(), evaluate(), minimizeSheet(), pending, screenshot(), setViewport(), sleep() (+4 more)

### Community 54 - "advanced-editor-browser.mjs"
Cohesion: 0.33
Nodes (11): call(), click(), clickByText(), evaluate(), pending, screenshot(), sleep(), socket (+3 more)

### Community 55 - "build-content-pack-media.mjs"
Cohesion: 0.18
Nodes (10): call(), evaluate(), here, manifest, mastersRoot, pending, publicRoot, socket (+2 more)

### Community 56 - "media-browser.mjs"
Cohesion: 0.29
Nodes (11): call(), click(), evaluate(), pending, screenshot(), sleep(), socket, target (+3 more)

### Community 57 - "media-store.service.ts"
Cohesion: 0.21
Nodes (8): CachedMedia, MEDIA_DATABASE, MEDIA_IMAGE_PROCESSOR, MediaErrorCode, MediaStoreError, ResolvedMediaAsset, StoredMediaVariant, MediaTab

### Community 58 - "Site"
Cohesion: 0.21
Nodes (3): createdSite, LegacyCanvasProjection, Site

### Community 59 - "TemplateManifest"
Cohesion: 0.18
Nodes (6): TemplateManifest, ferranArquitectura, martaIriondo, nubeIlustracion, PORTAFOLIO_TEMPLATES, saraBosch

### Community 60 - "NodeLink"
Cohesion: 0.27
Nodes (4): TemplateContext, ButtonNode, LinkNode, NodeLink

### Community 61 - "http"
Cohesion: 0.20
Nodes (9): ASPNETCORE_ENVIRONMENT, applicationUrl, commandName, dotnetRunMessages, environmentVariables, launchBrowser, profiles, http (+1 more)

### Community 63 - "svg-sanitizer.ts"
Cohesion: 0.36
Nodes (8): ALLOWED_ELEMENTS, FORBIDDEN_ATTRIBUTE_PREFIXES, FORBIDDEN_ATTRIBUTES, isDangerousValue(), keepsReference(), SanitizedSvg, sanitizeIfSvg(), sanitizeSvg()

### Community 64 - "site-document.ts"
Cohesion: 0.29
Nodes (8): NodeLocation, StructuralNode, PageDocument, PageNavigation, PageShellConfig, SiteSeo, SiteSettings, SiteShell

### Community 66 - "CollectionCategory"
Cohesion: 0.25
Nodes (5): CollectionOptions, CollectionFilters, Component, CollectionCategory, CollectionFilterMode

### Community 67 - "library.spec.ts"
Cohesion: 0.42
Nodes (8): defectsOf(), depthOf(), documentOf(), DOCUMENTS, everyNode(), UNRENDERABLE, siteNavigation(), validationErrors()

### Community 68 - "restaurante.ts"
Cohesion: 0.22
Nodes (8): BRASA_PHOTO, BRASA_PHOTO_ASSET, brasaYSal, hojaVerde, hornoAurora, nocturno, RESTAURANTE_TEMPLATES, SiteAsset

### Community 69 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 70 - "REDPOLL"
Cohesion: 0.22
Nodes (8): Compilar y probar, Ejecutar localmente, Estructura, Límites deliberados, Qué incluye la Etapa 3, REDPOLL, Requisitos e instalación, Smoke test de navegador

### Community 71 - "Redpoll.Api.Tests.csproj"
Cohesion: 0.29
Nodes (6): net10.0, Microsoft.NET.Test.Sdk (18.8.1), xunit.runner.visualstudio (3.1.5), xunit.v3 (3.2.2), Microsoft.NET.Sdk, Microsoft.NET.Sdk.Web

### Community 72 - "Studio"
Cohesion: 0.25
Nodes (7): Additional Resources, Building, Code scaffolding, Development server, Running end-to-end tests, Running unit tests, Studio

### Community 74 - "VERIFICACION-ESTADO-TECNICO.md"
Cohesion: 0.29
Nodes (6): EditorPage, Fuego y Sal (Template), SiteDocumentRenderer, Site Document V3 (Schema 7), SiteRenderer, SiteWorkspaceService

### Community 75 - "carousels.test.mjs"
Cohesion: 0.43
Nodes (7): conCarrusel(), conSlider(), documento(), ids(), imagen(), nodo(), slide()

### Community 77 - "ApiHealthService"
Cohesion: 0.33
Nodes (4): ApiHealthService, ApiStatus, HealthResponse, Injectable

### Community 78 - "node-ops.test.mjs"
Cohesion: 0.38
Nodes (4): doc(), heading(), paragraph(), THEME

### Community 79 - "panels.test.mjs"
Cohesion: 0.48
Nodes (5): conAcordeon(), conPestanas(), documento(), item(), tab()

### Community 80 - "App"
Cohesion: 0.47
Nodes (3): App, appConfig, Component

### Community 81 - "agencia.ts"
Cohesion: 0.33
Nodes (5): AGENCIA_TEMPLATES, enlace, norte, ruido, vertice

### Community 82 - "bienestar.ts"
Cohesion: 0.33
Nodes (5): BIENESTAR_TEMPLATES, consultaMeridiano, raizYoga, termasDeOrdal, vallFisioterapia

### Community 83 - "boutique.ts"
Cohesion: 0.33
Nodes (5): ambarPerfumes, atelierNueve, BOUTIQUE_TEMPLATES, opticaVidal, terronCeramica

### Community 84 - "estudio-creativo.ts"
Cohesion: 0.33
Nodes (5): cintaSonido, ESTUDIO_CREATIVO_TEMPLATES, formaEstudio, granoFotografia, pulsoMotion

### Community 85 - "evento.ts"
Cohesion: 0.33
Nodes (5): abierta, EVENTO_TEMPLATES, masiaOlivar, nodo, sonora

### Community 86 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 88 - "REDPOLL — Versiones verificadas"
Cohesion: 0.33
Nodes (5): Comandos de verificación, Compatibilidad verificada, No instalados por alcance, REDPOLL — Versiones verificadas, Versiones instaladas en Etapa 3

### Community 89 - "studio/package.json"
Cohesion: 0.40
Nodes (4): name, packageManager, private, version

### Community 93 - "Q: Localizar el flujo crear sitio, editor, añadir bloque y dependencias para la Etapa 3"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Localizar el flujo crear sitio, editor, añadir bloque y dependencias para la Etapa 3, Source Nodes

### Community 94 - "Q: Rediseño mobile-first completo del editor REDPOLL"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Rediseño mobile-first completo del editor REDPOLL, Source Nodes

### Community 95 - "Q: Implementar REDPOLL Tactile Editor Alpha con gestures touch, bottom sheet, cuatro plantillas, edición directa, DnD anidado y persistencia"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Implementar REDPOLL Tactile Editor Alpha con gestures touch, bottom sheet, cuatro plantillas, edición directa, DnD anidado y persistencia, Source Nodes

### Community 96 - "Q: Plan BLOQUE-00: fundaciones visuales, Theme Template ContentPack, tokens y schema 3"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Plan BLOQUE-00: fundaciones visuales, Theme Template ContentPack, tokens y schema 3, Source Nodes

### Community 97 - "Q: Que el usuario pueda poner imágenes reales en su sitio: MediaAsset en site-model; MediaStoreService con IndexedDB; modal Biblioteca de medios; render img real y responsive; propiedades completas; bloque galería; estado vacío; builds, tests, capturas y BLOQUE-01.md. PRIMER TURNO: solo el plan."
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Que el usuario pueda poner imágenes reales en su sitio: MediaAsset en site-model; MediaStoreService con IndexedDB; modal Biblioteca de medios; render img real y responsive; propiedades completas; bloque galería; estado vacío; builds, tests, capturas y BLOQUE-01.md. PRIMER TURNO: solo el plan., Source Nodes

### Community 98 - "Q: Implementar imágenes reales y galería persistente en REDPOLL usando las carpetas correctas"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Implementar imágenes reales y galería persistente en REDPOLL usando las carpetas correctas, Source Nodes

### Community 99 - "Q: REDPOLL — BLOQUE 1: experiencia inicial y sistema visual; construir Inicio, Plantillas, Preview, Crear sitio y validar sin rediseñar el editor"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: REDPOLL — BLOQUE 1: experiencia inicial y sistema visual; construir Inicio, Plantillas, Preview, Crear sitio y validar sin rediseñar el editor, Source Nodes

### Community 100 - "Q: Rediseñar la estructura mobile-first del editor conservando selección, catálogo, preview, persistencia y DnD actual"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Rediseñar la estructura mobile-first del editor conservando selección, catálogo, preview, persistencia y DnD actual, Source Nodes

### Community 101 - "Q: ¿Dónde quedaron el núcleo táctil avanzado y el CRUD de sitios?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ¿Dónde quedaron el núcleo táctil avanzado y el CRUD de sitios?, Source Nodes

### Community 102 - "Q: Crear una ruta paso a paso para implementar la calidad visual de REDPOLL"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Crear una ruta paso a paso para implementar la calidad visual de REDPOLL, Source Nodes

### Community 104 - "site-document.test.mjs"
Cohesion: 0.60
Nodes (4): blockStyle(), legacySite(), THEME, validDocument()

### Community 105 - "typescript"
Cohesion: 0.50
Nodes (4): typescript, typescript, devDependencies, typescript

### Community 106 - "serve-dist.mjs"
Cohesion: 0.50
Nodes (3): contentTypes, port, root

### Community 107 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 108 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 109 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 110 - "MVP Scope"
Cohesion: 0.50
Nodes (4): MVP Scope, Product Brief, REDPOLL Product, User Flows

### Community 112 - "D-019 — Clave nueva para schema 7"
Cohesion: 0.67
Nodes (3): AC-14 — Persistencia local completa, AC-16 — Migración de Etapa 2, D-019 — Clave nueva para schema 7

### Community 113 - "Editor Page Template"
Cohesion: 0.67
Nodes (3): Editor Page Template, SiteTheme, Deuda del renderer semántico

## Knowledge Gaps
- **446 isolated node(s):** `$schema`, `commandName`, `dotnetRunMessages`, `launchBrowser`, `applicationUrl` (+441 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Work-memory lessons

**Preferred sources** — corroborated by past sessions; start here.
- `SiteWorkspaceService` (10× useful, score=9.934660094) _(code changed — re-verify)_
- `EditorPage` (10× useful, score=9.934660094) _(code changed — re-verify)_
- `TEMPLATES` (4× useful, score=3.971963289) _(code changed — re-verify)_
- `TemplatePreview` (3× useful, score=2.989655602) _(code changed — re-verify)_
- `BlockStyle` (3× useful, score=2.973371732) _(code changed — re-verify)_
- `BlockDropTarget` (2× useful, score=1.980870315) _(code changed — re-verify)_
- `ProjectList` (2× useful, score=1.97486029) _(code changed — re-verify)_
- `SiteTheme` (2× useful, score=1.973333265) _(code changed — re-verify)_

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EditorPage` connect `EditorPage` to `legacy-projection.ts`, `BlockType`, `theme-presets.ts`, `PreviewDevice`, `NodeImageCarousel`, `card-presets.ts`, `.handleHistoryShortcut`, `SiteNode`, `variant-contract.ts`, `editor-page.ts`, `editor-page.spec.ts`, `ProjectList`, `EditorBottomSheet`, `.notifyUndo`, `editor-catalog.ts`, `ContentBlock`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `SiteWorkspaceService` connect `SiteWorkspaceService` to `site-workspace.service.ts`, `newId`, `NodeImageCarousel`, `card-presets.ts`, `site-document-store.ts`, `variant-contract.ts`, `template-manifest.ts`, `editor-page.ts`, `SiteDocumentV3`, `editor-page.spec.ts`, `MediaStoreService`, `media-store.service.ts`, `Site`, `.insertInto`, `.commit`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `SiteNode` connect `SiteNode` to `site-workspace.service.ts`, `site-document.ts`, `legacy-projection.ts`, `library.spec.ts`, `node-renderer.ts`, `nodes.ts`, `interactive-demo-document.ts`, `card-presets.ts`, `src/index.ts`, `SiteWorkspaceService`, `page-routing.ts`, `template-manifest.ts`, `editor-page.ts`, `document-factory.ts`, `builders.ts`, `.insertInto`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **What connects `$schema`, `commandName`, `dotnetRunMessages` to the rest of the system?**
  _446 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `site-workspace.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06542882404951371 - nodes in this community are weakly interconnected._
- **Should `legacy-projection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053703703703703705 - nodes in this community are weakly interconnected._
- **Should `SiteDocument` be split into smaller, more focused modules?**
  _Cohesion score 0.05473684210526316 - nodes in this community are weakly interconnected._