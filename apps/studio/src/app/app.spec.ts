import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('muestra la identidad y la navegación principal sin opciones técnicas', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('REDPOLL');
    expect(compiled.textContent).toContain('Inicio');
    expect(compiled.textContent).toContain('Plantillas');
    expect(compiled.textContent).toContain('Sitios');
    expect(compiled.textContent).not.toContain('API disponible');
  });
});
