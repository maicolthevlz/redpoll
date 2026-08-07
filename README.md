# REDPOLL

> Tu sitio, a tu manera.

REDPOLL es un editor visual local para crear una página a partir de una plantilla, arrastrar secciones y componentes, editar contenido y estilo, revisar el resultado en tres anchos y conservarlo en el navegador. La Etapa 3 prioriza una experiencia directa tipo editor de presentaciones; todavía no publica, exporta ni guarda en backend.

## Qué incluye la Etapa 3

- Inicio con sitios existentes, estado vacío, acción **Crear sitio** y galería visual de ocho familias.
- Creación en dos decisiones: nombre y plantilla.
- Plantillas Glassmorphism, Claymorphism, Minimalismo, Maximalismo, Brutalismo, Liquid Glass, Bento y UI espacial.
- Editor con barra superior, biblioteca izquierda, lienzo central y propiedades derechas.
- Diez secciones predefinidas y quince componentes sobre un único modelo compartido.
- Angular CDK para arrastrar secciones al lienzo, componentes a una sección y reordenar elementos en la misma sección.
- Alternativas accesibles de añadir, subir, bajar y eliminar.
- Propiedades de contenido, estilo y diseño sin exponer CSS, HTML ni media queries.
- Tema global con colores, tipografía, radios, botones, sombras y espaciado.
- Vistas de 1440, 768 y 390 px desde la misma fuente de contenido.
- Guardado local observable con estados `Guardando…`, `Guardado` y `Error al guardar`.
- API ASP.NET Core limitada a `GET /api/health`.

## Estructura

```text
Redpoll/
├─ apps/
│  ├─ studio/                  Angular 21, editor y persistencia local
│  └─ api/                     ASP.NET Core 10 y pruebas xUnit
├─ packages/
│  └─ site-model/              Contratos compartidos schema v2
├─ graphify-out/               CodeGraph, reporte y visualización
├─ ACCEPTANCE-CRITERIA.md
├─ DECISIONS.md
├─ KNOWN-ISSUES.md
├─ CHANGELOG.md
└─ VERSIONS.md
```

## Requisitos e instalación

- Node.js 24.x y npm 11.x.
- .NET SDK 10.0.302 o un parche compatible 10.0.x.
- En PowerShell usa `npm.cmd` si la política bloquea `npm.ps1`.

```powershell
npm.cmd --prefix packages/site-model install
npm.cmd --prefix apps/studio install
dotnet restore apps/api/Redpoll.Api.csproj
dotnet restore apps/api/tests/Redpoll.Api.Tests/Redpoll.Api.Tests.csproj
```

## Ejecutar localmente

API en `http://localhost:5051`:

```powershell
dotnet run --project apps/api/Redpoll.Api.csproj --launch-profile http
```

Studio en un puerto distinto de 4200, recomendado `http://localhost:4310`:

```powershell
npm.cmd --prefix apps/studio start -- --port 4310
```

Para servir la build de producción sin watcher:

```powershell
npm.cmd --prefix apps/studio run build
$env:REDPOLL_STUDIO_PORT = '4310'
npm.cmd --prefix apps/studio run serve:dist
```

## Compilar y probar

```powershell
npm.cmd --prefix packages/site-model test
npm.cmd --prefix apps/studio run build
npm.cmd --prefix apps/studio test -- --watch=false
dotnet build apps/api/Redpoll.Api.csproj --configuration Release
dotnet test apps/api/tests/Redpoll.Api.Tests/Redpoll.Api.Tests.csproj --configuration Release
Invoke-RestMethod http://localhost:5051/api/health
```

La verificación de esta etapa aprobó 2 pruebas del modelo, 9 del frontend, 1 del backend y un recorrido real de navegador de 13 pasos. La evidencia queda en `apps/studio/test-results/`.

## Smoke test de navegador

Con Studio en 4310 y la API en 5051, inicia Chrome o Edge con DevTools Protocol en 9222 y ejecuta:

```powershell
$env:REDPOLL_STUDIO_URL = 'http://localhost:4310'
npm.cmd --prefix apps/studio run test:browser
```

El recorrido crea un sitio Bento, arrastra una sección, arrastra un componente, reordena un elemento por drag, edita contenido, cambia un color global, guarda, alterna 1440/768/390, abre la vista previa y comprueba la persistencia tras recargar.

## Límites deliberados

No hay hosting, dominios, publicación, exportación, autenticación, backend de persistencia, subida de imágenes, Supabase, ecommerce, CMS, colaboración, IA, plugins, HTML/CSS libre ni posicionamiento absoluto. Consulta [KNOWN-ISSUES.md](KNOWN-ISSUES.md).
