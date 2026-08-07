# REDPOLL — Ruta de calidad visual e inmersión

Estado: en ejecución  
Plantilla insignia: **Fuego y Sal**  
Regla de trabajo: un bloque visual activo a la vez; cada bloque termina con capturas reales antes de iniciar el siguiente.

## Objetivo

Llevar REDPOLL desde un editor funcional de bloques genéricos hasta un constructor capaz de abrir una plantilla que ya se perciba terminada, viva y profesional. La referencia de calidad no es solo el chrome del editor: es la combinación de un sitio dirigido artísticamente, un renderer fiel y controles que aparecen únicamente cuando aportan valor.

La primera prueba será Fuego y Sal. No se ampliará el resto del catálogo hasta que su primer viewport y sus secciones principales alcancen el nivel visual acordado en móvil, tablet y escritorio.

## Principios no negociables

1. Editor, preview y salida final usan el mismo renderer del sitio.
2. Las plantillas definen composición, contenido y medios; no solo una paleta.
3. Los estados iniciales se ven terminados y utilizan imágenes reales, nunca relleno genérico.
4. La personalización es guiada mediante variantes de alta calidad antes que mediante controles técnicos ilimitados.
5. Las guías de selección y DnD permanecen invisibles en reposo.
6. Cada sección tiene una intención responsive explícita en 390, 768 y 1440 px.
7. Una entrega visual no se aprueba únicamente porque compile: necesita evidencia de navegador y comparación contra la referencia.

## Ruta de ejecución

### V0 — Barra de calidad y baseline

Propósito: establecer una verdad visual medible antes de cambiar el renderer.

Entregables:

- Capturas del estado actual de Fuego y Sal en 390, 768 y 1440 px.
- Matriz de evaluación: composición, medios, tipografía, profundidad, ritmo, chrome y respuesta táctil.
- Inventario de restricciones reales del modelo, renderer y preview.
- Escena de navegador reproducible para comparar antes/después.

Criterio de salida:

- Existe un baseline repetible y cada diferencia frente a la referencia está clasificada por causa, no solo por apariencia.

### V1 — Corte vertical insignia: Navbar + Hero de Fuego y Sal

Propósito: demostrar calidad visual real en el primer viewport antes de generalizar arquitectura.

Entregables:

- Navbar gastronómica responsive.
- Hero editorial con fotografía real, máscara visual, decoración, sello, prueba social y dos CTA.
- Pareja tipográfica y escala responsive propias de la plantilla.
- Recursos del ContentPack almacenados y servidos de forma estable.
- Selección y edición de sus contenidos sin degradar la composición.

Criterios de salida:

- El viewport móvil transmite la misma jerarquía, riqueza y profundidad que la referencia.
- No hay placeholders visibles.
- La imagen mantiene foco y composición en los tres anchos.
- Todo texto principal, imagen y CTA siguen siendo editables.
- Reposo, selección y arrastre son visualmente distintos.

### V2 — Renderer único del sitio

Propósito: convertir el corte vertical en una arquitectura reutilizable.

Entregables:

- `SiteRenderer` compartido por canvas, preview y futura salida publicada.
- Renderer de secciones basado en variantes tipadas.
- Capa de adornos del editor separada del contenido del sitio.
- Eliminación del preview paralelo que simula diseños con otro HTML.
- Pruebas que garanticen que preview y canvas producen la misma estructura visual.

Criterios de salida:

- La misma instancia de sitio se ve igual en preview y editor, salvo selección, guías y controles.
- `EditorPage` deja de contener el switch principal de presentación de bloques.

### V3 — Modelo visual y personalización guiada

Propósito: representar diseños ricos sin exponer CSS al usuario.

Contratos previstos:

- Variante y layout de sección.
- Tokens tipográficos por rol.
- Fondo sólido, gradiente, imagen y overlay.
- Grid, columnas, proporciones, ancho máximo y alineación.
- Espaciado responsive.
- Decoraciones controladas: glow, shape, texture, badge y divider.
- Estilos de imagen, máscara y punto focal.

Controles del editor:

- Cambiar variante de sección.
- Reemplazar imagen y ajustar punto focal.
- Cambiar paleta y pareja tipográfica.
- Elegir densidad, contraste y tratamiento de botones.
- Acceso secundario a opciones avanzadas.

Criterio de salida:

- El usuario puede personalizar Fuego y Sal de forma visible sin romper su composición.

### V4 — Fuego y Sal completa

Propósito: entregar una plantilla profesional de extremo a extremo.

Secciones:

