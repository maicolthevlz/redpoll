# REDPOLL — Product Brief

## Estado del documento

- Etapa: definición del producto.
- Estado: propuesta para revisión de Michael y ChatGPT.
- Producto: REDPOLL.
- Promesa: **Diseña sitios web.**
- Lema: **Diseña aquí. Publica donde quieras.**

Este documento define el problema y la dirección del producto. No autoriza arquitectura, implementación ni ampliaciones del MVP.

## Visión

REDPOLL permite que una persona sin conocimientos técnicos construya y exporte un sitio web mediante una experiencia visual basada en páginas, secciones y bloques. La interacción debe sentirse familiar para quien haya usado una herramienta de presentaciones o diseño por plantillas: elegir, añadir, editar, ordenar, revisar y exportar.

REDPOLL no busca enseñar desarrollo web ni exponer sus detalles. HTML, CSS, infraestructura, hosting, dominios y reglas responsive son responsabilidades del producto, no del usuario.

## Problema que resuelve

Crear un sitio web sencillo suele obligar a una persona no técnica a elegir entre tres alternativas deficientes para su necesidad:

1. Herramientas potentes que exponen conceptos de desarrollo y diseño profesional.
2. Sistemas de gestión de contenido que mezclan edición, publicación, plugins, temas y administración.
3. Dependencia de una persona desarrolladora incluso para cambios básicos de contenido y estructura.

Como resultado, el usuario invierte tiempo aprendiendo vocabulario técnico, teme romper el resultado responsive, queda atado a una plataforma de publicación o abandona la tarea.

REDPOLL resuelve este problema limitando deliberadamente las decisiones disponibles y ofreciendo un camino guiado desde un sitio vacío hasta un paquete exportable.

## Público objetivo

### Público principal

- Emprendedores y pequeños negocios que necesitan un sitio informativo.
- Profesionales independientes que quieren presentar servicios, portafolio o información de contacto.
- Equipos pequeños de marketing o comunicación sin una persona desarrolladora disponible.
- Creadores y organizaciones que valoran la portabilidad del sitio.

### Características del usuario objetivo

- Sabe redactar contenido y elegir imágenes, pero no necesita conocer HTML o CSS.
- Entiende páginas, secciones y elementos visuales por analogía con presentaciones.
- Quiere obtener un resultado correcto rápidamente y conservar la posibilidad de publicarlo donde prefiera.
- Prefiere opciones curadas y predecibles a controles técnicos exhaustivos.

### No es el público prioritario del MVP

- Desarrolladores que buscan control directo del código.
- Diseñadores que requieren un lienzo libre o precisión vectorial.
- Equipos que necesitan un CMS, comercio electrónico, colaboración simultánea o infraestructura administrada.

## Propuesta de valor

REDPOLL combina tres beneficios:

1. **Simplicidad visual:** el sitio se construye con bloques y secciones reconocibles.
2. **Resultado adaptable:** el usuario revisa escritorio, tablet y móvil sin diseñar tres sitios independientes.
3. **Portabilidad:** el resultado puede exportarse para publicarlo fuera de REDPOLL.

La propuesta de valor resumida es: una persona no técnica puede crear un sitio multipágina, comprobar cómo responde en distintos dispositivos y obtener un resultado exportable sin aprender desarrollo web.

## Principios de experiencia

### 1. Hablar el idioma del usuario

La interfaz utiliza términos como página, sección, título, texto, imagen, botón, columnas, vista previa y exportar. No expone DOM, selectores, unidades CSS, breakpoints, rutas de despliegue ni configuraciones de servidor.

### 2. Estructura antes que libertad total

El contenido vive dentro de una jerarquía comprensible: sitio, página, sección y bloque. No hay posicionamiento absoluto ni lienzo infinito.

### 3. Opciones curadas

Las propiedades se presentan como elecciones con límites claros —por ejemplo, alineación o espaciado mediante opciones— y no como edición irrestricta de estilos.

### 4. Resultado visible e inmediato

Una acción de edición debe reflejarse en el lienzo sin exigir compilación, publicación o conocimientos técnicos.

### 5. Responsive como revisión, no como programación

Escritorio, tablet y móvil son modos para comprobar el mismo contenido adaptable. El usuario no mantiene tres versiones independientes del sitio.

### 6. Acciones seguras y reversibles

Las operaciones que puedan eliminar contenido requieren prevención de errores y confirmación cuando corresponda. Reordenar o cambiar de vista no debe perder datos.

### 7. Progresión clara

La experiencia siempre debe hacer evidente el siguiente paso razonable: crear, añadir, editar, revisar, previsualizar, guardar o exportar.

### 8. Portabilidad honesta

