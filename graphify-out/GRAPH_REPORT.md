# Graph Report - .  (2026-08-06)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2114 nodes · 4913 edges · 172 communities (115 shown, 57 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ab28f52b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- site-workspace.service.ts
- SiteDocument
- EditorPage
- legacy-projection.ts
- nodes.ts
- Kit
- SiteWorkspaceService
- card-presets.ts
- src/index.ts
- studio
- site-document-store.ts
- template-manifest.ts
- editor-page.ts
- variant-contract.ts
- builders.ts
- EditorDragEngineService
- document-factory.ts
- editor-catalog.ts
- templates/index.ts
- .notifyUndo
- browser-smoke.mjs
- ProjectList
- What You Must Do When Invoked
- SiteDocumentV3
- ContentBlock
- site-document-renderer.ts
- NodeRenderer
- media-image.ts
- v3-bridge-browser.mjs
- BlockType
- dependencies
- content-pack-assets.ts
- MediaStoreService
- PreviewDevice
- visual.ts
- scripts
- media-store.service.ts
- media-store.service.spec.ts
- validate.ts
- theme-presets.ts
- document-renderer.spec.ts
- MediaLibrary
- compilerOptions
- NodeImageCarousel
- multipage-browser.mjs
- interactive-demo-document.ts
- site-model/package.json
- page-routing.ts
- devDependencies
- collections-browser.mjs
- theme-browser.mjs
- newId
- editor-surface-browser.mjs
- templates-browser.mjs
- NodeCarousel
- experience-browser.mjs
- visual-baseline-browser.mjs
- .commit
- EditorBottomSheet
- node-renderer.ts
- SlideBehaviourDirective
- contrast.ts
- advanced-editor-browser.mjs
- build-content-pack-media.mjs
- media-browser.mjs
- Site
- collection-filtering.ts
- producto-digital.ts
- .handleHistoryShortcut
- http
- svg-sanitizer.ts
- IndexedDbMediaDatabase
- library.spec.ts
- restaurante.ts
- node-image-carousel.ts
- slide-behaviour.spec.ts
- graphify reference: extra exports and benchmark
- site-document.ts
- Redpoll.Api.Tests.csproj
- VERIFICACION-ESTADO-TECNICO.md
- carousels.test.mjs
- legacy-projection.test.mjs
- ApiHealthService
- BlockStyle
- .insertInto
- node-ops.test.mjs
- panels.test.mjs
- App
- TemplateManifest
- editorial.ts
- estudio-creativo.ts
- evento.ts
- portafolio.ts
- graphify reference: query, path, explain
- collection-filters.test.mjs
- REDPOLL Studio
- studio/package.json
- BrowserMediaImageProcessor
- CollectionFilters
- collection-filters.spec.ts
- MediaVideo
- MediaImage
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
- TemplatePreview
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- MVP Scope
- D-019 — Clave nueva para schema 7
- Editor Page Template
- 04-CARDS-COLECCIONES.md
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- Hero Food Image (Master)
- Hero Food (1536px)
- SiteDocumentV3
- extraction-spec.md
- Motor de Contraste WCAG
- Gallery Desktop Screenshot
- contrast.test.mjs
- AC-01 — Inicio reconocible
- ActionResult
- HttpGet
- Fact
- Studio README
- App Shell Template
- Studio Index HTML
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
- NodeLink

