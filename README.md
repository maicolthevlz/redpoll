# REDPOLL

Estudio visual para construir sitios web con diseño, movimiento, interacción y 3D, sin código y sin IA.

## Probarlo

```bash
npm install
npm run dev        # editor en http://localhost:5173
npm test           # 43 pruebas (modelo, expresiones, migraciones, CSS, demos y biblioteca)
npm run build      # dist/index.html: la app entera en un solo archivo
```

## Arquitectura

Un sitio es **JSON puro** (`src/model/types.ts`). Un único **runtime** (`src/runtime/`) lo convierte en una página viva. Ese mismo runtime, compilado a `runtime-dist/runtime.js`, se usa en cuatro lugares:

| Contexto | Modo | Cómo llega el sitio |
|---|---|---|
| Lienzo del editor | `edit` | `postMessage` desde el editor |
| Botón Probar / Vista previa | `live` | `postMessage` |
| Miniaturas de proyectos | `thumb` | `postMessage` |
| Sitio exportado | `live` | JSON incrustado en el HTML |

Por eso lo que ves al editar es exactamente lo que se exporta: no hay dos renderizadores.

```
src/
  model/      types.ts (esquema v3) · core.ts (árbol, ids, fragmentos) · migrate.ts · validate.ts
  runtime/    engine.ts (DOM, enlaces, eventos, acciones, repetidores, componentes, cursor, efectos)
              css.ts (estilos por dispositivo y estado, tokens) · expr.ts (expresiones seguras)
              motion.ts (Motion Studio: Web Animations, scroll, texto troceado)
              scene.ts (3D: three.js bajo demanda, primitivas, GLB, poses, alternativa sin WebGL)
              editor.ts (puente del lienzo: selección, arrastrar, soltar, redimensionar, texto, conexiones)
  app/        store.ts (estado, historial, IndexedDB) · actions.ts · Canvas.tsx · Editor.tsx · Home.tsx
              inspector.tsx (Estilo, Movimiento, Interacción, Contenido/3D) · panels.tsx · Timeline.tsx
              library.ts (elementos y composiciones) · html.ts (documento host y exportación)
  content/    build.ts (atajo para escribir árboles) · presets.ts · art.ts · demos/
```

## Capacidades

- **Estructura**: cajas anidadas, flex, rejilla, posición relativa/absoluta/fija/sticky, capas con arrastrar y soltar, agrupar, componentes con variantes (estados del elemento raíz) e instancias, bloques guardados entre proyectos.
- **Estilo**: por dispositivo (escritorio, tableta, móvil) y por estado (normal, hover, pulsado, foco y estados con nombre). Tokens de color, fuente, radio y espacio. Degradados, máscaras, filtros, fusión, cristal, sombras, transiciones y CSS libre.
- **Motion Studio**: entradas, salidas, scroll ligado (con tramo y elemento de referencia), parallax, hover, pulsar, bucles, troceado por palabras/letras/hijos con escalonado, curvas, transformaciones 3D. Línea de tiempo con barras arrastrables. Efectos magnético, inclinación 3D y cursor propio con etiquetas.
- **Interaction Engine**: disparadores (tocar, hover, aparecer, enviar, cambiar, cargar, Esc) → acciones (variables, estados, mostrar/ocultar, ir a, carrusel, reproducir movimiento, pose 3D, listas/carrito, navegar, enlace, aviso, formularios, copiar), con condiciones y retrasos. Enlaces de datos para texto, imagen, visibilidad, estados, estilo y escena 3D. Variables persistentes. Colecciones + repetidores con filtros. Elegir destino tocando el lienzo y líneas de conexión visibles.
- **3D**: diez primitivas paramétricas, modelos GLB/GLTF, materiales, líquido con nivel, entornos de luz, cámara, giro con el dedo, seguir al cursor, poses con transición suave, calidad adaptable, pausa fuera de pantalla y alternativa sin WebGL.
- **Edición táctil**: en teléfono el lienzo ocupa la pantalla, las herramientas viven en una barra inferior, los paneles son hojas que se deslizan y una barra rápida actúa sobre la selección. Mantener pulsado arrastra un elemento.

## Demos (hechas solo con el editor)

`src/content/demos/` contiene tres sitios escritos con `build.ts`, que produce exactamente el mismo JSON que el editor. Las pruebas (`tests/content.test.ts`) verifican que solo usan tipos de nodo nativos, que no contienen scripts y que todas sus referencias existen.

- **Vitrea** (comercio): catálogo filtrable desde una colección, visor 3D enlazado a la pieza elegida, tallas que cambian el precio, bolsa persistente con cantidades, pedido de prueba y una pieza 3D fija que se mueve entre secciones.
- **Pulso** (agencia): titulares letra a letra, marquesina, nudo 3D, cursor con etiquetas, tarjetas con inclinación, tarjetas apiladas, acordeón, carrusel con snap, modal alimentado por colección, formulario.
- **Donde nace el agua** (editorial): barra de lectura, parallax por capas, capítulos fijados que cambian una variable, esfera 3D que se llena de agua según el capítulo, gráfico que crece con el scroll y texto que se enciende al leer.

## Límites conocidos

- **Publicación**: no hay servidor. "Exportar" genera un HTML autónomo y un `.redpoll.json`; el alojamiento corre por cuenta del usuario.
- **Recursos**: imágenes, videos y modelos se guardan dentro del proyecto como data URL (aviso a partir de 3 MB, límite de 12 MB por archivo).
- **Dependencias de red del sitio exportado**: three.js y las fuentes se cargan desde jsDelivr. Sin red, las escenas muestran su alternativa y el texto usa fuentes del sistema.
- **Editor de componentes**: el original se edita en una página temporal y se aplica con "Aplicar al componente"; las anulaciones por instancia cubren texto e imagen.
- **Línea de tiempo**: completa en pantallas anchas; en teléfono cada movimiento se ajusta desde su tarjeta.
- **Efecto "Leer con scroll"**: las palabras empiezan atenuadas a propósito; los lectores de pantalla reciben el texto completo.
- **Repositorio original**: no estaba disponible en esta sesión, así que REDPOLL se construyó desde cero y no se pudo consultar Graphify/CodeGraph. El mapa de módulos de arriba cumple esa función.
