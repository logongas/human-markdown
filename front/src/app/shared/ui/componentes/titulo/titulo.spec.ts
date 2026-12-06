import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Titulo } from './titulo';

@Component({
  imports: [Titulo],
  template: '<mlt-titulo titulo="T" descripcion="Desc "><b class="extra">extra</b></mlt-titulo>',
})
class HostPrueba {}

describe('Titulo', () => {
  async function crear(entradas: Record<string, unknown>) {
    await TestBed.configureTestingModule({ imports: [Titulo] }).compileComponents();
    const fixture = TestBed.createComponent(Titulo);
    for (const [clave, valor] of Object.entries(entradas)) {
      fixture.componentRef.setInput(clave, valor);
    }
    await fixture.whenStable();
    return { fixture, raiz: fixture.nativeElement as HTMLElement };
  }

  it('se crea', async () => {
    const { fixture } = await crear({ titulo: 'Hola' });
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('por defecto pinta h2 con el título', async () => {
    const { raiz } = await crear({ titulo: 'Hola' });
    expect(raiz.querySelector('h2')?.textContent).toContain('Hola');
    expect(raiz.querySelector('h1')).toBeNull();
    expect(raiz.querySelector('.c-titulo')?.classList).toContain('c-titulo--nivel-2');
  });

  it('con nivel 1 pinta h1', async () => {
    const { raiz } = await crear({ titulo: 'Hola', nivel: 1 });
    expect(raiz.querySelector('h1')?.textContent).toContain('Hola');
    expect(raiz.querySelector('h2')).toBeNull();
    expect(raiz.querySelector('.c-titulo')?.classList).toContain('c-titulo--nivel-1');
  });

  it('pinta el icono si hay (en h1 y en h2)', async () => {
    const a = await crear({ titulo: 'Hola', icono: 'home' });
    expect(a.raiz.querySelector('h2 mat-icon')?.textContent).toBe('home');
    TestBed.resetTestingModule();
    const b = await crear({ titulo: 'Hola', nivel: 1, icono: 'home' });
    expect(b.raiz.querySelector('h1 mat-icon')?.textContent).toBe('home');
  });

  it('sin icono no hay mat-icon', async () => {
    const { raiz } = await crear({ titulo: 'Hola' });
    expect(raiz.querySelector('mat-icon')).toBeNull();
  });

  it('con descripción la pinta en el subtítulo; sin ella el subtítulo está vacío', async () => {
    const a = await crear({ titulo: 'Hola', descripcion: 'Un texto' });
    expect(a.raiz.querySelector('.c-titulo__subtitulo')?.textContent).toBe('Un texto');
    TestBed.resetTestingModule();
    const b = await crear({ titulo: 'Hola' });
    expect(b.raiz.querySelector('.c-titulo__subtitulo')?.textContent?.trim()).toBe('');
  });

  it('proyecta contenido en el subtítulo, detrás de la descripción', async () => {
    await TestBed.configureTestingModule({ imports: [HostPrueba] }).compileComponents();
    const fixture = TestBed.createComponent(HostPrueba);
    await fixture.whenStable();
    const subtitulo = (fixture.nativeElement as HTMLElement).querySelector('.c-titulo__subtitulo')!;
    expect(subtitulo.querySelector('.extra')?.textContent).toBe('extra');
    expect(subtitulo.textContent).toContain('Desc');
  });
});
