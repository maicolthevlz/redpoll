# BLOQUE 11 — Biblioteca de 36 plantillas premium, inmersivas y multipágina

Estado: **implementado y verificado**. Detenido para revisión de ChatGPT.

## Qué se entrega

Una biblioteca de **36 plantillas** en 9 categorías × 4, donde cada plantilla es
un `SiteDocumentV3` real —el mismo modelo canónico que produce el editor— con
shell compartido, varias páginas, enlaces internos resueltos, tema propio,
estilos por nodo y contenido escrito en español.

| Categoría | Plantillas |
| --- | --- |
| Restaurante | Brasa y Sal · Hoja Verde · Nocturno · Horno Aurora |
| Boutique | Atelier Nueve · Terrón Cerámica · Óptica Vidal · Ámbar Perfumes |
| Estudio creativo | Forma Estudio · Grano Fotografía · Pulso Motion · Cinta Sonido |
| Producto digital | Cauce · Muelle · Reja · Tablón |
| Portafolio | Ferrán Arquitectura · Nube Ilustración · Sara Bosch · Marta Iriondo |
| Agencia | Norte · Vértice · Ruido · Enlace |
| Editorial | Marea · Fondo · Lunes · Cuadernos del Sur |
| Bienestar | Raíz Yoga · Vall Fisioterapia · Termas de Ordal · Meridiano |
| Evento | Sonora · Nodo · Masía Olivar · Abierta |

Cada plantilla tiene entre 3 y 5 páginas: 137 páginas y unas 500 secciones en
total, todas con texto propio.

## Arquitectura

```
apps/studio/src/app/core/templates/
  builders.ts      Constructores tipados sobre el modelo canónico (no es un modelo nuevo)
  define.ts        defineTemplate() e instantiateTemplate()
  index.ts         TEMPLATE_LIBRARY: los 36 manifiestos
  <categoría>.ts   Nueve archivos, cuatro plantillas cada uno
  library.spec.ts  Pruebas de toda la biblioteca
```

`builders.ts` es azúcar sintáctico: cada función devuelve un nodo del modelo
canónico y nada más. No hay segundo modelo documental ni renderer propio.

El manifiesto (`core/template-manifest.ts`, del bloque anterior) **no lleva el
documento dentro**: expone una `factory()` perezosa. Listar la galería de 36
fichas no construye ni un solo árbol; el documento se arma al abrir la vista
previa o al crear el sitio.

### Presupuesto de profundidad

`MAX_NODE_DEPTH` es 6 y la sección cuenta como nivel 1, así que el reparto es:

```
1 section · 2 container · 3 columns|grid|collection|tabs|accordion|timeline
4 column|card|tab|accordionItem|timelineItem · 5 card en columna|actions · 6 hojas
```

De ahí dos reglas: **una tarjeta contiene hojas, nunca otra caja**, y **entre el
contenedor y la tarjeta cabe una sola estructura**. Un acordeón o unas pestañas
van en su propia sección, no dentro de una columna.

### Vocabulario y sus consecuencias

El lienzo del editor dibuja por proyección al modelo anterior
(`projectLegacyCanvas`). El esqueleto de toda plantilla usa el vocabulario que
esa proyección sabe traducir —títulos, textos, tarjetas, rejillas, colecciones,
imágenes, botones, pestañas, acordeones—, y las piezas que aún no se editan ahí
(`stat`, `quote`, `form`, `timeline`, `imageCarousel`) se usan cuando aportan y
nunca como único contenido de una sección. Ver KNOWN-ISSUES.

## Regla contra plantillas clonadas

`library.spec.ts` verifica sobre los 36 documentos reales:

- ninguna pareja coincide a la vez en portada, hero, tema, cabecera e interacciones;
- **ninguna secuencia de portada se repite** (más estricto que la regla del encargo);
- ningún hero se repite en más de cuatro plantillas, y el informe nombra a las culpables;
- las cuatro cabeceras y los cuatro pies de cada categoría son distintos entre sí;
- las 36 paletas son distintas y hay al menos cuatro combinaciones tipográficas;
- se reparten los tres niveles de complejidad y de interacción, y ambos modos de color.

