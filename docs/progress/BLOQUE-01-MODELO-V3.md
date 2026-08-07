# REDPOLL — BLOQUE 01: MODELO ESTRUCTURAL V3

Estado: implementado y verificado
Fecha: 2026-08-04

## Discrepancia de partida, y cómo se resolvió

El encargo pedía migrar «schema 2 → schema 3». El repositorio **no está en schema 2: está en schema 6** (`packages/site-model/src/index.ts`, `Site.schemaVersion`), con una cadena de migración acumulada desde el 1.

`schemaVersion` es un contador de formato de almacenamiento, no un nombre de generación. Fijarlo en 3 haría que todo sitio ya guardado se leyera como *más nuevo* que el código, la migración no se dispararía nunca y los sitios existentes quedarían inaccesibles.

Decisión, amparada en «los nombres exactos pueden adaptarse a las convenciones actuales»:

- El modelo se llama **documento v3** por ser la tercera generación estructural.
- Se almacena como **`schemaVersion: 7`**, el siguiente de la cadena real.
- La migración implementada es **modelo vigente → documento v3**.

## Consultas de CodeGraph

| Consulta | Hallazgo |
|---|---|
| `GRAPH_REPORT.md` | 1170 nodos, 2053 aristas, 83 comunidades. Hubs: `SiteWorkspaceService`, `SiteDocument`, `SiteRemoteStore`, `editor-catalog.ts`, `EditorPage` |
| `graphify explain "Site"` | Grado 24. Consumidores: `SiteWorkspaceService`, `project-list.ts`, `site-api.service.ts`, `site-remote-store.ts`, specs |
| `graphify explain "SiteWorkspaceService"` | Grado 76, 55 conexiones internas. Métodos de migración: `migrateSite`, `migrateSection`, `migrateBlock`, `migrateDecor` |
| `graphify explain "SiteDocument"` | Grado 16. **Existe un backend real** en `apps/api/Sites/SiteDocument.cs`, con `SitesController`, `FileSiteRepository`, `ISiteRepository` |
| `graphify explain "SiteRemoteStore"` | Grado 10. `RemoteSiteRecord.document` está tipado como `Site` |
| `graphify path "index.ts" "SiteDocument.cs"` | Sin ruta: el backend no depende del modelo TypeScript |

**Consecuencia decisiva:** el backend guarda el documento como `JsonElement` opaco. Un cambio de esquema **no requiere tocar el backend**, y así fue: compila y pasa sus pruebas sin una sola modificación.

## Archivos creados

- `packages/site-model/src/document/node-style.ts`
- `packages/site-model/src/document/nodes.ts`
- `packages/site-model/src/document/site-document.ts`
- `packages/site-model/src/document/validate.ts`
- `packages/site-model/src/document/migrate.ts`
- `packages/site-model/test/site-document.test.mjs`
- `apps/studio/src/app/core/site-document.service.ts`
- `apps/studio/src/app/core/site-document.service.spec.ts`
- `docs/progress/examples/schema-anterior.json`
- `docs/progress/examples/documento-v3.json`

## Archivos modificados

- `packages/site-model/src/index.ts` — exporta el documento v3.
- `packages/site-model/package.json` — la suite incluye el nuevo archivo de pruebas.

Ningún archivo del editor, del renderer ni del backend fue modificado.

## Diagrama textual

```text
SiteDocumentV3
├─ schemaVersion: 7
├─ id, name, slug, templateId
├─ createdAt, updatedAt
├─ theme            → SiteTheme (modelo vigente)
├─ settings         → locale, navigationFromPages
├─ seo?             → title, description, ogAssetId
├─ assets[]         → SiteAsset (id, kind, alt, width, height)
├─ shell            → SiteShell
│  ├─ banner?       → StructuralNode
│  ├─ header?       → StructuralNode
│  └─ footer?       → StructuralNode
└─ pages[]          → PageDocument
   ├─ id, title, slug, description?
   ├─ home, order
   ├─ seo?
   ├─ navigation    → visible, label, order
   ├─ shell?        → apaga banner/header/footer en esta página
   └─ sections[]    → StructuralNode (siempre type 'section')
      └─ children[] → SiteNode
                      ├─ StructuralNode  (con children)
                      ├─ ContentNode     (hoja)
                      └─ InteractiveNode (con children, sin renderer aún)
```

Nodos estructurales: `section`, `container`, `stack`, `row`, `grid`, `columns`, `column`, `card`, `group`.

Nodos de contenido: `heading`, `paragraph`, `richText`, `image`, `button`, `link`, `icon`, `badge`, `list`, `quote`, `stat`, `socialLinks`, `video`, `form`.

Nodos interactivos reservados: `carousel`, `gallery`, `tabs`, `accordion`, `modal`.

## Decisiones

**Árbol anidado, no grafo de referencias.** Uniones discriminadas por `type`. Un documento se recorre sin resolver punteros y se serializa a JSON sin preprocesado. No hay ciclos posibles: los hijos son nodos completos, no identificadores.

**Profundidad máxima 6.** Suficiente para `section → grid → column → card → row → button` —la composición más profunda que las plantillas actuales necesitan— y lo bastante baja para que un árbol siga siendo legible y renderizable sin recursión sin fondo. La validación lo aplica.

**El shell vive una vez.** Banner, header y footer están en el documento, no en cada página. Duplicarlos obligaría a repetir cada cambio y permitiría que dos páginas divergieran sin querer. Una página puede *apagar* una pieza con `shell`, pero no redefinirla.

