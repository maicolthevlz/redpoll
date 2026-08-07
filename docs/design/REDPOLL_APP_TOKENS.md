# REDPOLL — Sistema visual de la aplicación

Este documento describe el lenguaje visual del chrome de REDPOLL. Los estilos de las plantillas y del lienzo pertenecen al sitio del usuario y no deben tomar estos colores como tema propio.

## Identidad

- REDPOLL usa rojo para marca, firma y acciones de alto reconocimiento.
- Azul/violeta indica selección, foco, filtro activo e interacción.
- Las superficies de la aplicación son neutras y claras para no competir con el sitio diseñado.
- Los objetivos táctiles tienen un mínimo de 48 px y los controles muestran foco visible.

## Tokens

La fuente ejecutable de los tokens está en `apps/studio/src/styles/_tokens-app.scss`.

| Grupo | Tokens principales | Uso |
| --- | --- | --- |
| Marca | `--rp-brand-50` a `--rp-brand-700` | Marca, énfasis y momentos de creación |
| Interacción | `--rp-accent-50` a `--rp-accent-700` | Selección, navegación activa y foco |
| Superficies | `--rp-surface-canvas`, `base`, `raised`, `subtle`, `inverse` | Jerarquía de fondos y tarjetas |
| Texto | `--rp-text-strong`, `default`, `muted`, `on-color` | Contraste semántico |
| Estados | `--rp-success`, `warning`, `danger` y variantes suaves | Guardado, avisos y errores |
| Tipografía | `--rp-font-sans`, `--rp-font-display`, `--rp-text-*` | Texto funcional y titulares |
| Espaciado | `--rp-space-1` a `--rp-space-16`, `--rp-touch-min` | Ritmo y accesibilidad táctil |
| Forma | `--rp-radius-sm` a `xl`, `--rp-radius-pill` | Controles, tarjetas y overlays |
| Profundidad | `--rp-shadow-sm`, `md`, `lg` | Elevación discreta |
| Interacción | `--rp-focus-ring`, `--rp-transition-fast` | Foco y respuesta inmediata |

## Separación entre aplicación y sitio

Las vistas Inicio, Plantillas, Sitios y Crear sitio consumen tokens `--rp-*`. Los previews reciben variables `--preview-*` derivadas de `TemplateDefinition.theme`; de este modo el rojo de marca o el violeta de selección no alteran la paleta del sitio del usuario.