La exportación debe producir un resultado utilizable fuera de REDPOLL y explicar claramente qué incluye. No debe sugerir que REDPOLL publica, aloja o administra dominios durante el MVP.

## Posicionamiento y diferencias

| Referente | Qué prioriza | Diferencia de REDPOLL |
| --- | --- | --- |
| Webflow | Control visual cercano a HTML/CSS y flujos profesionales | REDPOLL reduce controles, usa estructura guiada y oculta conceptos de desarrollo. |
| WordPress | Gestión de contenido, temas, plugins y publicación | REDPOLL no es un CMS ni un ecosistema de plugins; se centra en construir y exportar. |
| Figma | Diseño libre de interfaces y colaboración sobre un lienzo | REDPOLL produce sitios estructurados y responsive; no ofrece dibujo libre ni posicionamiento absoluto. |
| Editores técnicos | Control directo de código, archivos y configuración | REDPOLL no requiere editar código ni entender la infraestructura del sitio. |

REDPOLL no compite por tener más controles. Compite por reducir la distancia entre una idea de sitio y un resultado exportable correcto.

## Métricas iniciales de éxito

Estas métricas deben medirse en pruebas de usabilidad y en la suite de aceptación del MVP. La analítica avanzada del producto permanece fuera de alcance.

| Métrica | Objetivo inicial |
| --- | --- |
| Finalización del flujo principal | Al menos 80 % de participantes objetivo crea un sitio de dos páginas, añade contenido, revisa móvil y exporta sin ayuda humana. |
| Tiempo hasta primera vista previa útil | Mediana inferior a 15 minutos desde “Crear sitio” hasta una vista previa con contenido editado. |
| Tiempo hasta primera exportación | Mediana inferior a 30 minutos en una prueba guiada por objetivo, no por pasos. |
| Éxito por tarea esencial | Al menos 90 % en crear página, añadir bloque, editar, reordenar, guardar y cambiar de dispositivo. |
| Integridad del guardado | 100 % de los casos automatizados recupera la última versión confirmada sin pérdida ni cambio de orden. |
| Fidelidad de exportación | 100 % de los escenarios de aceptación conserva páginas, contenido, navegación, orden e imágenes compatibles. |
| Comprensión del modelo | Al menos 80 % de participantes explica correctamente la relación página → sección → bloque después de usar el editor. |
| Satisfacción inicial | Puntuación SUS igual o superior a 75 en la ronda de validación del MVP. |

Los valores son umbrales propuestos y requieren aprobación antes de convertirse en compromisos de lanzamiento.

## Riesgos principales

### Expansión de alcance

Intentar cubrir CMS, hosting, comercio, colaboración o diseño libre impediría validar la promesa principal. Mitigación: cualquier función nueva debe compararse con `MVP.md` y `OUT-OF-SCOPE.md`.

### Complejidad escondida, pero no eliminada

Ocultar HTML y responsive no elimina la dificultad de producir resultados correctos. Mitigación: usar bloques con reglas y propiedades limitadas en lugar de estilos arbitrarios.

### Diferencia entre editor, vista previa y exportación

Si un mismo sitio se ve distinto en esas tres superficies, se pierde la confianza. Mitigación: tratarlas como representaciones del mismo modelo y exigir pruebas de paridad.

### Expectativas de publicación

El lema puede hacer pensar que REDPOLL publica o aloja. Mitigación: comunicar que el MVP exporta y que la publicación ocurre fuera del producto.

### Portabilidad incompleta

Una exportación que dependa de servicios privados de REDPOLL contradiría la propuesta de valor. Mitigación: definir y probar un paquete autocontenido dentro de los límites aprobados.

### Modelo de contenido prematuro

Un modelo demasiado flexible puede convertir el editor en una herramienta técnica; uno demasiado rígido puede impedir sitios útiles. Mitigación: validar primero el flujo vertical y evolucionar mediante versiones explícitas del modelo.

### Accesibilidad y semántica

La simplicidad visual no garantiza un sitio comprensible o navegable. Mitigación: que los bloques produzcan estructura semántica por defecto y soliciten datos necesarios, como texto alternativo para imágenes informativas.

### Estado previo del repositorio

El repositorio ya contiene scaffolding y código de una aplicación Angular y un paquete TypeScript, aunque esta etapa se define como previa al desarrollo. Mitigación: no modificar ni asumir válida esa base hasta que Michael y ChatGPT decidan si se conserva, migra o reemplaza.

## Criterio rector

Ante una decisión ambigua, se elige la opción que permita a una persona no técnica completar el flujo principal con menos conceptos, menos estados inesperados y mayor confianza en el resultado exportado.