Además, por plantilla: documento válido, ≥3 páginas, una sola portada, shell con
cabecera y pie, sin enlaces internos rotos, sin nodos que el renderer no dibuje,
sin superar la profundidad, medios declarados en el catálogo, coincidencia entre
la ficha y el documento, y ausencia de texto de relleno.

## Galería

`/templates` trabaja sobre manifiestos: búsqueda por texto (nombre, descripción,
industria y etiquetas, sin acentos), filtro por categoría, estilo e interacción,
y cinco ordenaciones. Cada ficha muestra número de páginas, nivel, interacción,
los títulos de las páginas y las etiquetas.

La **vista previa dibuja el documento real** con `app-site-document-renderer`,
con selector de página y de dispositivo. No hay capturas guardadas: una imagen
envejece en cuanto se toca la plantilla, y una maqueta propia sería un segundo
renderer que mantener. Por eso `previewAsset` pasó a ser opcional.

## Defectos del renderer corregidos

La verificación en navegador destapó tres fallos del motor compartido que las
pruebas unitarias no veían, porque sólo se notan al mirar un sitio dibujado:

1. **El shell no tenía estilo.** `.site-banner`, `.site-header`, `.site-nav`,
   `.site-main` y `.site-footer` estaban declarados en
   `site-document-renderer.scss`, pero ese marcado lo emite `page-renderer`. La
   encapsulación emulada de Angular sella cada selector con el atributo del
   componente que declara la hoja, así que **ninguna de esas reglas se aplicaba**:
   cabecera sin disposición, `main` sin ancho máximo y la navegación con viñetas
   y enlaces en azul de navegador. Se movieron a `page-renderer.scss`.

2. **La tipografía del contenido tampoco.** Por lo mismo, `.site-root h1`, `p`,
   `blockquote`, `img` y `a` no llegaban a los nodos, que los emite
   `node-renderer`. Un `h1` de plantilla salía a 32 px con la fuente por omisión.
   Se movieron a `node-renderer.scss`, y el nodo `link` —que no tenía clase ni
   estilo— pasó a ser `.node-link`.

3. **Las variables de caja se heredaban.** Una propiedad personalizada hereda por
   omisión, así que `--node-pad-block` declarado en una sección llegaba intacto a
   su contenedor, su rejilla y cada tarjeta: la regla `var(--node-pad-block, 0)`
   nunca veía su reserva y **cada nivel volvía a aplicar el relleno del ancestro**.
   Una cabecera con `padY: lg` medía 509 px en vez de 200. Se registran con
   `@property … inherits: false` las nueve variables de caja; color, tamaño y peso
   siguen heredando a propósito, que es la cascada que espera cualquiera.

También: la navegación derivada sólo se dibuja cuando la cabecera no trae la
suya —antes salían dos menús con los mismos destinos— y la vista previa se
elevó por encima de la cabecera del estudio.

## Verificación

| Suite | Resultado |
| --- | --- |
| `packages/site-model` · `npm test` | 145/145 |
| `apps/studio` · `ng test` | 281/281 |
| `apps/api` · `dotnet test` | 3/3 |
| `apps/studio` · `ng build` | correcto |
| `apps/studio` · `npm run test:templates` | 14/14 comprobaciones |

El recorrido de navegador (`scripts/templates-browser.mjs`) comprueba en Chrome
real: las 36 fichas, las nueve categorías, el filtro, la búsqueda, que la vista
previa usa el renderer compartido y es multipágina, el cambio de página y de
dispositivo, y que **crear un sitio desde la biblioteca abre el editor con sus
cuatro páginas, sus secciones, su shell y su contenido escrito**.

Capturas en `apps/studio/test-results/plantillas/`: galería en escritorio,
galería filtrada, vista previa en escritorio, móvil y tablet, y el editor en los
tres anchos.

## Lo que este bloque no hace

- No añade fotografía: el repositorio sigue teniendo **una sola imagen**
  integrada, y las 36 plantillas se sostienen sobre tipografía, color y
  estructura. Ver KNOWN-ISSUES.
- No reescribe el lienzo del editor para que use el renderer v3.
- No toca la portada ni el catálogo antiguo de 8 plantillas, que siguen
  funcionando.
