# REDPOLL — BLOQUE 04 / V0: baseline de calidad visual

Estado: completado  
Fecha: 2026-08-02  
Plantilla evaluada: Fuego y Sal (`maximal`)

## Resultado

Se creó un recorrido de navegador reproducible que genera un sitio nuevo desde Fuego y Sal, minimiza el panel del editor, selecciona la vista correspondiente y captura el estado actual en tres anchos.

Evidencia:

- `test-results/bloque-04-visual/baseline/01-fuego-y-sal-mobile-before.png`
- `test-results/bloque-04-visual/baseline/02-fuego-y-sal-tablet-before.png`
- `test-results/bloque-04-visual/baseline/03-fuego-y-sal-desktop-before.png`
- `test-results/bloque-04-visual/baseline/baseline-metrics.json`

El sitio temporal se elimina del almacenamiento local y del backend al terminar el recorrido.

## Verificación

- Build `packages/site-model`: correcto.
- Tests `packages/site-model`: 2/2 correctos.
- Build `apps/studio`: correcto.
- Tests `apps/studio`: 27/27 correctos en 8 archivos.
- Recorrido de navegador V0: correcto; tres capturas y métricas generadas.

## Mediciones principales

| Vista | Canvas | Hero | Título | Imágenes en Hero |
|---|---:|---:|---:|---:|
| 390 × 844 | 374 px | 557 px | 36 px | 0 |
| 768 × 1024 | 736 px | 517 px | 46.08 px | 0 |
| 1440 × 1000 | 747 px | 765 px | 86.4 px | 0 |

Las zonas magnéticas permanecieron ocultas en reposo en las tres capturas, que es el comportamiento correcto.

## Matriz de brechas

### Composición — 2/5

- Navbar y Hero son franjas independientes y planas.
- El Hero no tiene una relación visual entre contenido y medio.
- El círculo secundario funciona como marcador decorativo, pero no crea narrativa ni foco.
- En escritorio el título crece dentro de un canvas estrecho y convierte el Hero en una columna demasiado alta.

### Medios y contenido visual — 0/5

- El Hero no contiene ninguna imagen en ningún breakpoint.
- No existen sello, textura, avatares, rating ni recurso gastronómico protagonista.
- La paleta intenta cargar todo el peso visual que debería compartir con fotografía y composición.

### Tipografía — 2/5

- Existe contraste de tamaño y una serif con personalidad.
- Falta pareja tipográfica para navegación, cuerpo y controles.
- Falta control de medida de línea, tracking, peso e interlineado por rol.
- El escalado de escritorio no está coordinado con el ancho real del canvas.

### Profundidad y vividez — 1/5

- Predominan superficies planas y colores sólidos.
- No hay máscaras de imagen, overlays, textura, profundidad ambiental ni elementos superpuestos.
- La composición no rompe la cuadrícula ni crea capas.

### Ritmo y densidad — 2/5

- El móvil tiene una lectura razonable, pero utiliza demasiado espacio para producir poca información visual.
- Tablet y escritorio presentan grandes áreas vacías sin intención editorial.
- Las siguientes secciones aparecen como continuidad de bloques genéricos.

### Chrome del editor — 2.5/5

- El panel minimizado preserva parte del canvas.
- La navegación sigue utilizando caracteres Unicode y controles visualmente provisionales.
- En escritorio los paneles laterales reducen el lienzo a 747 px y concentran demasiada información periférica.
- La jerarquía del sitio todavía no domina la escena completa.

### Responsive — 2/5

- Existen tres vistas y el contenido se adapta sin desbordamiento horizontal evidente.
- No existe una composición específica por breakpoint; principalmente cambian ancho y tamaño de fuente.
- La relación texto/imagen no puede adaptarse porque el Hero carece de medio visual.

## Causa técnica confirmada

CodeGraph muestra que:

- `TEMPLATES` llega a `EditorPage` mediante una importación directa.
- `TemplatePreview` y `BlockStyle` se conectan a través de `EditorPage`.
- `SiteWorkspaceService` crea las secciones desde una lista fija de tipos de bloque.
- El seed de plantilla solo entrega textos; no entrega variantes, medios ni composición.

Por ello, V1 necesita introducir el corte visual de Fuego y Sal sin intentar resolver simultáneamente todo el catálogo.

## Próximo bloque

**V1 — Navbar + Hero de Fuego y Sal.**

Objetivo visual inmediato:

- Fotografía gastronómica protagonista.
- Composición dividida con máscara orgánica.
- Sello y elemento decorativo.
- Prueba social compacta.
- Dos CTA con jerarquía.
- Pareja tipográfica y escala responsive.
- Edición preservada para textos, imagen y enlaces principales.
