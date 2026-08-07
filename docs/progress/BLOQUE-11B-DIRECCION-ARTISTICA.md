# BLOQUE 11-B — Dirección artística de las 36 plantillas

> **Estado: PASO 1 COMPLETO · PASOS 2–10 PENDIENTES.**
> El bloque **no** está terminado. La siguiente sesión empieza en el paso 2.

## PASO 1 — Fundación de render accesible · COMPLETO

Punto de partida: `--site-on-primary` estaba fijado a `#fff`, de modo que una
plantilla con primario claro dibujaba texto blanco sobre fondo blanco. Al tirar
del hilo aparecieron cinco defectos más, todos del motor y todos afectando a las
36 plantillas a la vez.

### Motor de contraste (nuevo)

`packages/site-model/src/document/contrast.ts`, con 27 pruebas propias:

| Función | Qué resuelve |
| --- | --- |
| `parseColor` | Lee `#rgb`, `#rrggbb` y `rgb()`; devuelve `null` en lo que no sabe leer en vez de adivinar |
| `relativeLuminance` | Luminancia relativa WCAG 2.1 |
| `contrastRatio` | Relación de contraste entre dos colores |
| `readableForeground` | Elige claro u oscuro: prefiere el claro si llega al umbral, si no el oscuro, y si ninguno llega el de más contraste |
| `mixColors` / `mixWeighted` | Mezcla de dos colores y mezcla ponderada equivalente a `color-mix()` |
| `ensureContrast` | Acerca un color al umbral **conservando el matiz**, en vez de sustituirlo por negro |
| `ensureContrastAgainst` | Ajusta contra el fondo más desfavorable de varios |

Vive en el modelo, no en el renderer, para poder probarse sin navegador y para
que editor, vista previa y exportación resuelvan el mismo color.

### Defectos corregidos

1. **`--site-on-primary` fijo a `#fff`.** Ahora se calcula por luminancia, junto
   con `--site-on-secondary` y `--site-on-background`.
2. **`--node-bg` no se pintaba nunca.** Sólo lo consumía `card`: cualquier
   sección, contenedor o columna con fondo de marca se emitía transparente. Las
   36 declaraban superficies que no llegaban a verse.
3. **Los degradados no se emitían.** `styleToVars` sólo traducía `solid`, así que
   ningún `gradient` de las plantillas existía en CSS.
4. **`.node-badge` no aplicaba su propio color ni su tamaño.** Una etiqueta sobre
   fondo de marca salía con el color del texto del sitio. Además su superficie
   era un tono claro fijo, ilegible dentro de un pie oscuro; ahora se tiñe con
   `currentColor` y funciona igual en claro y en oscuro.
5. **Los papeles de marca como texto usaban el color pleno.** `primary` y
   `secondary` están elegidos para pintar superficies y filetes; leídos sobre un
   fondo claro se quedaban en 3,2. Como **texto** se resuelven a
   `--site-primary-readable` / `--site-secondary-readable`, que conservan el
   matiz. El color pleno se sigue usando donde es fondo.
6. **`--site-muted` era el texto al 62 % de opacidad** y se quedaba en 4,3 sobre
   fondo claro. Ahora es una mezcla real con el fondo, ajustada al umbral: se
   sigue leyendo como secundario, pero se lee.

### Una decisión que evitó un margen inventado

Los tokens legibles se calculaban contra `theme.background`, pero el texto cae
sobre las superficies derivadas (`base`, `subtle`, `raised`), que están teñidas y
son más oscuras. Un margen arbitrario sobre AA tapaba el síntoma. La solución fue
extraer las **recetas de superficie** a una tabla única —los mismos pesos
alimentan el `color-mix()` del CSS y el cálculo en JavaScript— y ajustar contra
el fondo más desfavorable de los cuatro. Sin margen mágico: el color se ajusta
contra el fondo que de verdad va a quedar detrás.

### Verificación

| Comprobación | Resultado |
| --- | --- |
| Auditoría de contraste sobre las 36 plantillas | **36/36** · ~1.250 textos · mínimo global **4.60** |
| Los dos casos conocidos | Sonora 1.00 → **10.24** · Brasa y Sal 1.10 → **5.21** |
| `packages/site-model` | **172/172** |
| `apps/studio` | **281/281** |
| `apps/api` | **3/3** |
| `ng build` (producción) | correcto |

La auditoría mide el contraste real en Chrome componiendo las transparencias y
distinguiendo texto normal de texto grande. Ningún texto queda por debajo de
4,5:1, ni siquiera los que WCAG permitiría en 3:1 por tamaño. No se rebajó el
umbral ni se reclasificó ningún texto como grande.

> Nota metodológica: la primera versión del medidor daba 21 falsos positivos
> porque no interpretaba `color(srgb …)` —el formato en que Chrome devuelve
> `color-mix()`— ni componía el alfa. Corregirlo dejó 3 defectos reales. Conviene
> desconfiar de una auditoría de color que no compone transparencias.

## PASOS 2–10 — PENDIENTES

Ninguno iniciado. Por orden previsto:

2. **Banco de medios** local y optimizado, organizado por industria, sin
   hotlinks y sin repetir imagen protagonista entre plantillas.
3. **Dirección artística de las 36**: hero, composición, jerarquía, tipografía,
   arte, focal point, ratios, superficies, profundidad, headers, footers, grids.
4. **Elemento firma** por plantilla, sin repetir ninguno.
5. **Tecnología sin fotos genéricas**: UI construida dentro de REDPOLL.
6. **Interacciones** con runtime compartido, `focus-visible`,
   `prefers-reduced-motion`, táctil y limpieza.
7. **Responsive real** auditado a 390, 768 y 1440.
8. **Páginas internas**: al menos dos trabajadas por plantilla.
9. **Evidencia AFTER** en `docs/progress/evidence/block-11b-art-direction/`,
   conservando la de `ab28f52` como BEFORE.
10. **Documentación**: `docs/templates/ART-DIRECTION.md`,
    `docs/templates/ASSET-CATALOG.md`, CHANGELOG, DECISIONS, KNOWN-ISSUES.
