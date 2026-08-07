# REDPOLL — Fuera de alcance del MVP

## Propósito

Este registro protege la validación de la promesa principal de REDPOLL. “Fuera de alcance” significa que la función no se diseña ni se implementa durante el MVP, aunque pueda reconsiderarse en una etapa posterior mediante una decisión explícita de producto.

No estar aquí no incorpora automáticamente una función al MVP: `MVP.md` es la lista positiva y cerrada del alcance.

## Diseño y edición

### Lienzo infinito y posicionamiento absoluto

Se posponen porque rompen el modelo estructurado, exigen conocimientos de composición responsive y acercan el producto a Figma o a un editor técnico.

### Edición directa de HTML, CSS o JavaScript

Se pospone porque contradice el público no técnico, aumenta el riesgo de resultados inválidos y dificulta garantizar la paridad entre editor, preview y exportación.

### CSS personalizado, clases, selectores y breakpoints editables

Se posponen para que responsive sea una responsabilidad automática de los bloques y no un lenguaje que el usuario deba aprender.

### Diseño independiente por dispositivo

Se pospone porque crearía tres versiones del mismo sitio y aumentaría el riesgo de divergencia. Escritorio, tablet y móvil son modos de revisión del mismo contenido.

### Animaciones, efectos avanzados y video de fondo

Se posponen porque no son necesarios para validar creación, estructura, persistencia y exportación.

### Componentes, bloques o plantillas creados por el usuario

Se posponen hasta validar la biblioteca curada y el modelo de datos inicial.

### Diseño vectorial y edición de imágenes

Se posponen porque REDPOLL compone sitios; no sustituye una herramienta de ilustración o retoque.

### Historial completo, ramas y control de versiones visual

Se posponen por su complejidad de producto y persistencia. El MVP solo exige guardado confiable; deshacer/rehacer no se presume incluido mientras no se apruebe explícitamente.

## Contenido y datos

### CMS avanzado

No habrá colecciones, tipos de contenido dinámicos, relaciones editoriales, taxonomías, programación de publicaciones ni edición masiva. Se pospone porque el MVP edita páginas estáticas.

### Blog y contenido dinámico

Se posponen al depender de funciones de CMS, plantillas repetibles y publicación que no son necesarias para el flujo principal.

### Formularios con recepción de datos

Se posponen porque requieren procesamiento, almacenamiento, correo, protección contra abuso y políticas de datos. Un botón puede enlazar, pero no procesa envíos.

### Búsqueda interna del sitio

Se pospone porque requiere indexación y comportamiento adicional en la exportación.

### Multidioma

Se pospone porque multiplica estados de contenido, navegación y reglas de exportación.

### Importación de sitios existentes

Se pospone porque traducir HTML o plataformas externas al modelo estructurado es un problema independiente y de alto riesgo.

### Fuentes, iconos y bancos de recursos externos integrados

Se posponen hasta definir licencias, privacidad, disponibilidad offline y tratamiento de recursos en la exportación.

## Comercio y transacciones

### Ecommerce completo

No habrá catálogo, carrito, inventario, variantes, impuestos, envíos, pedidos ni checkout. Se pospone porque introduce un dominio transaccional completo y requisitos de seguridad.

### Pagos y suscripciones de los sitios creados

Se posponen junto con ecommerce. La eventual facturación de REDPOLL tampoco forma parte de la validación funcional del editor en esta etapa.

### Reservas y membresías

Se posponen porque requieren usuarios finales, reglas de negocio, notificaciones y almacenamiento dinámico.

## Colaboración y ecosistema

### Colaboración en tiempo real

No habrá cursores simultáneos, presencia, comentarios ni resolución de conflictos. Se pospone por su complejidad técnica y de experiencia.

### Equipos, roles y permisos avanzados

Se posponen hasta validar el uso individual del editor. La decisión sobre autenticación básica para guardar sigue pendiente y no autoriza gestión de equipos.

### Compartir para revisión y comentarios

Se pospone; preview es para el usuario actual y no implica enlaces públicos colaborativos.

### Marketplace

No habrá compra, venta ni distribución comunitaria de bloques o plantillas. Se pospone hasta tener un formato de extensión estable y una base de usuarios validada.

### Plugins e integraciones de terceros

Se posponen porque amplían superficie de seguridad, soporte y compatibilidad antes de estabilizar el núcleo.

### API pública y webhooks

Se posponen hasta que el modelo y los casos de integración estén validados.

## Inteligencia artificial y automatización

### Generación automática de sitios o contenido mediante IA

Se pospone porque la hipótesis del MVP es la edición visual estructurada, no la generación. También introduciría costos, revisión de contenido y nuevas expectativas.

### Recomendaciones automáticas y asistentes de diseño

Se posponen para evaluar primero si el flujo manual curado es comprensible.

### Importación automática desde una descripción o URL

Se pospone por depender de generación, extracción y validación fuera del núcleo.

## Publicación e infraestructura

### Hosting propio

REDPOLL no alojará los sitios del usuario durante el MVP. Se pospone porque operación, disponibilidad, seguridad y soporte de producción constituyen otro producto.

### Publicación con un clic

Se pospone hasta elegir destinos e integraciones. El MVP termina al producir una exportación descargable.

### Compra, registro o administración de dominios

Se posponen porque requieren proveedores, facturación, DNS, soporte y responsabilidad operativa.

### Certificados TLS, CDN y correo

Se posponen con el hosting; no son parte del constructor y exportador inicial.

### Supabase como producto o configuración de infraestructura

No se configurará Supabase en el MVP documental ni se asume como decisión de arquitectura. La persistencia se decidirá por separado.

## Analítica, optimización y operación

### Analítica compleja

No habrá paneles de visitas, funnels, eventos configurables ni integración de seguimiento para los sitios exportados. Las métricas iniciales se obtendrán mediante pruebas de usabilidad y automatización de aceptación.

### SEO avanzado

Se posponen auditorías, datos estructurados configurables, redirecciones, sitemap avanzado y herramientas de posicionamiento. Una salida semántica básica no convierte el MVP en una suite SEO.

### Pruebas A/B y personalización

Se posponen porque requieren segmentación, analítica y publicación dinámica.

### Consentimiento de cookies y gestión legal automatizada

Se posponen porque dependen del uso real y de servicios incorporados por cada sitio. REDPOLL no ofrecerá asesoría legal.

### Monitoreo de sitios publicados

Se pospone al no existir hosting o publicación gestionada.

## Alcance técnico excluido en esta etapa documental

Durante esta tarea no se hará lo siguiente:

- crear o modificar código de frontend, backend o paquetes compartidos;
- generar scaffolding;
- instalar o actualizar dependencias;
- configurar Angular, .NET, PostgreSQL, Supabase o una base de datos;
- diseñar microservicios;
- generar Graphify/CodeGraph;
- ejecutar migraciones o desplegar infraestructura.

## Regla para reconsiderar un elemento

Un elemento fuera de alcance solo puede entrar en una etapa futura si:

1. resuelve una necesidad validada;
2. tiene criterios de aceptación propios;
3. declara su impacto en el modelo, editor, preview, guardado y exportación;
4. no compromete la promesa de simplicidad;
5. cuenta con aprobación expresa del Product Owner.
