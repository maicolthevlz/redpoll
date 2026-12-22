# REDPOLL

Estudio visual para construir sitios web con diseño, movimiento, interacción y 3D, sin código y sin IA.

## Probarlo

```bash
npm install
npm run dev        # editor en http://localhost:5173
npm test           # 100 pruebas (modelo, migraciones, CSS, demos, biblioteca, plantillas, guardado, sincronización e importación)
npm run build      # dist/index.html: la app entera en un solo archivo
```

Con `?qa` en la dirección se expone `window.__rp` (estado y modelo) para medir y automatizar; sin él no hay nada expuesto.

### Android

`android/` empaqueta `dist/index.html` en un WebView servido desde `https://appassets.androidplatform.net/`. Es el mismo origen que la versión QA anterior, así que el almacenamiento sobrevive a la actualización.

```bash
npm run build
cd android && ./gradlew assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
cd android && ./gradlew assembleRelease # release con R8; firmada solo si existen REDPOLL_KEYSTORE* (ver .env.example)
```

- `applicationId` `com.voran.redpoll.qa`, versión `0.2.1-qa` (código 3). El APK de QA va firmado con la clave de depuración. La compilación release minifica con R8 y lee la firma de publicación de las variables `REDPOLL_KEYSTORE`, `REDPOLL_KEYSTORE_PASSWORD`, `REDPOLL_KEY_ALIAS` y `REDPOLL_KEY_PASSWORD`; el keystore nunca va en el repositorio.
- **Exportar** guarda en `Descargas/Redpoll` mediante el puente `RedpollAndroid.saveFile`. En Android 10 o superior usa MediaStore; en Android 6 a 9 abre el diálogo de guardado del sistema. No pide permisos de almacenamiento.
- **Importar** y **Subir recursos** abren el selector de archivos del sistema.
- **Atrás** cierra diálogos, paneles y el modo prueba; luego sale del editor y vuelve a Inicio; desde Inicio sale de la app.
- **Guardado**: al pasar a segundo plano se guarda en el acto (`window.redpollFlush`).
- **Red**: solo https. Se usa para las fuentes y three.js de jsDelivr y para la sincronización opcional.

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

## Inicio

Cuatro pestañas:

- **Inicio**: retomar el último proyecto.
- **Plantillas**: siete sitios de negocio y tres interactivos, con miniaturas vivas y filtros por categoría.
- **Proyectos**: buscar, ordenar, renombrar, duplicar, exportar, borrar e importar.
- **Ajustes**: servidor, almacenamiento y conversión de proyectos antiguos.

Las plantillas de negocio (`src/content/templates.ts`) se arman con el kit de secciones (`src/content/kit.ts`): barra de anuncio, cabecera con menú móvil, portadas, logos, ventajas, cifras, carrusel, precios, opiniones, preguntas, contacto con formulario, banner y pie. Esas mismas secciones aparecen en la biblioteca del editor (Añadir › Secciones web). `tests/templates.test.ts` comprueba en cada plantilla los enlaces internos, que las anclas sean únicas, el contraste AA y los estilos móviles.

## Proyectos de REDPOLL Studio (versión anterior)

`src/model/legacy.ts` convierte los documentos `schemaVersion: 7` de la versión Angular. Conserva páginas, secciones, textos, botones, enlaces y tema; las imágenes quedan como marcadores.

Hay tres vías:

- **Importar** un `.json`, sea un documento suelto o un `sites.json` de la API.
- **Ajustes › Convertir** proyectos que ya están en el servidor.
- **Automática, una sola vez** (`src/app/carryover.ts`): al abrir la app se traen los proyectos que la versión anterior dejó en `localStorage['redpoll.site-documents.v7']` del mismo dispositivo. La clave original no se borra nunca.

`scripts/legacy-real-data.test.ts` repite la conversión sobre una copia real si `REDPOLL_LEGACY_FIXTURE` apunta a ella.

## Sincronización con la API .NET

Es opcional (Ajustes › Servidor). Usa la API de `redpoll` (`apps/api`):

- `PUT /api/sites/{id}` con `expectedVersion`.
- `GET /api/sites`.
- `DELETE /api/sites/{id}`.

Cada guardado local se sube 1,5 s después. Si otro dispositivo cambió el sitio, el servidor responde 409. En ese caso la versión del servidor se guarda como proyecto aparte, «(versión del servidor)», y la local se sube encima: ninguna de las dos se pierde. Se probó de punta a punta contra la API real con un almacén temporal (`qa/rp-sync-e2e.mjs` en el espacio de trabajo de QA). No hay un servidor público configurado: el valor por defecto es `http://localhost:5051` y la sincronización viene desactivada.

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

- **Publicación**: "Exportar" genera un HTML autónomo y un `.redpoll.json`; el alojamiento corre por cuenta del usuario. La API .NET solo sincroniza proyectos y no publica sitios.
- **Proyectos convertidos de la versión anterior**: las imágenes de la biblioteca antigua no viajan en el documento y quedan como marcadores para reemplazar.
- **Recursos**: imágenes, videos y modelos se guardan dentro del proyecto como data URL (aviso a partir de 3 MB, límite de 12 MB por archivo).
- **Seguridad del contenido**: lienzo, vista previa y miniaturas son iframes con `sandbox="allow-scripts"` (origen opaco: no ven los demás proyectos). El SVG se limpia con DOMPurify y los enlaces solo admiten http, https, mailto, tel y rutas relativas, al pintar y al importar, sincronizar o convertir. El sitio exportado lleva una CSP en `<meta>` que solo permite sus propios scripts (por hash) y jsDelivr, y no acepta mensajes de otras ventanas. Una CSP en `<meta>` no puede fijar `frame-ancestors`: si no quieres que otros sitios enmarquen el tuyo, añade en el hosting la cabecera `Content-Security-Policy: frame-ancestors 'self'`. En la vista previa los enlaces que abren pestaña nueva no se abren (el sandbox no permite ventanas emergentes); en el sitio exportado sí.
- **Registro de errores**: Ajustes › Registro de errores guarda los últimos 50 fallos en este dispositivo, sin contenido de proyectos, y permite descargarlo.
- **Dependencias de red del sitio exportado**: three.js y las fuentes se cargan desde jsDelivr. Sin red, las escenas muestran su alternativa y el texto usa fuentes del sistema.
- **Editor de componentes**: el original se edita en una página temporal y se aplica con "Aplicar al componente"; las anulaciones por instancia cubren texto e imagen.
- **Línea de tiempo**: completa en pantallas anchas; en teléfono cada movimiento se ajusta desde su tarjeta.
- **Efecto "Leer con scroll"**: las palabras empiezan atenuadas a propósito; los lectores de pantalla reciben el texto completo.
- **Repositorio original**: no estaba disponible en esta sesión, así que REDPOLL se construyó desde cero y no se pudo consultar Graphify/CodeGraph. El mapa de módulos de arriba cumple esa función.

## Rendimiento del lienzo

La prueba es Pulso ×7: 1212 nodos y 30 cambios de estilo seguidos, en Chromium headless. Se mide desde el cambio hasta la confirmación `rendered` del lienzo.

| Versión | Mediana | p95 |
|---|---|---|
| Antes | 356 ms | 550 ms |
| Ahora | 68–73 ms | 80–84 ms |

Qué lo hizo posible:

- **Reestilado sin reconstruir el DOM** cuando un cambio es solo de estilo (`Engine.restyle`).
- **Capas con filas memorizadas** y lista plana.
- **Reutilización de los nodos que no cambiaron** entre versiones del historial.
