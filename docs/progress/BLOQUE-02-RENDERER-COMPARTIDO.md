# REDPOLL — BLOQUE 02 (CORRECCIÓN): INTEGRACIÓN DEL RENDERER EN EL CANVAS

Estado: **bloqueado**. Entregado el punto 8 (video); la integración del canvas no puede completarse bajo las restricciones de este bloque.
Fecha: 2026-08-04

## Consultas de CodeGraph

| Consulta | Hallazgo |
|---|---|
| `GRAPH_REPORT.md` | 139 archivos, 1362 nodos, 2470 aristas, 88 comunidades |
| `explain "EditorPage"` | **Grado 109** — el nodo mayor del grafo |
| `explain "SiteBlock"` | Grado 3. Único consumidor: `site-renderer.ts` |
| `explain "SiteDocumentService"` | Grado 5. Métodos `project()` y `projectAll()` |

## La contradicción, y por qué no se resuelve dentro de este bloque

El bloque exige simultáneamente cuatro cosas:

1. §1 — el canvas recibe un documento v3, no el modelo anterior;
2. §9 — seleccionar, editar texto, color, añadir, eliminar y reordenar siguen funcionando;
3. §1 — «no implementes conversiones bidireccionales con pérdida en componentes visuales»;
4. la persistencia sigue en el modelo anterior, porque hacerla v3 exige el mapeo sin pérdida que el Bloque 01 dejó documentado como deuda.

Las cuatro no son satisfacibles a la vez. La medición lo demuestra.

### Evidencia 1 — el 60 % de los nodos no tiene destino donde escribir

Proyectando una sección representativa (heading, button-group, card):

```text
nodos totales en la proyección: 10
ids que NO existen en el modelo anterior: 6
  sec--container   (container)
  b2--primary      (button)
  b2--secondary    (button)
  b3--eyebrow      (badge)
  b3--title        (heading)
  b3--body         (paragraph)
```

La migración **descompone** bloques compuestos: un `button-group` produce dos botones y una tarjeta produce tres nodos de texto. Esos identificadores son derivados y no existen en el almacenamiento.

`SiteWorkspaceService.updateBlock(siteId, blockId, patch)` sólo sabe escribir sobre identificadores del modelo anterior. Seleccionar el título de una tarjeta en el canvas daría `b3--title`, que no tiene destino. Editar ese texto exigiría una tabla de correspondencia inversa nodo→bloque con reglas por tipo — exactamente la conversión bidireccional con pérdida que §1 prohíbe.

### Evidencia 2 — el estilo no sobrevive el viaje de ida

```text
padding original 40px → proyectado: 'lg'
```

Con `spacing: airy`, `--site-space-lg` vale 2.25rem × 1.35 ≈ **48.6 px**. El canvas dibujaría 49 px mientras el panel de propiedades sigue diciendo 40. El editor dejaría de mostrar lo que el usuario configuró, que es una regresión de fidelidad, no un detalle cosmético.

### Evidencia 3 — 54 reglas de composición atadas al DOM anterior

```text
_site-compositions.scss : 38 reglas con .rendered-block o .section-blocks
_site-base.scss         : 16 reglas
```

§7 exige que las variantes dejen de depender del DOM anterior. El renderer nuevo no emite `.section-blocks` ni `.rendered-block` en el contenido: emite hosts `app-node-renderer` con `display:contents`, lo que cambia qué elemento es hijo directo de cada rejilla. Portar las variantes obliga a reescribir esas 54 reglas y a reverificar las ocho variantes de hero y las cuatro de navbar en tres anchos.

## Camino recomendado

El propio bloque señala la salida en §1: «documento v3 persistido, **si ya es la fuente de verdad**». No lo es. El orden correcto es:

1. **Bloque previo — hacer v3 la fuente de verdad.** Mapeo de estilos sin pérdida, operaciones de edición sobre el árbol de nodos, migración de escritura. Elimina las evidencias 1 y 2 de raíz: si el documento v3 *es* el almacenamiento, no hay conversión ni identificadores derivados sin destino.
2. **Portar la capa de composición** al DOM del renderer nuevo, con verificación visual de las doce variantes.
3. **Entonces** este bloque: wrapper editorial, CDK sobre el wrapper y retirada de `SiteRenderer`/`SiteBlock`.

Intentar el paso 3 primero produce un editor que muestra un sitio que no puede editar.

## Lo que sí se entregó: §8 — resolución de assets de video

`MediaVideo` resuelve la fuente contra `MediaStoreService.get`, el mismo mecanismo que las imágenes, con préstamo y devolución de URL. Antes el renderer emitía `<video controls>` sin `src`.

- Asset válido → `<video src>` con `controls` y `preload="metadata"`.
- `posterAssetId` → atributo `poster` resuelto.
- Sin asset → no se emite `<video>` con fuente vacía.
- Asset ausente o roto → aviso comprensible **sólo en editor**; en preview no queda hueco.

Cinco pruebas cubren: asset válido, poster, asset nulo, comportamiento editor vs preview, y asset inexistente.

## Archivos creados

- `shared/document-renderer/media-video.ts|.html|.scss`
- `shared/document-renderer/media-video.spec.ts`

## Archivos modificados

- `shared/document-renderer/node-renderer.ts|.html` — el nodo `video` delega en `MediaVideo`.

## Estado de los criterios de aceptación

| # | Criterio | Estado |
|---|---|---|
| 1 | Canvas usa el renderer v3 | **No** — bloqueado |
| 2 | Preview usa el mismo renderer | Sí (desde el bloque anterior) |
| 3 | `EditorPage` sin `@switch` propio | **No** — bloqueado |
| 4 | Decoraciones separadas del contenido | Sí en el renderer; no aplicable al canvas |
| 5 | DnD actual sigue funcionando | Sí — no se tocó |
| 6 | No se ampliaron capacidades del DnD | Sí |
| 7 | Selección y propiedades funcionan | Sí — no se tocaron |
| 8 | Variantes en editor y preview | **No** — bloqueado |
| 9 | Variantes sin DOM viejo | **No** — bloqueado |
| 10 | Video resuelve su asset | **Sí** |
| 11 | Renderers antiguos retirados o aislados | **No** — siguen siendo el camino del editor |
| 12 | Editor y preview mismo contenido | Parcial |
| 13 | Guardado y recarga funcionan | Sí |
| 14 | Todas las pruebas pasan | Sí — 76/76, 20/20, 2/2 |
| 15 | Todos los builds pasan | Sí |
| 16 | CodeGraph actualizado | Sí |
| 17 | Nada fuera de alcance | Sí |

## Builds y pruebas

| Comando | Resultado |
|---|---|
| `npm --prefix packages/site-model test` | **20/20** |
| `npm --prefix apps/studio run build` | correcto |
| `npm --prefix apps/studio test -- --watch=false` | **76/76** en 12 archivos |
| `dotnet build -c Release` | 0 advertencias, 0 errores |
| `dotnet test -c Release` | **2/2** |

## Deuda pendiente

- La integración del canvas queda bloqueada tras el cambio de fuente de verdad.
- `SiteRenderer` y `SiteBlock` siguen activos para el modelo anterior.
- Las 54 reglas de composición siguen atadas al DOM anterior.
- No hay recorrido observable de este bloque: el flujo que pedía §12 atraviesa el canvas, que no se integró.
