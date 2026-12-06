import { HttpErrorResponse, HttpResourceRef } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { mensajeDeError, Recurso } from './recurso';

describe('mensajeDeError', () => {
  it('lee el message de un Error', () => {
    expect(mensajeDeError(new Error('Falló la carga'))).toBe('Falló la carga');
  });

  it('lee el message de un HttpErrorResponse, que no es un Error', () => {
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/api/spec.json' });
    expect(error instanceof Error).toBe(false);
    expect(mensajeDeError(error)).toBe(error.message);
    expect(mensajeDeError(error)).toContain('500');
  });

  it('lee el message de un objeto con message de texto', () => {
    expect(mensajeDeError({ message: 'Sin red' })).toBe('Sin red');
  });

  it('usa un texto legible de respaldo con un valor raro', () => {
    for (const raro of [{}, { message: 3 }, { message: '' }, 42, null, undefined, new Error('')]) {
      const texto = mensajeDeError(raro);
      expect(texto).toBe('No se han podido cargar los datos.');
      expect(texto).not.toContain('[object Object]');
    }
  });
});

describe('Recurso', () => {
  function crear(error: unknown) {
    TestBed.configureTestingModule({ imports: [Recurso] });
    const fixture = TestBed.createComponent(Recurso);
    const recurso = { isLoading: signal(false), error: signal(error) } as unknown as HttpResourceRef<unknown>;
    fixture.componentRef.setInput('recurso', recurso);
    return fixture;
  }

  it('enseña el message de un HttpErrorResponse y no [object Object]', async () => {
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/api/spec.json' });
    const fixture = crear(error);
    await fixture.whenStable();
    const texto = (fixture.nativeElement as HTMLElement).textContent!;
    expect(texto).toContain('500');
    expect(texto).not.toContain('[object Object]');
  });
});
