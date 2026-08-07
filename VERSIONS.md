# REDPOLL — Versiones verificadas

Fecha de verificación: **2026-08-01**. Todas las dependencias están fijadas; no se usan previews, RC, nightly ni paquetes experimentales.

## Versiones instaladas en Etapa 3

| Componente | Versión | Estado / decisión |
|---|---:|---|
| Node.js | 24.13.0 | Instalado; compatible con Angular 21.2.x. |
| npm | 11.6.2 | Gestor declarado por Studio. |
| Angular core/common/forms/router | 21.2.18 | Línea estable existente, fijada. |
| Angular CLI/build | 21.2.19 | Herramientas 21.2 fijadas. |
| Angular CDK | 21.2.14 | Instalado y fijado para Drag & Drop; línea v21 LTS. |
| TypeScript | 5.9.3 | Instalado en Studio y site-model. |
| RxJS | 7.8.2 | Compatible con Angular 21. |
| Vitest | 4.1.10 | Suite frontend verificada. |
| jsdom | 28.1.0 | DOM de pruebas Angular. |
| Rollup Windows x64 | 4.62.3 | Dependencia directa para Windows reproducible. |
| .NET SDK | 10.0.302 | Fijado en `global.json`. |
| .NET / ASP.NET Core runtime | 10.0.10 | Runtime instalado. |
| xUnit v3 | 3.2.2 | Suite backend. |
| Microsoft.NET.Test.Sdk | 18.8.1 | Descubrimiento de pruebas backend. |

## Compatibilidad verificada

- La [matriz oficial de Angular](https://angular.dev/reference/versions) admite Node `^20.19 || ^22.12 || ^24.0`, TypeScript `>=5.9 <6.0` y RxJS 7.x para Angular 21.0–21.2.
- La [guía oficial Drag and Drop](https://angular.dev/guide/drag-drop) documenta `CdkDrag`, `CdkDropList`, `CdkDragDrop` y la actualización manual del modelo en `drop`.
- `@angular/cdk` 21.2.14 está publicado en la línea v21 LTS y coincide con el major de Angular usado.
- .NET 10 es LTS; no se añadieron EF Core o providers porque no hay persistencia backend.

## No instalados por alcance

| Componente | Motivo |
|---|---|
| Entity Framework Core / Npgsql | No hay CRUD ni base de datos. |
| PostgreSQL / Supabase | Persistencia remota fuera de alcance. |
| Bibliotecas de upload/export | No hay assets reales ni exportación. |
| Suites de UI adicionales | CDK cubre el comportamiento requerido sin Material. |

## Comandos de verificación

```powershell
node --version
npm.cmd --version
node -e "console.log(require('./apps/studio/node_modules/@angular/core/package.json').version)"
node -e "console.log(require('./apps/studio/node_modules/@angular/cdk/package.json').version)"
node -e "console.log(require('./apps/studio/node_modules/typescript/package.json').version)"
dotnet --info
```