**Sin CSS libre.** Cada campo de estilo es una unión cerrada o un número acotado: escalones de spacing, radio y sombra en vez de píxeles arbitrarios. Es lo que hace validable el documento y lo que impide que el usuario produzca un sitio que no se sostiene.

**Responsive limitado.** Sólo `mobile` y `tablet`, y sólo un subconjunto de propiedades. Escritorio es la fuente de verdad. Tres juegos completos de estilo llevarían a sitios que sólo funcionan en un ancho.

**Color por papel.** Un color es un papel del tema (`primary`, `text`…) o un valor explícito. Se prefiere el papel: al cambiar la paleta, los nodos la siguen.

## Reglas de migración

Determinista e idempotente. Los identificadores derivados se calculan del original (`sec-1--container`, `b-2--primary`), de modo que la misma entrada produce siempre la misma salida.

| Origen | Destino |
|---|---|
| `SiteSection` | `section` → `container` → nodos de contenido |
| `heading` | `heading` nivel 1 |
| `subheading` | `heading` nivel 2 |
| `text` | `paragraph` |
| `image` | `image` con `assetId` y `alt` |
| `button` | `button`; `#ancla` pasa a enlace de tipo `anchor` |
| `button-group` | `row` con dos `button` diferenciados por énfasis |
| `card` | `card` con `badge` + `heading` + `paragraph` como hijos |
| `list` | `list` con los renglones separados |
| `container` | `container` con sus hijos |
| `columns` | `columns` con un `column` por ranura |
| `gallery` | `gallery` con un `image` por asset |
| `divider`, `spacer` | `group` vacío |
| `padding: 40` | escalón `lg` |
| `radius: 999` | escalón `pill` |

`migrateToSiteDocument` sobre un documento ya v3 lo devuelve intacto y marca `migrated: false`.

## Casos no migrables

Ninguno en el catálogo actual: la migración de las cuatro plantillas produce **cero advertencias**. El mecanismo existe igualmente — un tipo de bloque sin equivalente se conserva como `group` vacío y emite una `MigrationWarning` con su ruta, en vez de desaparecer en silencio.

Dos conversiones son **con pérdida** y están documentadas como deuda:

- **Spacing y radio.** `padding: 40` → `lg`; el valor exacto no se recupera.
- **Header y footer.** En el modelo vigente son secciones de la página. La migración los deja donde están en vez de moverlos al `shell`, porque moverlos cambiaría lo que el editor muestra hoy.

## Compatibilidad

El almacenamiento **sigue siendo el modelo vigente**, a propósito. `SiteDocumentService` expone el documento v3 como proyección derivada y validada, sin escribirlo de vuelta.

La razón es concreta: el mapeo de estilos es con pérdida. Persistir v3 antes de resolverlo degradaría los estilos del usuario en el primer guardado — un `padding: 40` volvería como 32. Esa capa se retira cuando el editor opere sobre el árbol de nodos y los estilos tengan correspondencia en ambos sentidos.

Verificado: creación, listado, apertura del editor, guardado y recarga siguen funcionando, y el sitio recargado sigue declarando `schemaVersion: 6`.

## Pruebas creadas

Modelo compartido, `test/site-document.test.mjs` — 18 pruebas, incluidas las 14 obligatorias:

1. construye un documento v3 válido; 2. detecta documento inválido; 3. migra sitio vacío; 4. migra sitio con varias secciones; 5. conserva contenido; 6. conserva estilos; 7. conserva orden; 8. conserva `templateId`; 9. impide slugs duplicados; 10. impide dos páginas home; 11. impide profundidad excesiva; 12. serializa y deserializa sin pérdida; 13. migración dos veces sin alterar el resultado; 14. abre datos serializados como los guarda el navegador.

Más: nodos sin id y de tipo desconocido; enlace interno roto que avisa sin invalidar; `button-group` a fila; tarjeta a tres nodos hijos.

Frontend, `site-document.service.spec.ts` — 5 pruebas: proyección de sitio nuevo; apertura de datos reales de `localStorage` conservando secciones y nodos; idempotencia; validez de las cuatro plantillas; persistencia intacta en el modelo vigente.

## Comandos ejecutados y resultados

| Comando | Resultado |
|---|---|
| `npm --prefix packages/site-model run build` | correcto |
| `npm --prefix packages/site-model test` | **20/20** |
| `npm --prefix apps/studio run build` | correcto |
| `npm --prefix apps/studio test -- --watch=false` | **55/55** en 10 archivos |
| `dotnet build apps/api/Redpoll.Api.csproj -c Release` | correcto, 0 advertencias, 0 errores |
| `dotnet test apps/api/tests/Redpoll.Api.Tests -c Release` | **2/2** |
| `graphify update .` | grafo reconstruido |

## Ejemplos JSON

- Entrada: `docs/progress/examples/schema-anterior.json`
- Salida: `docs/progress/examples/documento-v3.json`

## Problemas conocidos y deuda técnica

- El almacenamiento no es v3 todavía; la proyección es de sólo lectura.
- El mapeo de spacing y radio es con pérdida y bloquea el cambio de almacenamiento.
- Header y footer siguen siendo secciones de página en vez de ocupar el `shell`.
- `RemoteSiteRecord.document` sigue tipado como el modelo vigente.
- Los nodos interactivos están en el contrato sin renderer, como pedía el encargo.
- Multipágina sigue limitado a una página: el modelo lo admite, el editor no lo expone.
- El README declara la API limitada a `/api/health`, pero existe un `SitesController` completo con repositorio de ficheros. La documentación del repositorio está desactualizada respecto al backend.
