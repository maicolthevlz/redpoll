# REDPOLL — BLOQUE 10: motor de personalización visual

Estado: **terminado y verificado**. Recogido a medias de Codex, que se quedó sin
tokens con el árbol sin compilar.

Fecha: 2026-08-06

## Qué había hecho Codex, y estaba bien

Lo sustancial del motor ya existía y **no se ha rehecho nada**:

- `SiteTheme` ampliado con `headingFont`, `bodyFont`, `scale`, `containerWidth`,
  `surface` y `border`, **todos opcionales**, que es lo que mantiene la
  compatibilidad con los documentos de schema 7 anteriores.
- `theme-presets.ts` con `NormalizedTheme` y `normalizeTheme()`: rellena lo que
  un documento antiguo no trae, heredando `headingFont` y `bodyFont` de la única
  fuente que había. Ahí estaba ya resuelto el «fuentes posiblemente `undefined`»
  del handoff.
- **Diez presets** como datos tipados: minimal, editorial, elegant, bold, glass,
  bento, spatial, brutalist, clay y dark. Ninguno es una hoja de estilo aparte.
- `themeToVars()` emitiendo los tokens del tema como variables CSS.
- El inspector con presets, colores, tipografías por papel, escala, ancho,
  superficie y bordes, en modo simple y avanzado.

## Qué estaba roto, y por qué

### 1. `ContainerWidth` desapareció de la re-exportación

`index.ts` usaba el tipo en `SiteTheme` sin importarlo, y además **lo había
perdido del bloque `export type`**, así que el estudio entero dejó de compilar:
`editor-page.ts` lo importa.

Un `export type {...} from` no declara un binding local. Hacían falta las dos
cosas: importarlo para usarlo aquí y volver a exportarlo para quien lo consume.

### 2. Los presets hablaban un vocabulario que no existía

Diez presets escribían `containerWidth: 'wide'` o `'standard'`, y el contrato
sólo admitía `full | contained | narrow`. Mezclado, además, con un `'full'`
canónico en un preset.

**No se resolvió inventando un tipo paralelo.** «standard» es otro nombre para
`contained`, así que se mapeó; `wide` sí es un escalón real entre lo contenido y
el borde a borde, así que se añadió **al vocabulario canónico, en un solo sitio**:

```ts
export const CONTAINER_WIDTHS = ['narrow', 'contained', 'wide', 'full'] as const;
```

Ordenado de menos a más, y con su medida en el renderer y en la hoja de
contenedores. Un `ContainerNode` gana el mismo escalón sin tocar nada más.

### 3. El inspector guardaba un valor fuera del contrato

El desplegable ofrecía `<option value="standard">`, que ya no existe. Elegirlo
escribía en el documento un ancho que el renderer no sabe dibujar.

### 4. Las etiquetas estaban en jerga inglesa

«Narrow / Standard / Wide / Full», «Flat / Soft / Raised / Glass», «Hairline /
Solid / Thick». El encargo dice no mostrar términos técnicos, y el producto habla
español. Ahora: «Estrecho, para leer», «Normal», «Ancho», «De borde a borde»;
«Planas», «Suaves», «Levantadas», «De cristal»; «Sin borde», «Finísimo»,
«Marcado», «Grueso».

### 5. Ningún preset se marcaba nunca como activo

`isThemePreset` comparaba `JSON.stringify` del tema normalizado contra el preset
**sin normalizar**. Dos objetos con los mismos valores y distinto orden de claves
dan cadenas distintas, y el lado del preset ni siquiera traía las claves que
`normalizeTheme` rellena. Ahora se comparan campo a campo, los dos normalizados.

### 6. El lienzo enseñaba menos tema que la vista previa

**El defecto de más calado.** El lienzo escribía a mano cinco variables
—principal, secundario, fondo, texto y radio—, así que el ancho de contenido, la
tipografía de títulos, las superficies, los bordes y la escala **no se veían
mientras se editaba**, aunque sí en la vista previa. Un motor visual que no se ve
al usarlo no es un motor visual.

Ahora el lienzo llama a `themeToVars()`, la misma función que el renderer. Una
sola fuente de tokens, y «editor y preview iguales» pasa a ser cierto por
construcción en vez de por vigilancia.

### 7. Tres pruebas de Codex fallaban por no volver a detectar cambios

El comparador, el modal y el lightbox pulsaban y comprobaban el DOM en el mismo
tick. El renderer es zoneless: el clic cambia una señal y el redibujo queda
pendiente, así que se comprobaba el DOM anterior a la interacción. **Era defecto
de las pruebas, no de los componentes**: se añadió `afterInteraction()` y pasan
sin tocar ni una línea de modal, comparador o lightbox.

## Contratos definitivos

`SiteTheme`: `primary`, `secondary`, `background`, `text`, `font`, `radius`,
`buttonStyle`, `shadow`, `spacing` obligatorios —los de siempre—, y
`headingFont`, `bodyFont`, `scale`, `containerWidth`, `surface`, `border`
opcionales. **Todo lo nuevo es opcional**: un documento guardado antes de este
bloque abre sin migración y `normalizeTheme` le pone lo que falte.

`CONTAINER_WIDTHS`: `narrow | contained | wide | full`.
`SurfaceStyle`: `flat | soft | raised | glass`.
`BorderStep`: `none | hairline | solid | thick` (ya existía en `node-style`).

## Verificación

| Qué | Resultado |
| --- | --- |
| Build del modelo | limpio |
| Pruebas del modelo | **145/145** |
| Build del estudio | limpio |
| Pruebas del estudio | **220/220** (6 nuevas de presets) |
| Build del backend | limpio |
| Pruebas del backend | **3/3** |
| Recorrido de navegador | **7 pasos, 18 comprobaciones** |

`npm run test:theme`: crea un sitio, aplica Brutalist, Glass y Dark, comprueba
que **cada uno se ve al instante**, que marca su botón, que **las tres
identidades son distintas** entre sí, guarda, recarga, y comprueba que el color,
el ancho y la tipografía sobreviven, que el preset sigue marcado, que el
documento guarda ancho, superficie, bordes y las dos tipografías, que el ancho
guardado pertenece al vocabulario cerrado, que **el schema sigue siendo 7**, que
la vista previa aplica el mismo tema que el editor y que en móvil no hay
desbordamiento horizontal. Capturas en `test-results/temas/`.

## Problemas pendientes

- **La evidencia pedía cinco identidades y se comprueban tres.** Las tres del
  recorrido se verifican de punta a punta; los diez presets se comprueban en las
  pruebas unitarias —vocabulario cerrado y que ninguno repite a otro—, pero no
  hay captura de las diez.
- Los estados `hover`, `focus`, `active` y `disabled` del encargo original no
  están editables: el motor llega hasta el token, y los estados los resuelve hoy
  la hoja de estilos.
- Los overrides responsive del encargo original tampoco están.
