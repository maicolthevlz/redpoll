# REDPOLL — CONTEXTO Y REGLAS PERMANENTES

Actúa como agente implementador principal de REDPOLL.

- Product Owner: Michael.
- Director funcional y revisor: ChatGPT.
- Agente implementador: Claude Code.
- Codex y DeepSeek no deben modificar el repositorio durante este bloque.

## Visión del producto

REDPOLL es un constructor visual de sitios web completos, multipágina, ricos y altamente personalizables para personas que no quieren escribir código.

Promesa:

> Crea sitios web completos y profesionales sin tocar una línea de código.

REDPOLL no debe limitarse a cambiar textos y colores en plantillas rígidas. Debe permitir crear páginas con:

- banners;
- headers completos;
- navbars;
- mega menús;
- heroes;
- grids;
- columnas;
- cards;
- galerías;
- carruseles;
- tabs;
- accordions;
- formularios;
- pricing;
- testimonios;
- productos;
- servicios;
- timelines;
- footers complejos;
- páginas multipropósito.

La facilidad debe aproximarse a Canva, pero la estructura resultante debe ser la de un sitio web real.

## Principios

1. No-code primero.
2. Modo simple por defecto.
3. Opciones avanzadas disponibles, pero no invasivas.
4. Secciones completas antes que bloques atómicos.
5. Preview fiel al resultado real.
6. Mismo modelo y renderer para editor, preview y exportación.
7. HTML semántico y responsive real.
8. Touch y mobile-first.
9. Ninguna función simulada debe presentarse como terminada.
10. Las plantillas deben tener anatomías diferentes, no ser la misma página con otros colores.

## Estado técnico que debes verificar

Antes de trabajar, verifica mediante CodeGraph el estado real de:

- modelo documental V3/schema 7;
- persistencia;
- renderer V3;
- motor de layouts;
- workspace;
- canvas;
- plantillas;
- assets;
- pruebas.

No asumas que un reporte anterior sigue vigente.

## CodeGraph obligatorio

Antes de modificar:

1. Consulta `graphify-out/GRAPH_REPORT.md`.
2. Consulta `graphify-out/graph.json`.
3. Localiza símbolos, dependencias y consumidores.
4. Abre solo los archivos necesarios.
5. No recorras el repositorio archivo por archivo.
6. No uses grep, find o búsquedas globales como método inicial.
7. Actualiza CodeGraph después de cambios estructurales.

## Restricciones

- No implementar posicionamiento absoluto libre.
- No implementar lienzo infinito.
- No almacenar CSS arbitrario.
- No duplicar renderers.
- No hardcodear sitios directamente en templates Angular.
- No introducir librerías grandes sin justificar.
- No modificar áreas fuera del bloque actual.
- No borrar pruebas útiles para conseguir verde.

## Regla de finalización

No declares un bloque terminado hasta:

- completar el alcance;
- cumplir todos los criterios;
- ejecutar builds y pruebas;
- verificar en navegador;
- entregar capturas;
- actualizar documentación;
- actualizar CodeGraph cuando corresponda.

Si existe un bloqueo real:

- no simules la implementación;
- no declares éxito;
- entrega evidencia concreta;
- explica el impacto y la salida recomendada.

## Verificación mínima permanente

Ejecuta:

- build y pruebas del modelo compartido;
- build y pruebas del frontend;
- build y pruebas del backend;
- recorrido en navegador;
- comprobación móvil, tablet y escritorio.

## Documentación

Cada bloque debe producir:

`docs/progress/<NOMBRE-DEL-BLOQUE>.md`

También actualiza cuando corresponda:

- `CHANGELOG.md`;
- `DECISIONS.md`;
- `KNOWN-ISSUES.md`.

No avances al bloque siguiente. Detente para revisión de ChatGPT.