- Navbar.
- Hero.
- Beneficios o propuesta de valor.
- Menú destacado con fotografías, categorías y precios.
- Historia o experiencia del restaurante.
- Galería.
- Testimonios.
- Reservas o CTA.
- Contacto.
- Footer.

Criterios de salida:

- La plantilla abre con contenido, imágenes e identidad coherentes.
- Todas las secciones funcionan en 390, 768 y 1440 px.
- No existen textos de relleno compartidos entre tarjetas.
- El resultado se percibe publicable antes de que el usuario modifique nada.

### V5 — Chrome premium del editor

Propósito: hacer que las herramientas acompañen al sitio sin competir con él.

Entregables:

- Sistema SVG coherente para navegación, edición, medios y DnD.
- Barra superior con jerarquía y estados de guardado refinados.
- Bottom sheet con previews visuales reales y densidad progresiva.
- Toolbar contextual compacta y adaptada al tipo de selección.
- Zonas magnéticas visibles solo durante arrastre.
- Estados hover, active, focus, loading, success y error consistentes.
- Movimiento reducido cuando el sistema lo solicite.

Criterio de salida:

- Sin selección, el sitio es el protagonista absoluto.
- La interfaz se entiende sin caracteres Unicode ambiguos ni controles simultáneos innecesarios.

### V6 — Familia de plantillas

Propósito: demostrar que el sistema visual admite direcciones de arte realmente diferentes.

Orden:

1. Luna Atelier — boutique editorial.
2. Nimbo — SaaS luminoso y tecnológico.
3. RUIDO — estudio creativo brutalista.

Cada plantilla tendrá variantes, pareja tipográfica, ContentPack, recursos gráficos y composición propias. No será una recolorización de Fuego y Sal.

Criterio de salida:

- Una captura sin marca permite distinguir inmediatamente la categoría y personalidad de cada plantilla.

### V7 — Movimiento, rendimiento y regresión visual

Propósito: cerrar la sensación de producto y protegerla contra regresiones.

Entregables:

- Microinteracciones de selección, inserción, panel y guardado.
- Carga progresiva de imágenes sin saltos de layout.
- Presupuesto de rendimiento para el primer viewport.
- Capturas automáticas por plantilla y dispositivo.
- Comparación visual contra baselines aprobados.
- Recorrido automatizado de crear, personalizar, guardar y recargar.

Criterio de salida:

- Builds y pruebas verdes, regresión visual controlada y navegación táctil fluida.

## Orden técnico previsto

```text
Theme + visual contracts
        ↓
Template + ContentPack
        ↓
Shared SiteRenderer
        ↓
Section variants
        ↓
Editor adornments
        ↓
Preview / canvas / output
```

Antes de cada bloque se consultará CodeGraph para revisar dependencias y efectos colaterales. Después de V2 y de cualquier cambio estructural posterior se actualizará CodeGraph.

## Puerta de aprobación por bloque

Cada bloque debe entregar:

1. Build del modelo compartido y frontend.
2. Pruebas unitarias relacionadas.
3. Capturas reales en 390, 768 y 1440 px.
4. Comparación concreta con la referencia.
5. Lista honesta de diferencias pendientes.
6. Confirmación de persistencia después de recargar cuando el bloque cambie datos editables.

## Estado de ejecución

- V0 — Barra de calidad y baseline: **completado**.
- V1 — Navbar + Hero de Fuego y Sal: **completado**. ContentPack tipado y derivadas reales en [BLOQUE-04-V1B](BLOQUE-04-V1B-CONTENTPACK.md).
- V2 — Renderer único del sitio: **completado**. Ver [BLOQUE-04-V2](BLOQUE-04-V2-RENDERER-Y-VARIANTES.md).
- V3 — Modelo visual y personalización guiada: **parcial**. El contrato tipado de variantes existe; faltan los controles del editor para cambiar variante, paleta y densidad.
- V4 — Fuego y Sal completa: **parcial**. Ver [BLOQUE-04-V4A](BLOQUE-04-V4A-SECCIONES-POSTERIORES.md).

Las nueve secciones de Fuego y Sal ya son composiciones dirigidas: ninguna cae en el aspecto de reserva. Beneficios lleva iconografía, `about` es la pausa oscura del recorrido con sus cifras, y el footer cierra con enlaces, datos prácticos y acción, los tres con intención responsive explícita en 390, 768 y 1440 px.

Lo que falta de V4 no es código sino medios: Menú con fotografías de plato, Galería y avatares de testimonios esperan masters en el ContentPack. El resto del camino —derivadas, slots y colocación— ya existe desde V1B.
