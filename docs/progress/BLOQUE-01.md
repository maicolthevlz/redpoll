# REDPOLL — BLOQUE 01: imágenes reales y biblioteca de medios

Fecha de verificación: 2026-08-02

## Resultado

REDPOLL permite subir, conservar y reutilizar imágenes reales. Los sitios guardan referencias `assetId`; los binarios viven en IndexedDB y permanecen disponibles después de recargar el navegador. El bloque galería consume `assetIds` y ofrece grillas de 2, 3 o 4 columnas.

## Arquitectura implementada

- `packages/site-model/src/media.ts` define `MediaAsset` y `MediaSource`.
- El modelo del sitio usa schema 4. `BlockImage` contiene `assetId`, dimensiones de reserva y propiedades visuales; `BlockGallery` contiene `assetIds` y `columns`.
- `MediaStoreService` es la única entrada a IndexedDB. La base es `redpoll.media.v1` y el object store es `assets`.
- Cada registro conserva original, miniatura, tres variantes responsivas, dimensiones, alt, origen y fecha.
- `MediaStoreService` crea las object URLs bajo demanda, las comparte mediante leases y las revoca cuando los componentes consumidores se destruyen o el asset se elimina.
- `MediaImage` resuelve el asset sin acceder directamente a IndexedDB y renderiza `src`, `srcset`, `width`, `height`, `loading`, `object-fit` y `object-position`.
- `MediaLibrary` implementa Mis imágenes, Subir y Por URL, selector local, drop zone, validación, errores y selección múltiple.

## Comportamiento

- Formatos aceptados: JPG, PNG, WebP, SVG y GIF.
- Tamaño máximo: 5 MB por archivo.
- Las imágenes por URL se descargan como blobs; una URL que no permita CORS produce un mensaje accionable.
- Se genera una miniatura de hasta 320 px y tres variantes WebP responsivas.
- Las imágenes prioritarias de cabecera/hero usan carga eager; las demás usan lazy loading.
- El marco reserva espacio mediante relación de aspecto y dimensiones persistidas.
- El punto focal ofrece nueve posiciones y se aplica mediante `object-position`.
- El inspector incluye cubrir/contener, 16:9, 4:3, 1:1, 3:4, libre, foco, esquinas, sombra y advertencia de alt vacío.
- La galería mantiene seis imágenes correctamente en 390, 768 y 1440 px con tres columnas configuradas.

## Migración

- Los sitios schema 1, 2 y 3 se normalizan a schema 4.
- Los valores antiguos `top` y `bottom` migran a `top-center` y `bottom-center`.
- Una imagen antigua almacenada como `imageSrc` se importa asincrónicamente a IndexedDB cuando es decodificable.
- Los SVG decorativos `REDPOLL VISUAL` anteriores se convierten en el nuevo estado vacío y no contaminan la biblioteca.

## Verificación automatizada

- Modelo: 2 pruebas superadas.
- Studio: 18 pruebas superadas en 5 archivos.
- `MediaStoreService`: alta, listado, lectura tras recrear el servicio, eliminación, URL, formato inválido, archivo de 8 MB y cuota excedida.
- Frontend: build de producción correcto.
- Backend: build Release correcto, 0 errores y 0 advertencias.
- Backend: 1 prueba superada.
- Salud: `GET http://localhost:5051/api/health` respondió `status: ok`.
- Navegador real en `http://localhost:4310`: 7 assets persistidos, foto 1600×900, `srcset` con 3 entradas, `contain` persistido, alt persistido, galería con 6 imágenes y 3 columnas, ningún `data:image` en localStorage y CLS acumulado 0.

La compilación Debug del backend estaba bloqueada por la API que ya se encontraba ejecutándose. Se verificó en Release sin detener el proceso activo.

## Evidencia visual

- `test-results/bloque-01/01-biblioteca-vacia.png`
- `test-results/bloque-01/02-subida.png`
- `test-results/bloque-01/03-imagen-lienzo.png`
- `test-results/bloque-01/04-galeria-390.png`
- `test-results/bloque-01/05-galeria-768.png`
- `test-results/bloque-01/06-galeria-1440.png`
- `test-results/bloque-01/07-error-tamano.png`
- `test-results/bloque-01/browser-evidence.json`

## Fuera de alcance y deuda

- No se implementó recorte. Queda como deuda explícita.
- No se integró una API de stock.
- No se modificó el drag and drop de bloques. El drop de archivos está aislado dentro del modal.
- GIF y SVG se aceptan y conservan como originales; sus miniaturas y variantes responsivas son rasterizadas. La animación GIF no se conserva en esas variantes optimizadas.
