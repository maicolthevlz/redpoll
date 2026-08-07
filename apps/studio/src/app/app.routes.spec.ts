import { routes } from './app.routes';

describe('application routes', () => {
  it('expone Inicio, Plantillas, Sitios y mantiene el editor existente', () => {
    expect(routes.map((route) => route.path)).toEqual(expect.arrayContaining(['', 'templates', 'sites', 'editor/:projectId']));
    expect(routes.find((route) => route.path === '')?.data?.['view']).toBe('home');
    expect(routes.find((route) => route.path === 'templates')?.data?.['view']).toBe('templates');
    expect(routes.find((route) => route.path === 'sites')?.data?.['view']).toBe('sites');
  });
});