## God Nodes (most connected - your core abstractions)
1. `EditorPage` - 163 edges
2. `SiteWorkspaceService` - 97 edges
3. `findNodeById()` - 58 edges
4. `SiteNode` - 49 edges
5. `fail()` - 48 edges
6. `SiteDocumentV3` - 45 edges
7. `ok()` - 42 edges
8. `draft()` - 39 edges
9. `stamped()` - 39 edges
10. `nodeChildren()` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Editor Page Template` --semantically_similar_to--> `Deuda del renderer semántico`  [INFERRED] [semantically similar]
  apps/studio/src/app/features/editor/editor-page/editor-page.html → KNOWN-ISSUES.md
- `Brasa y Sal Desktop Screenshot` --semantically_similar_to--> `Hero Food (1536px)`  [INFERRED] [semantically similar]
  docs/progress/evidence/block-11-templates/02-restaurante-brasa-y-sal-desktop.webp → apps/studio/public/assets/content-packs/fuego-y-sal/hero-food-1536.webp
- `Editor Desktop Screenshot` --references--> `REDPOLL Studio`  [INFERRED]
  docs/progress/evidence/block-11-templates/13-editor-desktop.webp → README.md
- `Editor Mobile Screenshot` --references--> `REDPOLL Studio`  [INFERRED]
  docs/progress/evidence/block-11-templates/14-editor-mobile.webp → README.md
- `StoreLoadResult` --references--> `SiteDocumentV3`  [EXTRACTED]
  apps/studio/src/app/core/site-document-store.ts → packages/site-model/src/document/site-document.ts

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

## Communities (172 total, 57 thin omitted)

### Community 0 - "site-workspace.service.ts"
Cohesion: 0.07
Nodes (106): AssetUsage, BlockPatch, SaveState, SyncState, applyLegacyBlockPatch(), createTextNode(), nodeById(), ok() (+98 more)

### Community 1 - "SiteDocument"
Cohesion: 0.05
Nodes (45): ActionResult, ActionResult, HttpGet, HealthController, HealthResponse, CancellationToken, IReadOnlyList, JsonElement (+37 more)

### Community 3 - "legacy-projection.ts"
Cohesion: 0.06
Nodes (59): writeImageFields(), assetSizeOf(), baseBlock(), childByRole(), childrenOf(), LEGACY_EDITABLE_FIELDS, LegacyEditableField, LegacyNodeTarget (+51 more)

### Community 4 - "nodes.ts"
Cohesion: 0.05
Nodes (45): BadgeNode, BeforeAfterNode, COLLECTION_FILTER_MODES, COLLECTION_LAYOUTS, CollectionFilters, COLUMN_RATIOS, columnCountOf(), ColumnRatio (+37 more)

### Community 5 - "Kit"
Cohesion: 0.09
Nodes (20): Kit, StackOptions, TemplatePageSpec, AccordionItemNode, AccordionNode, ColumnNode, ColumnsNode, GridColumnCounts (+12 more)

### Community 6 - "SiteWorkspaceService"
Cohesion: 0.10
Nodes (3): SiteWorkspaceService, Injectable, SiteNode

### Community 7 - "card-presets.ts"
Cohesion: 0.09
Nodes (32): action(), badge(), BY_ID, CARD_PRESET_IDS, CARD_PRESETS, CardPresetId, createAccordionNode(), createCardNode() (+24 more)

### Community 8 - "src/index.ts"
Cohesion: 0.08
Nodes (42): CarouselImagePatch, NODE_OP_ERROR_CODES, NodeOpErrorCode, SlideBehaviourPatch, BACKGROUND_KINDS, BackgroundKind, BORDER_STEPS, Breakpoint (+34 more)

### Community 9 - "studio"
Cohesion: 0.05
Nodes (42): build, serve, test, builder, configurations, defaultConfiguration, options, cli (+34 more)

### Community 10 - "site-document-store.ts"
Cohesion: 0.10
Nodes (31): EMPTY_REPORT, isBlockRole, isBlockType, isLegacyPlaceholder(), isRecord(), isSectionType, isSectionVariant, isTemplateId (+23 more)

### Community 11 - "template-manifest.ts"
Cohesion: 0.11
Nodes (28): TemplateCategoryId, anatomy(), findClashes(), fingerprint(), heroReuse(), identityOf(), INTERACTION_ORDER, matchesQuery() (+20 more)

### Community 12 - "editor-page.ts"
Cohesion: 0.09
Nodes (23): blockByType(), BLOCKS, EditorTopBar, Component, DragData, PropertiesMode, PropertiesTab, DECOR_INTENSITIES (+15 more)

### Community 13 - "variant-contract.ts"
Cohesion: 0.11
Nodes (18): SiteBlock, Component, SiteRenderer, Component, SectionDecor, LegacyShellProjection, BlockCard, SiteSection (+10 more)

### Community 14 - "builders.ts"
Cohesion: 0.12
Nodes (27): backgroundOf(), base(), borderOf(), CollectionOptions, color(), Colorish, Common, CommonWithoutVariant (+19 more)

### Community 15 - "EditorDragEngineService"
Cohesion: 0.10
Nodes (12): clippingCeiling(), EditorContextToolbar, Host, Component, ToolbarPlacement, Component, EditorSelectionKind, DragSession (+4 more)

### Community 16 - "document-factory.ts"
Cohesion: 0.15
Nodes (21): assetsFromTemplate(), createPageDocument(), createSection(), createSiteDocument(), sectionSeedFrom(), seedFromTemplateBlock(), splitShell(), styleOf() (+13 more)

### Community 17 - "editor-catalog.ts"
Cohesion: 0.13
Nodes (21): card(), CardSeed, composedSeed(), contactSeed(), ctaSeed(), flat, footerSeed(), heroSeed() (+13 more)

### Community 18 - "templates/index.ts"
Cohesion: 0.13
Nodes (21): TemplateCategory, TemplateInteractionTag, TemplateStyleTag, AGENCIA_TEMPLATES, enlace, norte, ruido, vertice (+13 more)

### Community 20 - "browser-smoke.mjs"
Cohesion: 0.21
Nodes (22): boxes(), call(), currentTargetPoint(), elementPoint(), evaluate(), gripHit(), mouseDrag(), pending (+14 more)

### Community 21 - "ProjectList"
Cohesion: 0.11
Nodes (5): TemplateSort, ProjectList, Component, HostListener, TemplateId

### Community 22 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 23 - "SiteDocumentV3"
Cohesion: 0.15
Nodes (9): routes, SiteApiService, SiteRemoteConflictError, Injectable, RemoteSiteRecord, SITE_REMOTE_STORE, SiteRemoteStore, Collector (+1 more)

### Community 24 - "ContentBlock"
Cohesion: 0.13
Nodes (3): BlockDropTarget, SelectedEntry, ContentBlock

### Community 25 - "site-document-renderer.ts"
Cohesion: 0.15
Nodes (18): RendererDemo, Component, hasNavigationLinks(), PageRenderer, Component, RenderMode, borderValue(), recipeToCss() (+10 more)

### Community 26 - "NodeRenderer"
Cohesion: 0.11
Nodes (5): escapeForSelector(), formatCounterValue(), NodeRenderer, parseCounterValue(), Component

### Community 27 - "media-image.ts"
Cohesion: 0.21
Nodes (16): ImageOptions, POSITIONS, clamp(), IMAGE_RATIO_VALUES, imageAltAttribute(), imageAspectRatio(), imageDistorts(), imageNeedsAlt() (+8 more)

### Community 28 - "v3-bridge-browser.mjs"
Cohesion: 0.15
Nodes (18): BLOCK_STYLE, call(), click(), clickByText(), consoleErrors, evaluate(), evidence, fill() (+10 more)

### Community 29 - "BlockType"
Cohesion: 0.11
Nodes (4): BlockDefinition, SectionDefinition, LegacyBlockBinding, BlockType

### Community 30 - "dependencies"
Cohesion: 0.11
Nodes (19): @angular/cdk, @angular/common, @angular/compiler, @angular/core, @angular/forms, @angular/platform-browser, @angular/router, dependencies (+11 more)

### Community 31 - "content-pack-assets.ts"
Cohesion: 0.16
Nodes (17): ASSETS_BY_ID, buildAsset(), BuiltinMediaAsset, CONTENT_PACKS, contentPackByTemplate(), definePack(), FUEGO_Y_SAL, LEGACY_ASSET_IDS (+9 more)

### Community 32 - "MediaStoreService"
Cohesion: 0.22
Nodes (5): builtinMediaAssetById(), ALLOWED_TYPES, MediaStoreService, Inject, Injectable

### Community 33 - "PreviewDevice"
Cohesion: 0.14
Nodes (8): EditorCanvas, Component, EditorDeviceSwitcher, Component, TemplateLibraryPreview, Component, HostListener, PreviewDevice

### Community 34 - "visual.ts"
Cohesion: 0.11
Nodes (18): ABOUT_VARIANTS, AboutVariant, BENEFITS_VARIANTS, BenefitsVariant, BLOCK_ROLES, CONTACT_VARIANTS, ContactVariant, CTA_VARIANTS (+10 more)

### Community 35 - "scripts"
Cohesion: 0.11
Nodes (18): scripts, build, build:content-packs, ng, serve:dist, start, test, test:advanced-editor (+10 more)

### Community 36 - "media-store.service.ts"
Cohesion: 0.15
Nodes (12): CachedMedia, MEDIA_DATABASE, MEDIA_IMAGE_PROCESSOR, MediaErrorCode, MediaStoreError, ResolvedMediaAsset, StoredMediaVariant, MediaTab (+4 more)

### Community 37 - "media-store.service.spec.ts"
Cohesion: 0.16
Nodes (7): MediaDatabase, MediaImageProcessor, ProcessedMedia, FixedImageProcessor, HERO_FOOD, MemoryMediaDatabase, StoredMediaRecord

### Community 38 - "validate.ts"
Cohesion: 0.19
Nodes (14): SiteDocumentProjection, SiteDocumentService, Injectable, MigrationReport, MigrationWarning, isNodeType(), issue(), validateNode() (+6 more)

### Community 39 - "theme-presets.ts"
Cohesion: 0.18
Nodes (13): DEFAULT_THEME, NormalizedTheme, normalizeTheme(), PEDIDOS, theme(), THEME_PRESETS, ThemePreset, themePresetById() (+5 more)

### Community 40 - "document-renderer.spec.ts"
Cohesion: 0.14
Nodes (4): demoDocument(), withNode(), documentWithVideo(), FakeMediaStore

### Community 41 - "MediaLibrary"
Cohesion: 0.16
Nodes (3): MediaLibrary, Component, HostListener

### Community 42 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, declaration, declarationMap, exactOptionalPropertyTypes, isolatedModules, module, moduleResolution, noImplicitReturns (+9 more)

### Community 43 - "NodeImageCarousel"
Cohesion: 0.20
Nodes (3): NodeImageCarousel, Component, HostListener

### Community 44 - "multipage-browser.mjs"
Cohesion: 0.17
Nodes (12): call(), check(), checks, clickText(), evaluate(), frames, pending, screenshot() (+4 more)

### Community 45 - "interactive-demo-document.ts"
Cohesion: 0.24
Nodes (15): accordionItem(), beforeAfter(), button(), card(), heading(), image(), interactiveDemoDocument(), interactiveSections() (+7 more)

### Community 46 - "site-model/package.json"
Cohesion: 0.12
Nodes (15): author, description, exports, files, keywords, license, main, name (+7 more)

### Community 47 - "page-routing.ts"
Cohesion: 0.23
Nodes (15): anchorsOf(), BrokenLink, brokenLinks(), hrefKind(), isValidSlug(), linksOf(), NavigationEntry, normalizeSlug() (+7 more)

### Community 48 - "devDependencies"
Cohesion: 0.13
Nodes (15): @angular/build, @angular/cli, @angular/compiler-cli, devDependencies, @angular/build, @angular/cli, @angular/compiler-cli, jsdom (+7 more)

### Community 49 - "collections-browser.mjs"
Cohesion: 0.21
Nodes (12): call(), check(), checks, clickText(), evaluate(), pending, screenshot(), sleep() (+4 more)

### Community 50 - "theme-browser.mjs"
Cohesion: 0.21
Nodes (12): call(), check(), checks, clickText(), evaluate(), pending, screenshot(), sleep() (+4 more)

### Community 51 - "newId"
Cohesion: 0.18
Nodes (3): createBlockNode(), newId(), cloneWithNewIds()

### Community 52 - "editor-surface-browser.mjs"
Cohesion: 0.29
Nodes (13): call(), click(), clickByText(), evaluate(), pending, screenshot(), sheetState(), sleep() (+5 more)

### Community 53 - "templates-browser.mjs"
Cohesion: 0.20
Nodes (11): checks, evaluate(), fallos, goto(), pending, send(), setViewport(), shot() (+3 more)

### Community 54 - "NodeCarousel"
Cohesion: 0.22
Nodes (4): NodeCarousel, Host, Component, Component

### Community 55 - "experience-browser.mjs"
Cohesion: 0.28
Nodes (12): call(), click(), clickByText(), evaluate(), fillName(), pending, screenshot(), sleep() (+4 more)

### Community 56 - "visual-baseline-browser.mjs"
Cohesion: 0.31
Nodes (12): call(), click(), evaluate(), minimizeSheet(), pending, screenshot(), setViewport(), sleep() (+4 more)

### Community 58 - "EditorBottomSheet"
Cohesion: 0.21
Nodes (4): EditorBottomSheet, Component, EditorPanelTab, EditorSheetState

### Community 59 - "node-renderer.ts"
Cohesion: 0.24
Nodes (9): backgroundValue(), colorValue(), cssColor(), onBackground(), ParsedCounterValue, styleToVars(), linkRel(), linkTarget() (+1 more)

### Community 61 - "contrast.ts"
Cohesion: 0.37
Nodes (12): contrastRatio(), ensureContrast(), ensureContrastAgainst(), linearize(), meetsContrast(), mixColors(), mixWeighted(), parseColor() (+4 more)

### Community 62 - "advanced-editor-browser.mjs"
Cohesion: 0.33
Nodes (11): call(), click(), clickByText(), evaluate(), pending, screenshot(), sleep(), socket (+3 more)

### Community 63 - "build-content-pack-media.mjs"
Cohesion: 0.18
Nodes (10): call(), evaluate(), here, manifest, mastersRoot, pending, publicRoot, socket (+2 more)

### Community 64 - "media-browser.mjs"
Cohesion: 0.29
Nodes (11): call(), click(), evaluate(), pending, screenshot(), sleep(), socket, target (+3 more)

### Community 65 - "Site"
Cohesion: 0.21
Nodes (3): createdSite, LegacyCanvasProjection, Site

### Community 66 - "collection-filtering.ts"
Cohesion: 0.26
Nodes (10): CardOptions, cardMatchesCategory(), cardMatchesQuery(), cardSearchText(), categoryCounts(), CollectionFilterState, hasVisibleFilters(), normalizeText() (+2 more)

### Community 67 - "producto-digital.ts"
Cohesion: 0.33
Nodes (5): cauce, muelle, PRODUCTO_DIGITAL_TEMPLATES, reja, tablon

### Community 69 - "http"
Cohesion: 0.20
Nodes (9): ASPNETCORE_ENVIRONMENT, applicationUrl, commandName, dotnetRunMessages, environmentVariables, launchBrowser, profiles, http (+1 more)

### Community 70 - "svg-sanitizer.ts"
Cohesion: 0.36
Nodes (8): ALLOWED_ELEMENTS, FORBIDDEN_ATTRIBUTE_PREFIXES, FORBIDDEN_ATTRIBUTES, isDangerousValue(), keepsReference(), SanitizedSvg, sanitizeIfSvg(), sanitizeSvg()

### Community 72 - "library.spec.ts"
Cohesion: 0.42
Nodes (8): defectsOf(), depthOf(), documentOf(), DOCUMENTS, everyNode(), UNRENDERABLE, siteNavigation(), validationErrors()

### Community 73 - "restaurante.ts"
Cohesion: 0.22
Nodes (8): BRASA_PHOTO, BRASA_PHOTO_ASSET, brasaYSal, hojaVerde, hornoAurora, nocturno, RESTAURANTE_TEMPLATES, SiteAsset

### Community 74 - "node-image-carousel.ts"
Cohesion: 0.28
Nodes (4): carousel(), image(), CarouselImage, ImageCarouselNode

### Community 76 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 77 - "site-document.ts"
Cohesion: 0.33
Nodes (8): NodeLocation, StructuralNode, PageDocument, PageNavigation, PageShellConfig, SiteSeo, SiteSettings, SiteShell

### Community 78 - "Redpoll.Api.Tests.csproj"
Cohesion: 0.29
Nodes (6): net10.0, Microsoft.NET.Test.Sdk (18.8.1), xunit.runner.visualstudio (3.1.5), xunit.v3 (3.2.2), Microsoft.NET.Sdk, Microsoft.NET.Sdk.Web

### Community 79 - "VERIFICACION-ESTADO-TECNICO.md"
Cohesion: 0.29
Nodes (6): EditorPage, Fuego y Sal (Template), SiteDocumentRenderer, Site Document V3 (Schema 7), SiteRenderer, SiteWorkspaceService

### Community 80 - "carousels.test.mjs"
Cohesion: 0.43
Nodes (7): conCarrusel(), conSlider(), documento(), ids(), imagen(), nodo(), slide()

### Community 82 - "ApiHealthService"
Cohesion: 0.33
Nodes (4): ApiHealthService, ApiStatus, HealthResponse, Injectable

### Community 83 - "BlockStyle"
Cohesion: 0.38
Nodes (7): CardPreset, TemplateBlockSeed, LegacyBlockPatch, NodeSeed, BlockStyle, GalleryColumns, BlockRole

### Community 85 - "node-ops.test.mjs"
Cohesion: 0.38
Nodes (4): doc(), heading(), paragraph(), THEME

### Community 86 - "panels.test.mjs"
Cohesion: 0.48
Nodes (5): conAcordeon(), conPestanas(), documento(), item(), tab()

### Community 87 - "App"
Cohesion: 0.47
Nodes (3): App, appConfig, Component

### Community 88 - "TemplateManifest"
Cohesion: 0.18
Nodes (6): TemplateManifest, BIENESTAR_TEMPLATES, consultaMeridiano, raizYoga, termasDeOrdal, vallFisioterapia

### Community 89 - "editorial.ts"
Cohesion: 0.33
Nodes (5): cuadernosDelSur, EDITORIAL_TEMPLATES, fondo, lunes, marea

### Community 90 - "estudio-creativo.ts"
Cohesion: 0.33
Nodes (5): cintaSonido, ESTUDIO_CREATIVO_TEMPLATES, formaEstudio, granoFotografia, pulsoMotion

### Community 91 - "evento.ts"
Cohesion: 0.33
Nodes (5): abierta, EVENTO_TEMPLATES, masiaOlivar, nodo, sonora

### Community 92 - "portafolio.ts"
Cohesion: 0.33
Nodes (5): ferranArquitectura, martaIriondo, nubeIlustracion, PORTAFOLIO_TEMPLATES, saraBosch

### Community 94 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 96 - "REDPOLL Studio"
Cohesion: 0.40
Nodes (3): REDPOLL Studio, Editor Desktop Screenshot, Editor Mobile Screenshot

### Community 97 - "studio/package.json"
Cohesion: 0.40
Nodes (4): name, packageManager, private, version

### Community 103 - "Q: Localizar el flujo crear sitio, editor, añadir bloque y dependencias para la Etapa 3"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Localizar el flujo crear sitio, editor, añadir bloque y dependencias para la Etapa 3, Source Nodes

### Community 104 - "Q: Rediseño mobile-first completo del editor REDPOLL"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Rediseño mobile-first completo del editor REDPOLL, Source Nodes

### Community 105 - "Q: Implementar REDPOLL Tactile Editor Alpha con gestures touch, bottom sheet, cuatro plantillas, edición directa, DnD anidado y persistencia"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Implementar REDPOLL Tactile Editor Alpha con gestures touch, bottom sheet, cuatro plantillas, edición directa, DnD anidado y persistencia, Source Nodes

### Community 106 - "Q: Plan BLOQUE-00: fundaciones visuales, Theme Template ContentPack, tokens y schema 3"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Plan BLOQUE-00: fundaciones visuales, Theme Template ContentPack, tokens y schema 3, Source Nodes

### Community 107 - "Q: Que el usuario pueda poner imágenes reales en su sitio: MediaAsset en site-model; MediaStoreService con IndexedDB; modal Biblioteca de medios; render img real y responsive; propiedades completas; bloque galería; estado vacío; builds, tests, capturas y BLOQUE-01.md. PRIMER TURNO: solo el plan."
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Que el usuario pueda poner imágenes reales en su sitio: MediaAsset en site-model; MediaStoreService con IndexedDB; modal Biblioteca de medios; render img real y responsive; propiedades completas; bloque galería; estado vacío; builds, tests, capturas y BLOQUE-01.md. PRIMER TURNO: solo el plan., Source Nodes

### Community 108 - "Q: Implementar imágenes reales y galería persistente en REDPOLL usando las carpetas correctas"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Implementar imágenes reales y galería persistente en REDPOLL usando las carpetas correctas, Source Nodes

### Community 109 - "Q: REDPOLL — BLOQUE 1: experiencia inicial y sistema visual; construir Inicio, Plantillas, Preview, Crear sitio y validar sin rediseñar el editor"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: REDPOLL — BLOQUE 1: experiencia inicial y sistema visual; construir Inicio, Plantillas, Preview, Crear sitio y validar sin rediseñar el editor, Source Nodes

### Community 110 - "Q: Rediseñar la estructura mobile-first del editor conservando selección, catálogo, preview, persistencia y DnD actual"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Rediseñar la estructura mobile-first del editor conservando selección, catálogo, preview, persistencia y DnD actual, Source Nodes

### Community 111 - "Q: ¿Dónde quedaron el núcleo táctil avanzado y el CRUD de sitios?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ¿Dónde quedaron el núcleo táctil avanzado y el CRUD de sitios?, Source Nodes

### Community 112 - "Q: Crear una ruta paso a paso para implementar la calidad visual de REDPOLL"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Crear una ruta paso a paso para implementar la calidad visual de REDPOLL, Source Nodes

### Community 114 - "site-document.test.mjs"
Cohesion: 0.60
Nodes (4): blockStyle(), legacySite(), THEME, validDocument()

### Community 115 - "typescript"
Cohesion: 0.50
Nodes (4): typescript, devDependencies, typescript, typescript

### Community 116 - "serve-dist.mjs"
Cohesion: 0.50
Nodes (3): contentTypes, port, root

### Community 118 - "TemplatePreview"
Cohesion: 0.50
Nodes (3): TemplatePreview, Component, HostListener

### Community 119 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 120 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 121 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 122 - "MVP Scope"
Cohesion: 0.50
Nodes (4): MVP Scope, Product Brief, REDPOLL Product, User Flows

### Community 124 - "D-019 — Clave nueva para schema 7"
Cohesion: 0.67
Nodes (3): AC-14 — Persistencia local completa, AC-16 — Migración de Etapa 2, D-019 — Clave nueva para schema 7

### Community 125 - "Editor Page Template"
Cohesion: 0.67
Nodes (3): Editor Page Template, SiteTheme, Deuda del renderer semántico

### Community 171 - "NodeLink"
Cohesion: 0.27
Nodes (4): TemplateContext, ButtonNode, LinkNode, NodeLink

## Knowledge Gaps
- **401 isolated node(s):** `$schema`, `commandName`, `dotnetRunMessages`, `launchBrowser`, `applicationUrl` (+396 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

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

- **Why does `EditorPage` connect `EditorPage` to `PreviewDevice`, `legacy-projection.ts`, `.handleHistoryShortcut`, `card-presets.ts`, `theme-presets.ts`, `editor-page.ts`, `variant-contract.ts`, `editor-catalog.ts`, `.notifyUndo`, `.panelsOf`, `ProjectList`, `ContentBlock`, `EditorBottomSheet`, `media-image.ts`, `BlockType`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `SiteWorkspaceService` connect `SiteWorkspaceService` to `site-workspace.service.ts`, `Site`, `media-store.service.ts`, `validate.ts`, `card-presets.ts`, `site-document-store.ts`, `template-manifest.ts`, `editor-page.ts`, `variant-contract.ts`, `editor-catalog.ts`, `newId`, `.insertInto`, `SiteDocumentV3`, `.commit`, `media-image.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `SiteNode` connect `SiteWorkspaceService` to `site-workspace.service.ts`, `EditorPage`, `legacy-projection.ts`, `nodes.ts`, `Kit`, `card-presets.ts`, `src/index.ts`, `template-manifest.ts`, `editor-page.ts`, `builders.ts`, `document-factory.ts`, `site-document-renderer.ts`, `validate.ts`, `document-renderer.spec.ts`, `interactive-demo-document.ts`, `page-routing.ts`, `collection-filtering.ts`, `library.spec.ts`, `site-document.ts`, `.insertInto`, `panels.spec.ts`, `collection-filters.spec.ts`, `.panelsOf`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `$schema`, `commandName`, `dotnetRunMessages` to the rest of the system?**
  _401 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `site-workspace.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07064120478186617 - nodes in this community are weakly interconnected._
- **Should `SiteDocument` be split into smaller, more focused modules?**
  _Cohesion score 0.05473684210526316 - nodes in this community are weakly interconnected._
- **Should `EditorPage` be split into smaller, more focused modules?**
  _Cohesion score 0.034032634032634033 - nodes in this community are weakly interconnected._