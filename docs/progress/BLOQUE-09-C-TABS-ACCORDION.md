# REDPOLL — BLOQUE 09-C: Tabs y Accordion

Estado: implementado y verificado, **sin evidencia de navegador**.
Fecha: 2026-08-05

## Contratos tipados

`tab` y `accordionItem` son nodos estructurales nuevos: una pestaña guarda su
`label` y su contenido; un ítem guarda su `title` y el suyo. **El contenido son
nodos hijos**, no un texto: dentro cabe lo mismo que en cualquier otra parte del
sitio, que es lo que los hace útiles.

`TabsNode` y `AccordionNode` dejan de compartir el genérico interactivo y tienen
contrato propio: `defaultTab` en uno; `multiple`, `firstOpen` e `icon` en el otro.

**Lo abierto no se guarda.** La pestaña que el visitante mira y el ítem que
despliega son estado de quien mira, no del documento: guardarlos haría que el
sitio publicado recordara por dónde iba el editor. Del documento sale sólo la
configuración inicial, y hay una prueba que comprueba que abrir un ítem no toca
el nodo.

## Operaciones

`addTab`, `addAccordionItem`, `renamePanel`, `removePanel`, `movePanel`,
`updateTabs`, `updateAccordion` y `setTabDisabled`, todas puras y con el error
como valor. Duplicar reutiliza `duplicateNode`, que ya estrena identificadores.

Reglas propias:

- **Ninguno se queda sin paneles**: quitar el último se rechaza con su motivo.
- `defaultTab` se acota a las pestañas que existen.
- Renombrar con un texto vacío se rechaza: una pestaña sin nombre no se puede
  pulsar.
- Añadir y añadir sólo acepta el tipo correcto: un ítem de acordeón no es una
  pestaña.

## Renderer y accesibilidad

Pestañas: `role="tablist"`, `aria-selected`, `aria-controls`, `aria-labelledby`,
y **sólo la pestaña activa entra en el orden de tabulación**, para que Tab salte
al panel en vez de recorrerlas una a una. Flechas, Inicio y Fin recorren; una
pestaña deshabilitada se salta en vez de dejar al usuario atascado, y el foco
acompaña a la selección.

Acordeón: cada encabezado es un botón dentro de un `h3` —el botón lo hace
pulsable, el encabezado lo pone en el índice del documento—, con `aria-expanded`
y `aria-controls`, y la región es un `<section>` etiquetada por su botón. Modo
único y múltiple, marca de estado que gira o cambia de signo, y `transition`
desactivada con `prefers-reduced-motion`.

En móvil la tira de pestañas **se desplaza en horizontal** en vez de partirse en
dos filas: una fila que crece hacia abajo mueve el contenido cada vez que se
cambia de pestaña, y eso desorienta más que deslizar.

## Canvas e inspector

`tab` y `accordionItem` se proyectan como contenedores, igual que `collection`:
sin eso caían al caso por omisión y sus hijos aparecían como texto muerto.

El inspector, con el componente seleccionado, permite renombrar cada panel en
línea, editar su contenido, reordenar, duplicar y eliminar; en pestañas, marcar
cuál abre por omisión y cuál está deshabilitada; en acordeón, elegir apertura
única o múltiple, si el primero nace abierto y qué marca usa.

## Dos fallos que las pruebas destaparon

1. **Una sección no admitía nodos interactivos.** Insertar unas pestañas
   directamente en una sección fallaba: había que envolverlas en un contenedor
   sin motivo. Corregido en la lista blanca.
2. **En apertura múltiple, abrir el segundo ítem cerraba el primero.** El estado
   partía de cero en la primera interacción en vez de partir del estado inicial
   real.

## Verificación

- Modelo **113/113** (8 nuevas). Frontend **161/161** (15 nuevas: 12 de ejecución
  y 3 de persistencia). Backend 3/3. Builds limpios.
- Las pruebas de ejecución cubren roles y relaciones ARIA, el orden de
  tabulación, flechas/Inicio/Fin, la pestaña deshabilitada, los dos modos del
  acordeón, y que abrir no muta el documento.
- Las de persistencia comprueban que la configuración y los paneles sobreviven a
  una recarga leyendo de `localStorage` con un workspace nuevo.

## Lo que falta

**Evidencia de navegador**: no hay capturas de tabs y accordion en escritorio y
móvil, ni recorrido grabado. Todo lo demás del encargo está entregado y probado,
pero la puerta de aprobación de la ruta pide capturas y no las tengo.

Nota: la suite completa del frontend falló una vez en `media-video.spec.ts` bajo
carga y pasó al repetir. Es la inestabilidad por CPU ya conocida, no una
regresión de este bloque.
