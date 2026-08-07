import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    data: { view: 'home' },
    loadComponent: () =>
      import('./features/projects/project-list/project-list')
        .then((m) => m.ProjectList),
  },
  {
    path: 'templates',
    data: { view: 'templates' },
    loadComponent: () =>
      import('./features/projects/project-list/project-list')
        .then((m) => m.ProjectList),
  },
  {
    path: 'sites',
    data: { view: 'sites' },
    loadComponent: () =>
      import('./features/projects/project-list/project-list')
        .then((m) => m.ProjectList),
  },
  {
    // Prueba observable del renderer único; ver docs/progress/BLOQUE-02-RENDERER.md.
    path: 'renderer-demo',
    loadComponent: () =>
      import('./features/renderer-demo/renderer-demo')
        .then((m) => m.RendererDemo),
  },
  {
    // Las siete series repetibles con sus filtros; ver
    // docs/progress/BLOQUE-08-FILTROS-Y-EVIDENCIA.md.
    path: 'series-demo',
    loadComponent: () =>
      import('./features/series-demo/series-demo')
        .then((m) => m.SeriesDemo),
  },
  {
    path: 'editor/:projectId',
    loadComponent: () =>
      import('./features/editor/editor-page/editor-page')
        .then((m) => m.EditorPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
