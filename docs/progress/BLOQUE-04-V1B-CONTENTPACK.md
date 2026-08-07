# REDPOLL — BLOQUE 04 / V1B: ContentPack tipado y derivadas reales

Estado: implementado y verificado
Fecha: 2026-08-02
Plantilla: Fuego y Sal (`maximal`)

## Por qué

La ruta de calidad visual pide plantillas *image-led*. Dos obstáculos lo impedían y ninguno era de composición:

1. El `ContentPack` no existía como concepto. `content-pack-assets.ts` era un `Record` plano con un único asset y las plantillas importaban su id como constante suelta, así que no había forma de que una plantilla declarara su dirección de arte.
2. El `srcSet` publicado era ficticio: los tres anchos apuntaban al mismo archivo. El primer viewport móvil de la plantilla insignia descargaba un PNG de 2.5 MB.

## A — Contrato ContentPack

Nuevo `packages/site-model/src/content-pack.ts`:

- `ContentPack` — pack por plantilla, con `id`, `templateId`, `name` y sus assets.
- `ContentPackAsset` — extiende `MediaAsset` con `slot` y `kind`.
- `ContentPackSlot` — el papel del medio dentro de la dirección de arte (`hero-food`, `menu-product-1`, `avatar-1`). No es unión cerrada: cada plantilla declara los suyos.
- `contentPackAssetId(packId, slot)` — identidad estable `builtin:<pack>:<slot>`, que es lo que se persiste en `BlockImage.assetId`.

`content-pack-assets.ts` pasa a ser un registro de packs: `CONTENT_PACKS`, `contentPackByTemplate()`, `packAsset()`. Las URL de cada derivada se derivan del slot y del ancho, en un solo lugar.

`editor-catalog.ts` ya no importa ids sueltos. El nuevo helper `packImage(pack, slot, role, style)` toma el medio del pack y arrastra consigo el texto alternativo y las dimensiones, que antes se repetían tres veces por bloque y podían desincronizarse.

### Compatibilidad

El slot renombró el asset de `hero-fire-grilled-steak` a `hero-food`. Los sitios ya guardados en `localStorage` conservan el id anterior, así que `LEGACY_ASSET_IDS` lo resuelve al slot equivalente. No hubo cambio de `schemaVersion`.

## B — Derivadas reales

`apps/studio/scripts/build-content-pack-media.mjs` genera las derivadas WebP en 320, 640, 1024 y 1536 px. Usa el mismo encoder del navegador que `BrowserMediaImageProcessor` emplea en producción, de modo que un medio integrado y uno subido por el usuario tengan idéntica calidad, y no añade dependencia nativa en Windows.

Los masters se movieron a `apps/studio/content-packs/`, fuera de `public/`, para que no se sirvan ni entren al bundle. Sólo se publican las derivadas. `content-packs/manifest.json` deja constancia de lo generado.

| Archivo publicado | Peso |
|---|---:|
| `hero-food-320.webp` | 19.7 kB |
| `hero-food-640.webp` | 64.1 kB |
| `hero-food-1024.webp` | 136.5 kB |
| `hero-food-1536.webp` | 263.7 kB |
| master `hero-food.png` (ya no se publica) | 2 508 kB |

## Evidencia de navegador

Sitio Fuego y Sal recién creado sobre la build de producción, caché desactivada, midiendo qué candidato elige el navegador y cuántos bytes transfiere:

| Vista | Viewport | Archivo elegido | Descargado | Antes |
|---|---|---|---:|---:|
| Móvil | 390 × 844 @2x | `hero-food-1024.webp` | 136.7 kB | 2 508 kB |
| Tablet | 768 × 1024 @2x | `hero-food-1536.webp` | 263.9 kB | 2 508 kB |
| Escritorio | 1440 × 1000 @1x | `hero-food-1024.webp` | 136.7 kB | 2 508 kB |

En los tres anchos se descarga exactamente un archivo. El master PNG responde 404: ya no forma parte de la salida.

## Verificación

- Build y tests `packages/site-model`: correctos, 2/2.
- Tests `apps/studio`: 33/33 en 8 archivos (antes 30; se añadieron 3).
- Build de producción `apps/studio`: correcto.
- `dist/` no contiene ningún PNG.

Tests nuevos: el `srcSet` publica un archivo distinto por ancho y todos terminan en `.webp`; el id anterior al esquema de slots sigue resolviendo; `contentPackByTemplate` responde por plantilla.

## Diferencias pendientes

- El pack de Fuego y Sal declara un solo slot. Faltan `menu-product-*`, `avatar-*`, texturas, íconos y sellos; las fotografías requieren generación de imágenes que este bloque no tenía disponible.
- El atributo `sizes` de `MediaImage` es genérico para todos los bloques de imagen (`100vw / 85vw / 960px`). Por eso móvil a 2x elige la derivada de 1024. Ajustarlo por composición corresponde al renderer compartido de V2, no al componente genérico.
- El generador de derivadas necesita Chrome en 9222, igual que el resto de scripts del repo. Su salida se versiona y no corre en cada build.

## Hallazgo colateral

`scripts/browser-smoke.mjs` apunta a `.template-card .template-actions button:first-child`, un contenedor que ya no existe en el DOM; los botones son ahora `button.secondary` y `button.primary`. El recorrido de 13 pasos que el README declara aprobado fallaría hoy en su primer paso. No se corrigió aquí por quedar fuera del alcance de este bloque.
