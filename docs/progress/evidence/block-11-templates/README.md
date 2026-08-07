# Evidencia — BLOQUE 11: biblioteca de 36 plantillas

Selección estable y representativa del recorrido de verificación del bloque 11.
No es la salida automática completa: son catorce capturas elegidas a mano para
que el bloque quede documentado sin versionar artefactos regenerables.

- **Commit base:** `02f3e03` — *chore: establish Redpoll baseline through template block*
- **Etiqueta:** `block-11-structural-complete`
- **Capturado el:** 6 de agosto de 2026, sobre `apps/studio` compilado en modo desarrollo.

## Qué contiene

| Archivo | Qué demuestra |
| --- | --- |
| `01-gallery-desktop.webp` | Galería con las 36 plantillas, nueve categorías, búsqueda, filtros y orden |
| `02-restaurante-brasa-y-sal-desktop.webp` | Restaurante · Brasa y Sal |
| `03-boutique-ambar-desktop.webp` | Boutique · Ámbar Perfumes (modo oscuro) |
| `04-estudio-creativo-forma-desktop.webp` | Estudio creativo · Forma Estudio |
| `05-producto-digital-cauce-desktop.webp` | Producto digital · Cauce |
| `06-portafolio-ferran-desktop.webp` | Portafolio · Ferrán Arquitectura |
| `07-agencia-norte-desktop.webp` | Agencia · Norte |
| `08-editorial-marea-desktop.webp` | Editorial · Marea |
| `09-bienestar-termas-desktop.webp` | Bienestar · Termas de Ordal (modo oscuro) |
| `10-evento-sonora-desktop.webp` | Evento · Sonora (modo oscuro) |
| `11-editorial-marea-tablet.webp` | Vista previa en tablet |
| `12-evento-sonora-mobile.webp` | Vista previa en móvil |
| `13-editor-desktop.webp` | Editor con un sitio creado desde una plantilla, en escritorio |
| `14-editor-mobile.webp` | El mismo sitio en el editor, en móvil |

Las nueve categorías están cubiertas (`02`–`10`), y los tres anchos aparecen en
vista previa (`02`–`10` escritorio, `11` tablet, `12` móvil) y en el editor
(`13` escritorio, `14` móvil).

Todas son WebP con calidad 78, entre 12 y 54 kB. La carpeta entera pesa unos
500 kB.

## Cómo regenerar la evidencia completa

```bash
# 1. Compilar y servir el estudio
cd apps/studio
npm run build
REDPOLL_STUDIO_PORT=4310 node scripts/serve-dist.mjs

# 2. Chrome con depuración remota, en otra terminal
chrome --headless=new --remote-debugging-port=9222 --disable-gpu \
       --window-size=1440,900 http://localhost:4310/

# 3. Recorrido completo: 14 comprobaciones y su salida automática
REDPOLL_STUDIO_URL=http://localhost:4310 npm run test:templates
```

La salida completa se escribe en `apps/studio/test-results/plantillas/`, que
**sigue ignorado deliberadamente** por `.gitignore`: es un artefacto regenerable
y no debe crecer dentro del historial. Esta carpeta es la excepción curada, y se
actualiza a mano sólo cuando el bloque cambia de forma visible.

## Nota sobre dos contrastes pendientes

Se ven en `02` (la barra de aviso superior) y en `12` (el botón «Abonos»): en las
plantillas cuyo `primary` es muy claro, `--site-on-primary` resuelve a un tono
casi idéntico al fondo y el texto queda ilegible. Es un defecto del cálculo de
color sobre superficie primaria, no de las plantillas, y queda anotado para el
bloque siguiente. Las capturas se conservan tal cual, sin retocar, porque su
función es documentar el estado real.
